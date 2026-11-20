using System.Text.Json;
using ModelContextProtocol.Client;
using Xunit;
using Xunit.Abstractions;

namespace OptixCliMcp.Tests;

public sealed class StudioWorkflowTests(ITestOutputHelper output)
{
    [Fact, Trait("Category", "Studio")]
    public async Task CreatesOpensExportsAndRunsLocalSimulation()
    {
        var root = Environment.GetEnvironmentVariable("OPTIX_AGENT_ROOT")
            ?? throw new InvalidOperationException("真实 Studio 测试必须指定 OPTIX_AGENT_ROOT；仅在授权本地 GUI/仿真时运行。");
        var name = "McpSmoke" + DateTime.Now.ToString("yyyyMMddHHmmss");
        var directory = Path.Combine(root, "work", name);
        var project = Path.Combine(directory, name + ".optix");
        var exportDirectory = Path.Combine(root, "output", name);
        await using var client = await ProtocolTests.ConnectAsync(root, simulation: true);

        foreach (var tool in new[] { "optix_studio_version", "optix_studio_help" })
        {
            var result = await client.CallToolAsync(tool);
            Assert.False(result.IsError);
            var job = await WaitAsync(client, ProtocolTests.Job(result), job => job.State != "running");
            Assert.Equal("completed", job.State);
            Assert.Equal(0, job.ExitCode);
            output.WriteLine($"{tool}: {job.Stdout}");
        }

        var created = ProtocolTests.Job(await client.CallToolAsync("optix_new_project",
            new Dictionary<string, object?>
            {
                ["name"] = name, ["projectDirectory"] = directory, ["width"] = 1280, ["height"] = 720
            }));
        created = await WaitAsync(client, created, job =>
            (job.ProjectExists && job.ProjectCreatedReported) || job.State != "running");
        Assert.True(created.ProjectExists, created.Error + created.Stdout + created.Stderr);
        Assert.True(created.ProjectCreatedReported, created.Error + created.Stdout + created.Stderr);
        await StopAsync(client, created);

        var opened = ProtocolTests.Job(await client.CallToolAsync("optix_open_project",
            new Dictionary<string, object?> { ["projectFile"] = project }));
        opened = await WaitAsync(client, opened, job => job.StudioOpenedReported || job.State != "running");
        Assert.True(opened.StudioOpenedReported, opened.Error + opened.Stdout + opened.Stderr);
        Assert.NotNull(opened.ProcessId);
        string studioWindowTitle;
        using (var process = System.Diagnostics.Process.GetProcessById(opened.ProcessId.Value))
        {
            await Task.Delay(TimeSpan.FromSeconds(5));
            Assert.False(process.HasExited, "Studio 过早退出。");
            Assert.NotEqual(IntPtr.Zero, process.MainWindowHandle);
            studioWindowTitle = process.MainWindowTitle;
        }
        output.WriteLine("Studio 明确报告已打开项目：" + project);
        await StopAsync(client, opened);

        var simulation = ProtocolTests.Job(await client.CallToolAsync("optix_simulate_project",
            new Dictionary<string, object?>
            {
                ["projectFile"] = project, ["outputDirectory"] = exportDirectory, ["confirmed"] = true
            }));
        simulation = await WaitAsync(client, simulation, job => job.Stage == "本地 Runtime" || job.State != "running");
        Assert.Equal("本地 Runtime", simulation.Stage);
        Assert.Equal("running", simulation.State);
        Assert.NotNull(simulation.ProcessId);
        string runtimeWindowTitle;
        using (var process = System.Diagnostics.Process.GetProcessById(simulation.ProcessId.Value))
        {
            await Task.Delay(TimeSpan.FromSeconds(8));
            Assert.False(process.HasExited, "Runtime 过早退出。");
            Assert.NotEqual(IntPtr.Zero, process.MainWindowHandle);
            Assert.Equal(name, process.MainWindowTitle);
            runtimeWindowTitle = process.MainWindowTitle;
            output.WriteLine($"Runtime 已运行并有窗口：PID={process.Id}，标题={process.MainWindowTitle}");
        }
        await StopAsync(client, simulation);
        output.WriteLine("导出成功：" + exportDirectory);
        var evidenceDirectory = Path.Combine(root, "work", "McpValidation");
        Directory.CreateDirectory(evidenceDirectory);
        await File.WriteAllTextAsync(Path.Combine(evidenceDirectory, name + ".json"),
            JsonSerializer.Serialize(new
            {
                project, exportDirectory, created, opened, simulation,
                studioWindowTitle, runtimeWindowTitle, runtimeWindowObserved = true,
                note = "记录 CLI 打开报告及 Runtime 窗口，不等同完整 UI 或所有版本兼容性验收。"
            }, new JsonSerializerOptions { WriteIndented = true }));
    }

    private async Task<JobResult> WaitAsync(McpClient client, JobResult current, Func<JobResult, bool> done)
    {
        using var timeout = new CancellationTokenSource(TimeSpan.FromMinutes(6));
        while (!done(current))
        {
            current = ProtocolTests.Job(await client.CallToolAsync("optix_job_status",
                new Dictionary<string, object?> { ["jobId"] = current.JobId, ["waitSeconds"] = 5 },
                cancellationToken: timeout.Token));
        }
        output.WriteLine($"{current.Operation}: {current.State}, 阶段={current.Stage}, exit={current.ExitCode}");
        return current;
    }

    private static async Task StopAsync(McpClient client, JobResult job)
    {
        var response = await client.CallToolAsync("optix_stop_job", new Dictionary<string, object?>
        {
            ["jobId"] = job.JobId, ["confirmed"] = true
        });
        Assert.False(response.IsError, ProtocolTests.Text(response));
    }
}

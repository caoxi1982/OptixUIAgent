using ModelContextProtocol;
using Xunit;

namespace OptixCliMcp.Tests;

public sealed class GuardTests : IDisposable
{
    private readonly string root = Path.Combine(Path.GetTempPath(), "OptixMcpTests-" + Guid.NewGuid().ToString("N"));
    private readonly AgentPaths paths;

    public GuardTests()
    {
        Directory.CreateDirectory(root);
        paths = new(root);
    }

    [Fact]
    public void RejectsReferenceAndSiblingAndTraversalPaths()
    {
        Assert.Throws<McpException>(() => paths.NewProjectDirectory(Path.Combine(root, "references", "sample")));
        Assert.Throws<McpException>(() => paths.NewProjectDirectory(Path.Combine(root, "work-evil", "sample")));
        Assert.Throws<McpException>(() => paths.NewProjectDirectory(Path.Combine(root, "work", "..", "references", "sample")));
        Assert.Throws<McpException>(() => paths.NewProjectDirectory(paths.Work));
    }

    [Fact]
    public void RequiresFreshDestinationsAndExistingProject()
    {
        var directory = Path.Combine(paths.Work, "Example");
        Assert.Equal(directory, paths.NewProjectDirectory(directory));
        Directory.CreateDirectory(directory);
        Assert.Throws<McpException>(() => paths.NewProjectDirectory(directory));
        var project = Path.Combine(directory, "Example.optix");
        Assert.Throws<McpException>(() => paths.Project(project));
        File.WriteAllText(project, "Project:");
        Assert.Equal(project, paths.Project(project));
        var output = Path.Combine(paths.Output, "Export");
        Directory.CreateDirectory(output);
        Assert.Throws<McpException>(() => paths.ExportDirectory(output));
    }

    [Theory]
    [InlineData("../bad")]
    [InlineData("CON")]
    [InlineData("sample.")]
    [InlineData("-sample")]
    public void RejectsUnsafeProjectNames(string name) =>
        Assert.Throws<McpException>(() => AgentPaths.ProjectName(name));

    [Fact]
    public void ExportUsesSeparateArgumentsForPathsWithSpaces()
    {
        var args = OptixTools.ExportArguments(@"C:\工作 项目\main.optix", @"C:\导出 目录", "Win32_x64");
        Assert.Equal(new[] { "export", @"C:\工作 项目\main.optix", "--platform=Win32_x64",
            @"--location=C:\导出 目录" }, args);
        Assert.Throws<McpException>(() => OptixTools.ExportArguments("p", "o", "--unexpected"));
    }

    [Fact]
    public void DeviceAndSimulationActionsRequireConfirmation()
    {
        using var jobs = new CliJobs();
        var tools = new OptixTools(paths, new StudioInstallation(), jobs);
        Assert.Throws<McpException>(() => tools.Connect("127.0.0.1"));
        Assert.Throws<McpException>(() => tools.Deploy("missing", "127.0.0.1", "admin"));
        Assert.Throws<McpException>(() => tools.Simulate("missing", "missing"));
    }

    [Fact]
    public async Task CannotStopAnUnownedProcess()
    {
        using var jobs = new CliJobs();
        await Assert.ThrowsAsync<McpException>(() => jobs.StopAsync("unknown", true, CancellationToken.None));
    }

    public void Dispose()
    {
        Directory.Delete(root, recursive: true);
    }
}

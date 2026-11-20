using System.Collections.Concurrent;
using System.Diagnostics;
using System.Text;
using ModelContextProtocol;

namespace OptixCliMcp;

public sealed record JobResult(
    string JobId, string Operation, string Stage, string State, int? ProcessId, int? ExitCode,
    string? ProjectFile, bool ProjectExists, bool ProjectCreatedReported, bool StudioOpenedReported,
    string? OutputDirectory, string[] Arguments, string Stdout, string Stderr,
    bool OutputTruncated, string? Error);

public sealed class CliJob
{
    public string Id { get; } = Guid.NewGuid().ToString("N");
    public required string Operation { get; init; }
    public required string[] Arguments { get; init; }
    public string? ProjectFile { get; init; }
    public string? OutputDirectory { get; init; }
    public string Stage { get; set; } = "等待";
    public string State { get; set; } = "running";
    public int? Pid { get; set; }
    public int? ExitCode { get; set; }
    public string? Error { get; set; }
    public Process? Process { get; set; }
    public CancellationTokenSource Cancellation { get; } = new();
    public Task Completion { get; set; } = Task.CompletedTask;
    public StringBuilder Out { get; } = new();
    public StringBuilder Err { get; } = new();
    public bool Truncated { get; set; }
    public bool Opened { get; set; }
    public bool Created { get; set; }
    public object Sync { get; } = new();
}

public sealed class CliJobs : IDisposable
{
    private readonly ConcurrentDictionary<string, CliJob> jobs = new();
    private const int TextLimit = 65536;

    public JobResult Start(StudioInfo studio, string operation, string[] arguments,
        string? projectFile = null, string? outputDirectory = null, bool simulate = false,
        string? password = null)
    {
        var job = new CliJob
        {
            Operation = operation, Arguments = arguments,
            ProjectFile = projectFile, OutputDirectory = outputDirectory
        };
        if (!jobs.TryAdd(job.Id, job))
            throw new McpException("无法登记 CLI 作业。");
        // Studio GUI 可能持续运行，立即返回作业快照，而不是阻塞 MCP 请求直到窗口关闭。
        job.Completion = ExecuteAsync(job, studio, simulate, password);
        return Snapshot(job);
    }

    public async Task<JobResult> StatusAsync(string id, int waitSeconds, CancellationToken token)
    {
        if (waitSeconds is < 0 or > 30)
            throw new McpException("waitSeconds 范围为 0～30。");
        var job = Get(id);
        if (waitSeconds > 0)
            await Task.WhenAny(job.Completion, Task.Delay(TimeSpan.FromSeconds(waitSeconds), token));
        token.ThrowIfCancellationRequested();
        return Snapshot(job);
    }

    public async Task<JobResult> StopAsync(string id, bool confirmed, CancellationToken token)
    {
        if (!confirmed)
            throw new McpException("停止进程需要 confirmed=true，仅停止本 MCP 启动的指定作业。");
        var job = Get(id);
        job.Cancellation.Cancel();
        await job.Completion.WaitAsync(token);
        return Snapshot(job);
    }

    private CliJob Get(string id) => jobs.TryGetValue(id, out var job)
        ? job : throw new McpException("作业不存在，或 MCP 已重启；不能接管其他进程。");

    private async Task ExecuteAsync(CliJob job, StudioInfo studio, bool simulate, string? password)
    {
        using var limit = new CancellationTokenSource(
            job.Operation is "open" or "connect" or "new" || simulate
                ? Timeout.InfiniteTimeSpan : TimeSpan.FromMinutes(15));
        using var cancellation = CancellationTokenSource.CreateLinkedTokenSource(
            limit.Token, job.Cancellation.Token);
        var token = cancellation.Token;
        try
        {
            // 仿真的导出阶段仍限时 15 分钟；切换到交互式 Runtime 后允许持续运行。
            using var cliTimeout = new CancellationTokenSource(
                job.Operation is "open" or "connect" or "new"
                    ? Timeout.InfiniteTimeSpan : TimeSpan.FromMinutes(15));
            using var cliCancellation = CancellationTokenSource.CreateLinkedTokenSource(token, cliTimeout.Token);
            int cliExit;
            try
            {
                cliExit = await RunAsync(job, studio.Executable, job.Arguments,
                    studio.Directory, "Studio CLI", password, cliCancellation.Token);
            }
            catch (OperationCanceledException) when (cliTimeout.IsCancellationRequested && !token.IsCancellationRequested)
            {
                throw new McpException("Studio CLI 超时，已停止其进程树；请检查部分输出和项目状态。");
            }
            if (cliExit != 0)
                throw new McpException($"Studio CLI 返回非零退出码 {cliExit}，请检查原始输出。");

            if (job.Operation == "new" && !File.Exists(job.ProjectFile))
                throw new McpException("CLI 返回 0，但没有生成预期的 .optix 文件。");
            if (job.Operation is "export" or "simulate")
            {
                if (job.OutputDirectory is null || !Directory.Exists(job.OutputDirectory)
                    || !Directory.EnumerateFileSystemEntries(job.OutputDirectory).Any())
                    throw new McpException("CLI 返回 0，但导出目录为空或不存在。");
            }
            if (simulate)
            {
                var runtime = Path.Combine(job.OutputDirectory!, "FTOptixApplication", "FTOptixRuntime.exe");
                if (!File.Exists(runtime))
                    throw new McpException("没有找到导出的 FTOptixApplication\\FTOptixRuntime.exe，未启动仿真。");
                var exit = await RunAsync(job, runtime, [], Path.GetDirectoryName(runtime)!,
                    "本地 Runtime", null, token);
                if (exit != 0)
                    throw new McpException($"本地 Runtime 返回非零退出码 {exit}。");
            }
            lock (job.Sync) job.State = "completed";
        }
        catch (OperationCanceledException) when (token.IsCancellationRequested)
        {
            lock (job.Sync)
            {
                job.State = job.Cancellation.IsCancellationRequested ? "stopped" : "failed";
                job.Error = job.Cancellation.IsCancellationRequested
                    ? "作业已停止；这不代表操作成功，可能已产生部分结果。"
                    : "CLI 超时，已停止其进程树；请检查部分输出和项目状态。";
            }
        }
        catch (Exception ex) when (ex is McpException or IOException or UnauthorizedAccessException
            or System.ComponentModel.Win32Exception or InvalidOperationException)
        {
            lock (job.Sync)
            {
                job.State = "failed";
                job.Error = Redact(ex.Message, password);
            }
        }
    }

    private static async Task<int> RunAsync(CliJob job, string executable, string[] args,
        string directory, string stage, string? password, CancellationToken token)
    {
        var start = new ProcessStartInfo(executable)
        {
            UseShellExecute = false, WorkingDirectory = directory,
            RedirectStandardOutput = true, RedirectStandardError = true,
            StandardOutputEncoding = Encoding.UTF8, StandardErrorEncoding = Encoding.UTF8
        };
        // 不经 shell 解释参数；密码只传给需要它的子进程，不能泄漏给帮助、导出或 Runtime。
        foreach (var arg in args) start.ArgumentList.Add(arg);
        start.Environment.Remove("OPTIX_STUDIO_DEPLOYMENT_PASSWORD");
        if (password is not null) start.Environment["OPTIX_STUDIO_DEPLOYMENT_PASSWORD"] = password;
        using var process = new Process { StartInfo = start };
        token.ThrowIfCancellationRequested();
        if (!process.Start()) throw new McpException("无法启动指定程序。");
        lock (job.Sync)
        {
            job.Process = process;
            job.Pid = process.Id;
            job.Stage = stage;
            job.ExitCode = null;
        }
        // 两路必须并发读取，否则任一管道写满都可能导致子进程与宿主互相等待。
        var stdout = PumpAsync(process.StandardOutput, job, false, password);
        var stderr = PumpAsync(process.StandardError, job, true, password);
        try
        {
            await process.WaitForExitAsync(token);
        }
        finally
        {
            if (!process.HasExited)
            {
                // 只处理本次启动并持有句柄的进程树，不按名称或外部传入的 PID 终止其他应用。
                process.Kill(entireProcessTree: true);
                await process.WaitForExitAsync();
            }
            await Task.WhenAll(stdout, stderr);
            lock (job.Sync) { job.ExitCode = process.ExitCode; job.Process = null; }
        }
        return process.ExitCode;
    }

    private static async Task PumpAsync(StreamReader reader, CliJob job, bool error, string? password)
    {
        while (await reader.ReadLineAsync() is { } line)
        {
            line = Redact(line, password);
            lock (job.Sync)
            {
                // 匹配预期项目完整路径；文件出现或一般的日志关键词都不足以证明加载完成。
                if (job.ProjectFile is not null && line.Contains("Opened project", StringComparison.Ordinal)
                    && line.Replace('/', '\\').Contains(job.ProjectFile, StringComparison.OrdinalIgnoreCase))
                    job.Opened = true;
                if (job.ProjectFile is not null && line.Contains("Created new project", StringComparison.Ordinal)
                    && line.Replace('/', '\\').Contains(job.ProjectFile, StringComparison.OrdinalIgnoreCase))
                    job.Created = true;
                var buffer = error ? job.Err : job.Out;
                if (buffer.Length + line.Length + 1 <= TextLimit)
                    buffer.AppendLine(line);
                else job.Truncated = true;
            }
        }
    }

    private static string Redact(string value, string? password) =>
        string.IsNullOrEmpty(password) ? value : value.Replace(password, "[已隐藏]", StringComparison.Ordinal);

    private static JobResult Snapshot(CliJob job)
    {
        lock (job.Sync)
            return new(job.Id, job.Operation, job.Stage, job.State, job.Pid, job.ExitCode,
                job.ProjectFile, File.Exists(job.ProjectFile), job.Created, job.Opened,
                job.OutputDirectory, job.Arguments, job.Out.ToString(), job.Err.ToString(),
                job.Truncated, job.Error);
    }

    public void Dispose()
    {
        // 作业归当前服务所有；客户端断开并关闭服务时，不能留下无人管理的 Studio/Runtime。
        foreach (var job in jobs.Values) job.Cancellation.Cancel();
        Task.WhenAll(jobs.Values.Select(job => job.Completion)).GetAwaiter().GetResult();
        foreach (var job in jobs.Values) job.Cancellation.Dispose();
    }
}

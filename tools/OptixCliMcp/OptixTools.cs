using System.ComponentModel;
using System.Net;
using System.Text.Json;
using ModelContextProtocol;
using ModelContextProtocol.Protocol;
using ModelContextProtocol.Server;

namespace OptixCliMcp;

[McpServerToolType]
public sealed class OptixTools(AgentPaths paths, StudioInstallation studio, CliJobs jobs)
{
    [McpServerTool(Name = "optix_studio_version", ReadOnly = true), Description("查找最高已安装 Studio 并读取 --version；不修改参考项目。")]
    public async Task<CallToolResult> Version(CancellationToken cancellationToken)
    {
        var job = jobs.Start(studio.Find(), "version", ["--version"]);
        return Result(await jobs.StatusAsync(job.JobId, 5, cancellationToken));
    }

    [McpServerTool(Name = "optix_studio_help", ReadOnly = true), Description("读取所选 Studio 的官方 --help，返回原始文本；以本机帮助核对实际支持参数。")]
    public async Task<CallToolResult> Help(CancellationToken cancellationToken)
    {
        var job = jobs.Start(studio.Find(), "help", ["--help"]);
        return Result(await jobs.StatusAsync(job.JobId, 5, cancellationToken));
    }

    [McpServerTool(Name = "optix_studio_info", ReadOnly = true), Description("显示所选最高版本、CLI 程序、帮助目录和工作目录；不启动 Studio。")]
    public string Info() => JsonSerializer.Serialize(new
    {
        studio = studio.Find(), agentRoot = paths.Root, workRoot = paths.Work,
        outputRoot = paths.Output,
        networkEnabled = Enabled("OPTIX_MCP_ALLOW_NETWORK"),
        simulationEnabled = Enabled("OPTIX_MCP_ALLOW_SIMULATION")
    });

    [McpServerTool(Name = "optix_new_project", Destructive = false), Description("在 Agent 的 work 子目录中用官方 CLI 新建可编辑工程。目标必须不存在；作业可能保持 GUI 运行，需查询 ProjectCreatedReported 和文件是否存在，不能把提交成功等同创建完成。")]
    public CallToolResult NewProject(
        [Description("项目名称，不含路径。")] string name,
        [Description("work 内尚不存在的绝对目录；直接在该目录创建工程。")] string projectDirectory,
        [Description("基准窗口宽度，单位像素。")] int width = 1280,
        [Description("基准窗口高度，单位像素。")] int height = 720,
        [Description("官方内置模板：main 或 optixPanel。")] string template = "main")
    {
        name = AgentPaths.ProjectName(name);
        if (width is < 1 or > 16384 || height is < 1 or > 16384)
            throw new McpException("窗口尺寸必须为 1～16384。");
        if (template is not ("main" or "optixPanel"))
            throw new McpException("仅支持内置 main 或 optixPanel 模板。");
        var directory = paths.NewProjectDirectory(projectDirectory);
        return Result(jobs.Start(studio.Find(), "new",
            ["new", name, directory, "--in-project-location", $"--template={template}",
                $"--main-window-width={width}", $"--main-window-height={height}"],
            Path.Combine(directory, name + ".optix")));
    }

    [McpServerTool(Name = "optix_open_project"), Description("在 Studio 打开 work 中的工作项目供用户编辑；禁止打开只读参考原件。可能产生迁移/配置文件。查询作业输出中的打开报告，不要求日志零 ERROR 或零 WARNING。")]
    public CallToolResult OpenProject(string projectFile) =>
        Result(jobs.Start(studio.Find(), "open", ["open", paths.Project(projectFile)],
            paths.Project(projectFile)));

    [McpServerTool(Name = "optix_connect"), Description("通过 Studio connect 连接运行中的应用，非部署。需要显式确认及服务端 OPTIX_MCP_ALLOW_NETWORK=true；endpoint 仅支持 IP 地址。")]
    public CallToolResult Connect(
        [Description("目标 IPv4 或 IPv6 地址，不是 URL，也不包含凭据。")] string endpoint,
        [Description("仅在用户已授权连接指定设备后设为 true。")] bool confirmed = false)
    {
        Authorize("OPTIX_MCP_ALLOW_NETWORK", confirmed, "连接设备");
        var ip = Address(endpoint);
        return Result(jobs.Start(studio.Find(), "connect", ["connect", ip]));
    }

    [McpServerTool(Name = "optix_deploy_project"), Description("将工作项目下载到用户指定的本地网络设备。需要授权及服务端网络开关；密码只从服务端 OPTIX_STUDIO_DEPLOYMENT_PASSWORD 环境变量读取，不能作为工具参数。默认不自动运行、不关闭加密、不删除目标设备文件。")]
    public CallToolResult Deploy(
        string projectFile, string ipAddress, string username,
        [Description("用户已授权本次指定目标的部署下载。")] bool confirmed = false,
        [Description("用户是否同时授权部署后自动运行。")] bool runAfterDeploy = false,
        string? thumbprint = null, bool transferApplicationFiles = false,
        bool disableSourceProjectTransfer = false, bool disableProjectEncryption = false)
    {
        Authorize("OPTIX_MCP_ALLOW_NETWORK", confirmed, "部署设备");
        var project = paths.Project(projectFile);
        var address = Address(ipAddress);
        if (string.IsNullOrWhiteSpace(username) || username.Any(char.IsControl))
            throw new McpException("部署用户名不能为空或包含控制字符。");
        var password = Environment.GetEnvironmentVariable("OPTIX_STUDIO_DEPLOYMENT_PASSWORD");
        if (string.IsNullOrEmpty(password) || password.Any(c => c is '\r' or '\n'))
            throw new McpException("服务端必须设置非空、单行的部署密码环境变量；不要在聊天或参数中提供密码。");
        var args = new List<string>
        {
            "deploy", project, $"--ip-address={address}", $"--username={username}"
        };
        if (thumbprint is not null)
        {
            var clean = thumbprint.Replace(":", "", StringComparison.Ordinal).Replace(" ", "", StringComparison.Ordinal);
            if (clean.Length is not (40 or 64) || !clean.All(Uri.IsHexDigit))
                throw new McpException("证书指纹必须是 40 或 64 位十六进制字符（可带空格或冒号）。");
            args.Add($"--thumbprint={clean}");
        }
        if (runAfterDeploy) args.Add("--run-after-deploy");
        if (transferApplicationFiles) args.Add("--transfer-application-files");
        if (disableSourceProjectTransfer) args.Add("--disable-source-project-transfer");
        if (disableProjectEncryption) args.Add("--disable-project-encryption");
        return Result(jobs.Start(studio.Find(), "deploy", args.ToArray(), project, password: password));
    }

    [McpServerTool(Name = "optix_export_project"), Description("导出工作项目为应用；output 下目标必须不存在，不覆盖既有导出。返回作业，须检查最终退出码及原始日志；可有与项目构建无关的诊断。")]
    public CallToolResult Export(string projectFile, string outputDirectory,
        [Description("本机帮助支持 Win32_x64、Ubuntu_22_x64、Yocto_arm64、Yocto_x64；以所选 Studio 实际支持为准。")] string platform = "Win32_x64")
    {
        var project = paths.Project(projectFile);
        var output = paths.ExportDirectory(outputDirectory);
        return Result(jobs.Start(studio.Find(), "export",
            ExportArguments(project, output, platform), project, output));
    }

    [McpServerTool(Name = "optix_simulate_project"), Description("本地部署仿真：先导出 Win32_x64，再启动该导出中的 Runtime，不是虚构的 CLI simulate 命令。需要 OPTIX_MCP_ALLOW_SIMULATION=true 和用户确认；项目代码、网络驱动及服务可能运行，请先检查。")]
    public CallToolResult Simulate(string projectFile, string outputDirectory,
        [Description("用户已授权运行此工作项目，包括已检查的本机端口和设备依赖。")] bool confirmed = false)
    {
        Authorize("OPTIX_MCP_ALLOW_SIMULATION", confirmed, "运行本地仿真");
        var project = paths.Project(projectFile);
        var output = paths.ExportDirectory(outputDirectory);
        return Result(jobs.Start(studio.Find(), "simulate",
            ExportArguments(project, output, "Win32_x64"), project, output, simulate: true));
    }

    [McpServerTool(Name = "optix_job_status", ReadOnly = true), Description("查询本 MCP 作业的阶段、进程、退出码、项目文件和日志。running 不是成功；StudioOpenedReported 仅为 CLI 明确报告打开，不代表完整 UI 验证。失败作业以 MCP isError=true 返回。")]
    public async Task<CallToolResult> Status(string jobId, CancellationToken cancellationToken,
        [Description("最多等待 30 秒，默认立即查询。")] int waitSeconds = 0) =>
        Result(await jobs.StatusAsync(jobId, waitSeconds, cancellationToken));

    [McpServerTool(Name = "optix_stop_job"), Description("只停止本 MCP 启动的指定作业进程树，可用于关闭仿真或本次 Studio；不按进程名终止。停止 Studio 前用户必须保存工作。")]
    public async Task<CallToolResult> Stop(string jobId, CancellationToken cancellationToken,
        bool confirmed = false) => Result(await jobs.StopAsync(jobId, confirmed, cancellationToken));

    public static string[] ExportArguments(string project, string output, string platform)
    {
        if (platform is not ("Win32_x64" or "Ubuntu_22_x64" or "Yocto_arm64" or "Yocto_x64"))
            throw new McpException("平台必须为 Win32_x64、Ubuntu_22_x64、Yocto_arm64 或 Yocto_x64。");
        return ["export", project, $"--platform={platform}", $"--location={output}"];
    }

    private static bool Enabled(string name) =>
        string.Equals(Environment.GetEnvironmentVariable(name), "true", StringComparison.OrdinalIgnoreCase);

    private static void Authorize(string flag, bool confirmed, string action)
    {
        // 服务端开关控制是否开放能力；单次确认表示调用方已取得本次操作的用户授权，两者缺一不可。
        if (!confirmed || !Enabled(flag))
            throw new McpException($"{action}需要用户明确授权（confirmed=true），并由用户启用服务端 {flag}=true。");
    }

    private static string Address(string value)
    {
        if (!IPAddress.TryParse(value, out var address))
            throw new McpException("目标必须是有效 IP 地址，不能包含命令、URL 或登录凭据。");
        return address.ToString();
    }

    // stderr 中可能有非致命诊断，不能据此判失败；显式作业失败必须映射到 MCP isError。
    private static CallToolResult Result(JobResult result) => new()
    {
        IsError = result.State == "failed",
        Content = [new TextContentBlock { Text = JsonSerializer.Serialize(result) }]
    };
}

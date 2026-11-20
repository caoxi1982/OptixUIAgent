using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using OptixCliMcp;

var builder = Host.CreateApplicationBuilder(args);
builder.Logging.ClearProviders();
// stdio 的 stdout 是 MCP 协议通道；宿主日志必须走 stderr，避免破坏 JSON-RPC。
builder.Logging.AddConsole(options => options.LogToStandardErrorThreshold = LogLevel.Trace);
builder.Services.AddSingleton(AgentPaths.FromEnvironment());
builder.Services.AddSingleton<StudioInstallation>();
builder.Services.AddSingleton<CliJobs>();
builder.Services.AddMcpServer().WithStdioServerTransport().WithTools<OptixTools>();
await builder.Build().RunAsync();

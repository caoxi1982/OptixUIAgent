using System.Text.Json;
using ModelContextProtocol.Client;
using ModelContextProtocol.Protocol;
using Xunit;

namespace OptixCliMcp.Tests;

public sealed class ProtocolTests
{
    [Fact]
    public async Task StandardClientDiscoversToolsAndReceivesRealErrors()
    {
        var root = Path.Combine(Path.GetTempPath(), "OptixMcpProtocol-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(root);
        try
        {
            await using var client = await ConnectAsync(root);
            var tools = await client.ListToolsAsync();
            Assert.Equal(11, tools.Count);
            Assert.Contains(tools, tool => tool.Name == "optix_simulate_project");
            var denied = await client.CallToolAsync("optix_new_project", new Dictionary<string, object?>
            {
                ["name"] = "Example", ["projectDirectory"] = Path.Combine(root, "references", "Example")
            });
            Assert.True(denied.IsError);
            Assert.Contains("只读", Text(denied));
            var connect = await client.CallToolAsync("optix_connect", new Dictionary<string, object?>
            {
                ["endpoint"] = "127.0.0.1"
            });
            Assert.True(connect.IsError);
            Assert.Contains("授权", Text(connect));
            var unknown = await client.CallToolAsync("optix_job_status", new Dictionary<string, object?>
            {
                ["jobId"] = "not-owned"
            });
            Assert.True(unknown.IsError);
        }
        finally { Directory.Delete(root, recursive: true); }
    }

    internal static async Task<McpClient> ConnectAsync(string root, bool simulation = false) =>
        await McpClient.CreateAsync(new StdioClientTransport(new()
        {
            Name = "Optix CLI 测试",
            Command = Environment.GetEnvironmentVariable("DOTNET_HOST_PATH") ?? "dotnet",
            Arguments = [typeof(OptixTools).Assembly.Location],
            EnvironmentVariables = new Dictionary<string, string?>
            {
                ["OPTIX_AGENT_ROOT"] = root,
                ["OPTIX_MCP_ALLOW_NETWORK"] = "false",
                ["OPTIX_MCP_ALLOW_SIMULATION"] = simulation ? "true" : "false",
                ["OPTIX_STUDIO_DEPLOYMENT_PASSWORD"] = null
            }
        }));

    internal static string Text(CallToolResult result) =>
        string.Join("\n", result.Content.OfType<TextContentBlock>().Select(block => block.Text));

    internal static JobResult Job(CallToolResult result) =>
        JsonSerializer.Deserialize<JobResult>(Text(result))
        ?? throw new InvalidOperationException("缺少作业响应。");
}

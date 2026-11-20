using ModelContextProtocol;

namespace OptixCliMcp;

public sealed record StudioInfo(string Version, string Directory, string Executable, string HelpDirectory);

public sealed class StudioInstallation
{
    public StudioInfo Find()
    {
        var root = Environment.GetEnvironmentVariable("OPTIX_STUDIO_ROOT")
            ?? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),
                "Rockwell Automation", "FactoryTalk Optix");
        if (!Path.IsPathFullyQualified(root) || !Directory.Exists(root))
            throw new McpException("找不到 Studio 安装根目录；可配置 OPTIX_STUDIO_ROOT。");
        // 按数字版本而非字符串排序；使用 .com 入口才能捕获本机 Studio CLI 的控制台输出。
        var selected = Directory.EnumerateDirectories(root, "Studio *")
            .Select(path => new { Path = path, Text = Path.GetFileName(path)["Studio ".Length..] })
            .Select(item => new { item.Path, Version = Version.TryParse(item.Text, out var v) ? v : null })
            .Where(item => item.Version is not null
                && File.Exists(Path.Combine(item.Path, "FTOptixStudio.com")))
            .OrderByDescending(item => item.Version)
            .FirstOrDefault();
        if (selected is null)
            throw new McpException("没有找到可用的 Studio 版本和 FTOptixStudio.com。");
        return new(selected.Version!.ToString(), selected.Path,
            Path.Combine(selected.Path, "FTOptixStudio.com"), Path.Combine(selected.Path, "Help"));
    }
}

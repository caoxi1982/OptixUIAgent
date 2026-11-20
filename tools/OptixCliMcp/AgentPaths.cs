using ModelContextProtocol;

namespace OptixCliMcp;

public sealed class AgentPaths
{
    public string Root { get; }
    public string Work => Path.Combine(Root, "work");
    public string Output => Path.Combine(Root, "output");

    public AgentPaths(string root)
    {
        if (!Path.IsPathFullyQualified(root) || !Directory.Exists(root))
            throw new McpException("OPTIX_AGENT_ROOT 必须是已存在的 Agent 绝对目录。");
        Root = Path.TrimEndingDirectorySeparator(Path.GetFullPath(root));
        RejectLinks(Root);
    }

    public static AgentPaths FromEnvironment() =>
        new(Environment.GetEnvironmentVariable("OPTIX_AGENT_ROOT")
            ?? throw new McpException("请设置 OPTIX_AGENT_ROOT，不能隐式使用当前目录。"));

    public string NewProjectDirectory(string path)
    {
        var full = Inside(path, Work);
        RequireAbsent(full);
        return full;
    }

    public string ExportDirectory(string path)
    {
        var full = Inside(path, Output);
        RequireAbsent(full);
        return full;
    }

    public string Project(string path)
    {
        var full = Inside(path, Work);
        if (!string.Equals(Path.GetExtension(full), ".optix", StringComparison.OrdinalIgnoreCase)
            || !File.Exists(full))
            throw new McpException("必须提供 work 目录内已存在的 .optix 项目文件。");
        CheckTree(Path.GetDirectoryName(full)!);
        return full;
    }

    public static string ProjectName(string name)
    {
        if (string.IsNullOrWhiteSpace(name) || name is "." or ".."
            || name.IndexOfAny(Path.GetInvalidFileNameChars()) >= 0
            || name.EndsWith('.') || name.EndsWith(' ') || name.StartsWith('-'))
            throw new McpException("项目名称不能为空或包含非法文件名字符、结尾空格或句点。");
        var stem = name.Split('.')[0];
        if (new[] { "CON", "PRN", "AUX", "NUL" }.Contains(stem, StringComparer.OrdinalIgnoreCase)
            || System.Text.RegularExpressions.Regex.IsMatch(stem, @"^(COM|LPT)[1-9]$",
                System.Text.RegularExpressions.RegexOptions.IgnoreCase))
            throw new McpException("不能使用 Windows 保留设备名称。");
        return name;
    }

    public void CheckTree(string directory)
    {
        RejectLinks(directory);
        foreach (var item in Directory.EnumerateFileSystemEntries(directory))
        {
            if ((File.GetAttributes(item) & FileAttributes.ReparsePoint) != 0)
                throw new McpException($"工作项目中禁止符号链接或目录联接：{item}");
            if (Directory.Exists(item))
                CheckTree(item);
        }
    }

    private static string Inside(string path, string parent)
    {
        if (!Path.IsPathFullyQualified(path))
            throw new McpException("请提供绝对路径。");
        var full = Path.GetFullPath(path);
        // 规范化后带目录分隔符比较，防止 .. 穿越以及 work-evil 等同前缀目录混入。
        if (!full.StartsWith(Path.TrimEndingDirectorySeparator(parent) + Path.DirectorySeparatorChar,
                StringComparison.OrdinalIgnoreCase))
            throw new McpException($"操作只允许在 {parent} 的子目录中执行；references 参考项目只读。");
        if (full.IndexOf(':', 2) >= 0)
            throw new McpException("路径不允许包含备用数据流。");
        RejectLinks(full);
        return full;
    }

    private static void RejectLinks(string path)
    {
        // 目标可能尚未创建，仍需检查所有已存在的祖先，避免经目录联接写回参考项目。
        for (var current = path; current is not null; current = Path.GetDirectoryName(current))
            if ((Directory.Exists(current) || File.Exists(current))
                && (File.GetAttributes(current) & FileAttributes.ReparsePoint) != 0)
                throw new McpException($"禁止通过符号链接或目录联接访问：{current}");
    }

    private static void RequireAbsent(string path)
    {
        if (Path.Exists(path))
            throw new McpException("目标已存在，请选择新的目录，不能覆盖已有项目或导出结果。");
    }
}

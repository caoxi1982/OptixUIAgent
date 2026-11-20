using Xunit;

namespace OptixCliMcp.Tests;

public sealed class CliJobsTests
{
    [Fact]
    public async Task NonzeroExitRemainsFailedAndPreservesRedactedDiagnostics()
    {
        var executable = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),
            "dotnet", "dotnet.exe");
        var studio = new StudioInfo("test", Path.GetDirectoryName(executable)!, executable, "");
        using var jobs = new CliJobs();
        const string secret = "OptixMcpTestSecret";
        var job = jobs.Start(studio, "test", ["--invalid-" + secret], password: secret);
        using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(30));
        while (job.State == "running")
            job = await jobs.StatusAsync(job.JobId, 5, timeout.Token);
        Assert.Equal("failed", job.State);
        Assert.NotEqual(0, job.ExitCode);
        Assert.NotEmpty(job.Error!);
        Assert.NotEmpty(job.Stdout + job.Stderr);
        Assert.DoesNotContain(secret, job.Stdout + job.Stderr);
        Assert.Contains("[已隐藏]", job.Stdout + job.Stderr);
    }

    [Fact]
    public async Task MissingExecutableIsAnExplicitFailedJob()
    {
        using var jobs = new CliJobs();
        var job = jobs.Start(new("test", Path.GetTempPath(),
            Path.Combine(Path.GetTempPath(), Guid.NewGuid() + ".exe"), ""), "test", []);
        job = await jobs.StatusAsync(job.JobId, 5, CancellationToken.None);
        Assert.Equal("failed", job.State);
        Assert.NotEmpty(job.Error!);
    }
}

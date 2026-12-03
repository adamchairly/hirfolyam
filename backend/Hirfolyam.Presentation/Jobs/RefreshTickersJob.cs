using Hirfolyam.Application.Features;
using MediatR;
using Quartz;

namespace Hirfolyam.Presentation.Jobs;

[DisallowConcurrentExecution]
public sealed class RefreshTickersJob(ISender sender) : IJob
{
    public Task Execute(IJobExecutionContext context)
    {
        return sender.Send(new RefreshTickersCommand(), context.CancellationToken);
    }
}

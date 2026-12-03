using Hirfolyam.Application.Features;
using Hirfolyam.Application.Shared;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace Hirfolyam.Presentation.Controllers;

[ApiController]
[Route("api/tickers")]
public sealed class TickersController(ISender sender) : ControllerBase
{
    [HttpGet]
    [ResponseCache(Duration = 60)]
    [ProducesResponseType<GetTickersResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ErrorResponse>(StatusCodes.Status500InternalServerError)]
    public async Task<GetTickersResponse> GetAsync(CancellationToken cancellationToken)
    {
        return await sender.Send(new GetTickersQuery(), cancellationToken);
    }
}

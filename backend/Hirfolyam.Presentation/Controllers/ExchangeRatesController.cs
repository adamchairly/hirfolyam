using Hirfolyam.Application.Features;
using Hirfolyam.Application.Shared;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace Hirfolyam.Presentation.Controllers;

[ApiController]
[Route("api/exchange-rates")]
public sealed class ExchangeRatesController(ISender sender) : ControllerBase
{
    [HttpGet]
    [ResponseCache(Duration = 300)]
    [ProducesResponseType<GetExchangeRatesResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ErrorResponse>(StatusCodes.Status500InternalServerError)]
    public async Task<GetExchangeRatesResponse> GetAsync(CancellationToken cancellationToken)
    {
        return await sender.Send(new GetExchangeRatesQuery(), cancellationToken);
    }

    [HttpGet("history")]
    [ResponseCache(Duration = 600)]
    [ProducesResponseType<GetExchangeRateHistoryResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ErrorResponse>(StatusCodes.Status500InternalServerError)]
    public async Task<GetExchangeRateHistoryResponse> GetHistoryAsync(CancellationToken cancellationToken)
    {
        return await sender.Send(new GetExchangeRateHistoryQuery(), cancellationToken);
    }
}

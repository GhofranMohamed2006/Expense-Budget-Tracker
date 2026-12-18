using System;
using System.Collections.Generic;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Pennywise.BLL.DTOs.Reports;
using Pennywise.BLL.Interfaces.Reports;

namespace Pennywise.Presentation.Controllers
{
    [Route("api/reports")]
    [ApiController]
    [Authorize]
    public class ReportsController : ControllerBase
    {
        private readonly IReportsService _reportsService;

        public ReportsController(IReportsService reportsService)
        {
            _reportsService = reportsService;
        }

        private string GetUserId()
        {
            return User.FindFirstValue(ClaimTypes.NameIdentifier)
                ?? User.FindFirstValue("sub")
                ?? throw new UnauthorizedAccessException(
                    "Authenticated user ID was not found in token claims.");
        }

        [HttpGet("summary")]
        [ProducesResponseType(typeof(ReportSummaryDto), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public async Task<IActionResult> GetSummary(
            [FromQuery] string period = "ThisMonth")
        {
            try
            {
                var userId = GetUserId();
                var result = await _reportsService.GetSummaryAsync(userId, period);

                return Ok(result);
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new ProblemDetails
                {
                    Status = StatusCodes.Status401Unauthorized,
                    Title = "Unauthorized",
                    Detail = ex.Message
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new ProblemDetails
                {
                    Status = StatusCodes.Status400BadRequest,
                    Title = "Invalid Request",
                    Detail = ex.Message
                });
            }
        }

        [HttpGet("income-expenses")]
        [ProducesResponseType(typeof(IEnumerable<IncomeExpenseChartDto>), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public async Task<IActionResult> GetIncomeExpenseChart(
            [FromQuery] string period = "ThisMonth")
        {
            try
            {
                var userId = GetUserId();
                var result = await _reportsService.GetIncomeExpenseChartAsync(userId, period);

                return Ok(result);
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new ProblemDetails
                {
                    Status = StatusCodes.Status401Unauthorized,
                    Title = "Unauthorized",
                    Detail = ex.Message
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new ProblemDetails
                {
                    Status = StatusCodes.Status400BadRequest,
                    Title = "Invalid Request",
                    Detail = ex.Message
                });
            }
        }

        [HttpGet("expense-distribution")]
        [ProducesResponseType(typeof(IEnumerable<ExpenseDistributionDto>), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public async Task<IActionResult> GetExpenseDistribution(
            [FromQuery] string period = "ThisMonth")
        {
            try
            {
                var userId = GetUserId();
                var result = await _reportsService.GetExpenseDistributionAsync(userId, period);

                return Ok(result);
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new ProblemDetails
                {
                    Status = StatusCodes.Status401Unauthorized,
                    Title = "Unauthorized",
                    Detail = ex.Message
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new ProblemDetails
                {
                    Status = StatusCodes.Status400BadRequest,
                    Title = "Invalid Request",
                    Detail = ex.Message
                });
            }
        }

        [HttpGet("expense-breakdown")]
        [ProducesResponseType(typeof(IEnumerable<ExpenseBreakdownDto>), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public async Task<IActionResult> GetExpenseBreakdown(
            [FromQuery] string period = "ThisMonth")
        {
            try
            {
                var userId = GetUserId();
                var result = await _reportsService.GetExpenseBreakdownAsync(userId, period);

                return Ok(result);
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new ProblemDetails
                {
                    Status = StatusCodes.Status401Unauthorized,
                    Title = "Unauthorized",
                    Detail = ex.Message
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new ProblemDetails
                {
                    Status = StatusCodes.Status400BadRequest,
                    Title = "Invalid Request",
                    Detail = ex.Message
                });
            }
        }
    }
}
using Microsoft.AspNetCore.Mvc;
using Pennywise.BLL.DTOs.Budgets;
using Pennywise.BLL.Interfaces;
using Microsoft.AspNetCore.Authorization;

namespace Pennywise.PL.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class BudgetsApiController : ControllerBase
    {
        private readonly IBudgetService _budgetService;

        public BudgetsApiController(IBudgetService budgetService)
        {
            _budgetService = budgetService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll(
            [FromQuery] int month,
            [FromQuery] int year)
        {
            var budgets = await _budgetService.GetAllAsync(month, year);
            return Ok(budgets);
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var budget = await _budgetService.GetByIdAsync(id);

            if (budget == null)
                return NotFound();

            return Ok(budget);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateBudgetDto dto)
        {
            try
            {
                var budget = await _budgetService.CreateAsync(dto);

                return CreatedAtAction(
                    nameof(GetById),
                    new { id = budget.Id },
                    budget);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(
            int id, [FromBody] UpdateBudgetDto dto)
        {
            var updated = await _budgetService.UpdateAsync(id, dto);

            if (!updated)
                return NotFound();

            return NoContent();
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _budgetService.DeleteAsync(id);

            if (!deleted)
                return NotFound();

            return NoContent();
        }
    }
}
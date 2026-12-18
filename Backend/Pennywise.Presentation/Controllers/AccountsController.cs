using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Pennywise.BLL.DTOs.Accounts;
using Pennywise.BLL.Interfaces.Accounts;

namespace Pennywise.PL.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AccountsController : ControllerBase
{
    private readonly IAccountService _accountService;

    public AccountsController(IAccountService accountService)
    {
        _accountService = accountService;
    }

    // GET: api/accounts
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var accounts = await _accountService.GetAllAsync();
        return Ok(accounts);
    }

    // GET: api/accounts/1
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var account = await _accountService.GetByIdAsync(id);

        if (account == null)
            return NotFound();

        return Ok(account);
    }

    // POST: api/accounts
    [HttpPost]
    public async Task<IActionResult> Create(
        [FromBody] CreateAccountDto dto)
    {
        var account = await _accountService.CreateAsync(dto);

        return CreatedAtAction(
            nameof(GetById),
            new { id = account.Id },
            account);
    }

    // PUT: api/accounts/1
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(
        int id,
        [FromBody] UpdateAccountDto dto)
    {
        var updated = await _accountService.UpdateAsync(id, dto);

        if (!updated)
            return NotFound();

        return NoContent();
    }

    // DELETE: api/accounts/1
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        try
        {
            var deleted = await _accountService.DeleteAsync(id);

            if (!deleted)
                return NotFound();

            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}
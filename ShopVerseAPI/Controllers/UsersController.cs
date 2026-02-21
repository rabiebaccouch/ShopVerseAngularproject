using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopVerseAPI.Data;
using ShopVerseAPI.DTOs;

namespace ShopVerseAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "admin")]
public class UsersController : ControllerBase
{
    private readonly AppDbContext _db;
    public UsersController(AppDbContext db) => _db = db;

    /// <summary>Get all users. Admin only.</summary>
    [HttpGet]
    public async Task<ActionResult<List<UserDto>>> GetAll()
    {
        var users = await _db.Users
            .Select(u => new UserDto(u.Id, u.Name, u.Email, u.Role,
                u.Phone, u.CountryCode, u.CountryFlag, u.Status, u.CreatedAt))
            .ToListAsync();
        return Ok(users);
    }

    /// <summary>Get user by ID. Admin only.</summary>
    [HttpGet("{id:int}")]
    public async Task<ActionResult<UserDto>> GetById(int id)
    {
        var u = await _db.Users.FindAsync(id);
        return u is null
            ? NotFound(new MessageResponse($"User {id} not found."))
            : Ok(new UserDto(u.Id, u.Name, u.Email, u.Role,
                u.Phone, u.CountryCode, u.CountryFlag, u.Status, u.CreatedAt));
    }

    /// <summary>Update user status (active / suspended). Admin only.</summary>
    [HttpPatch("{id:int}/status")]
    public async Task<ActionResult<UserDto>> UpdateStatus(int id, [FromBody] UpdateUserStatusRequest req)
    {
        var u = await _db.Users.FindAsync(id);
        if (u is null) return NotFound(new MessageResponse($"User {id} not found."));

        u.Status = req.Status;
        await _db.SaveChangesAsync();

        return Ok(new UserDto(u.Id, u.Name, u.Email, u.Role,
            u.Phone, u.CountryCode, u.CountryFlag, u.Status, u.CreatedAt));
    }

    /// <summary>Delete user account. Admin only.</summary>
    [HttpDelete("{id:int}")]
    public async Task<ActionResult> Delete(int id)
    {
        var u = await _db.Users.FindAsync(id);
        if (u is null) return NotFound(new MessageResponse($"User {id} not found."));

        _db.Users.Remove(u);
        await _db.SaveChangesAsync();
        return Ok(new MessageResponse($"User {id} deleted."));
    }
}

// ── Dashboard / Analytics Controller ────────────────────────────────────────

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "admin")]
public class DashboardController : ControllerBase
{
    private readonly AppDbContext _db;
    public DashboardController(AppDbContext db) => _db = db;

    /// <summary>Get aggregated stats for the admin dashboard.</summary>
    [HttpGet("stats")]
    public async Task<ActionResult<DashboardStats>> GetStats()
    {
        var totalProducts = await _db.Products.CountAsync(p => p.IsActive);
        var totalUsers = await _db.Users.CountAsync();
        var totalOrders = await _db.Orders.CountAsync();
        var pending = await _db.Orders.CountAsync(o => o.Status == "pending");
        var proceeding = await _db.Orders.CountAsync(o => o.Status == "proceeding");
        var delivered = await _db.Orders.CountAsync(o => o.Status == "delivered");

        var revenue = await _db.Orders
            .Where(o => o.Status == "delivered")
            .SumAsync(o => (decimal?)o.Total) ?? 0;

        var avgOrderValue = totalOrders > 0
            ? await _db.Orders.AverageAsync(o => (decimal?)o.Total) ?? 0
            : 0;

        // Products and revenue by category
        var byCategory = await _db.Products
            .Include(p => p.Category)
            .Include(p => p.OrderItems).ThenInclude(oi => oi.Order)
            .Where(p => p.IsActive)
            .GroupBy(p => p.Category.Name)
            .Select(g => new CategoryStat(
                g.Key,
                g.Count(),
                g.SelectMany(p => p.OrderItems)
                    .Where(oi => oi.Order.Status == "delivered")
                    .Sum(oi => (decimal?)oi.Price * oi.Quantity) ?? 0
            ))
            .ToListAsync();

        return Ok(new DashboardStats(
            totalProducts, totalUsers, totalOrders,
            pending, proceeding, delivered,
            revenue, avgOrderValue, byCategory
        ));
    }
}

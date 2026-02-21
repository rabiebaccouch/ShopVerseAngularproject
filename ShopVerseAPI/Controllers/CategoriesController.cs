using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopVerseAPI.Data;
using ShopVerseAPI.DTOs;

namespace ShopVerseAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CategoriesController : ControllerBase
{
    private readonly AppDbContext _db;
    public CategoriesController(AppDbContext db) => _db = db;

    /// <summary>Get all categories.</summary>
    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<List<CategoryDto>>> GetAll()
    {
        var cats = await _db.Categories
            .Select(c => new CategoryDto(c.Id, c.Name, c.Description, c.Icon))
            .ToListAsync();
        return Ok(cats);
    }

    /// <summary>Get category by ID.</summary>
    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public async Task<ActionResult<CategoryDto>> GetById(int id)
    {
        var c = await _db.Categories.FindAsync(id);
        return c is null
            ? NotFound(new MessageResponse($"Category {id} not found."))
            : Ok(new CategoryDto(c.Id, c.Name, c.Description, c.Icon));
    }
}

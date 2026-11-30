using Application.Common.Exceptions;
using Application.Interfaces.Repositories;
using Data.Context;
using Domain.Modules.Inventory;
using Domain.Modules.Inventory.Entities;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace Data.Repositories.Inventory;

public sealed class RoomRepository(AcheiContext context) : IRoomRepository
{
    private IQueryable<Location> Rooms(long spaceId)
    {
        return context.Locations.Where(location => location.SpaceId == spaceId && location.Type == LocationTypes.Room && location.ParentLocationId == null);
    }

    public Task<int> CountBySpaceAsync(long spaceId, CancellationToken cancellationToken = default)
    {
        return Rooms(spaceId).AsNoTracking().CountAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<Location>> ListByIdsAndSpaceAsync(IReadOnlyCollection<long> ids, long spaceId, CancellationToken cancellationToken = default)
    {
        if (ids.Count == 0)
        {
            return Array.Empty<Location>();
        }

        return await Rooms(spaceId).AsNoTracking().Where(location => ids.Contains(location.Id)).ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<Location>> ListBySpaceAsync(long spaceId, string? search = null, string? sort = null, CancellationToken cancellationToken = default)
    {
        var query = Rooms(spaceId).AsNoTracking();
        var normalizedSearch = search?.Trim();
        if (!string.IsNullOrEmpty(normalizedSearch))
        {
            query = query.Where(room => room.Name.Contains(normalizedSearch));
        }

        var orderedQuery = sort switch
        {
            null => query.OrderBy(room => room.Position).ThenBy(room => room.Name).ThenBy(room => room.Id),
            "recent" => query.OrderByDescending(room => room.CreatedAt).ThenByDescending(room => room.Id),
            "oldest" => query.OrderBy(room => room.CreatedAt).ThenBy(room => room.Id),
            "name-asc" => query.OrderBy(room => room.Name).ThenBy(room => room.Id),
            "name-desc" => query.OrderByDescending(room => room.Name).ThenByDescending(room => room.Id),
            _ => throw new ArgumentException("Ordenação inválida.")
        };

        return await orderedQuery.ToListAsync(cancellationToken);
    }

    public Task<Location?> GetByIdAndSpaceAsync(long id, long spaceId, CancellationToken cancellationToken = default)
    {
        return Rooms(spaceId).SingleOrDefaultAsync(room => room.Id == id, cancellationToken);
    }

    public async Task AddAsync(Location room, CancellationToken cancellationToken = default)
    {
        await context.Locations.AddAsync(room, cancellationToken);
        await SaveRoomAsync(cancellationToken);
    }

    public async Task UpdateAsync(Location room, CancellationToken cancellationToken = default)
    {
        context.Locations.Update(room);
        await SaveRoomAsync(cancellationToken);
    }

    public async Task DeleteAsync(Location room, CancellationToken cancellationToken = default)
    {
        context.Locations.Remove(room);
        try
        {
            await SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException exception) when (exception.InnerException is SqlException { Number: 547 })
        {
            throw InventoryExceptions.RoomHasDependencies(exception);
        }
    }

    private async Task SaveRoomAsync(CancellationToken cancellationToken)
    {
        try
        {
            await SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException exception) when (exception.InnerException is SqlException { Number: 547 })
        {
            throw InventoryExceptions.ReferenceNotFound(exception);
        }
    }

    private async Task SaveChangesAsync(CancellationToken cancellationToken)
    {
        try
        {
            await context.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateConcurrencyException exception)
        {
            throw InventoryExceptions.RoomNotFound(exception);
        }
    }
}

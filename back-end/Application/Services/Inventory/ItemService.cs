using Application.Common.Exceptions;
using Application.Interfaces.Persistence;
using Application.Interfaces.Repositories;
using Application.Interfaces.Services.Audit;
using Application.Interfaces.Services.Identity;
using Application.Interfaces.Services.Inventory;
using Application.Interfaces.Services.Spaces;
using Application.Models.Items;
using Domain.Modules.Audit;
using Domain.Modules.Audit.Entities;
using Domain.Modules.Identity;
using Domain.Modules.Inventory.Entities;
using Domain.Modules.Spaces.Entities;

namespace Application.Services.Inventory;

public sealed class ItemService(IItemRepository items, IRoomRepository rooms, IBoxRepository boxes, ISpaceAccessService access, IActivityService activities, INotificationService notifications, IUserRepository users, IUnitOfWork unitOfWork, IActivityRepository activityRepository) : IItemService
{
    #region Service Methods

    public async Task<RecentItemsResponse> ListRecentAsync(long spaceId, long userId, ListRecentItemsRequest request, CancellationToken cancellationToken = default)
    {
        await access.EnsureCanReadAsync(spaceId, userId, cancellationToken);

        var recentActivities = await activityRepository.ListRecentItemsBySpaceAsync(spaceId, request.Limit, cancellationToken);
        if (recentActivities.Count == 0)
        {
            return new RecentItemsResponse(Array.Empty<RecentItemResponse>());
        }

        var itemIds = recentActivities.Select(activity => activity.EntityId!.Value).ToArray();
        var currentItems = await items.ListByIdsAndSpaceAsync(itemIds, spaceId, cancellationToken);
        var itemsById = currentItems.ToDictionary(item => item.Id);
        var locationIds = currentItems.Select(item => item.LocationId).Distinct().ToArray();
        var currentBoxes = await boxes.ListByIdsAndSpaceAsync(locationIds, spaceId, cancellationToken);
        var boxesById = currentBoxes.ToDictionary(box => box.Id);
        var roomIds = locationIds.Concat(currentBoxes.Where(box => box.ParentLocationId.HasValue)
            .Select(box => box.ParentLocationId!.Value)).Distinct().ToArray();
        var currentRooms = await rooms.ListByIdsAndSpaceAsync(roomIds, spaceId, cancellationToken);
        var roomsById = currentRooms.ToDictionary(room => room.Id);
        var response = new List<RecentItemResponse>();

        foreach (var activity in recentActivities)
        {
            if (!itemsById.TryGetValue(activity.EntityId!.Value, out var item))
            {
                continue;
            }

            boxesById.TryGetValue(item.LocationId, out var box);
            var roomId = box?.ParentLocationId ?? item.LocationId;
            if (!roomsById.TryGetValue(roomId, out var room))
            {
                continue;
            }

            response.Add(ToResponse(item, activity, room, box));
        }

        return new RecentItemsResponse(response);
    }

    public async Task<ItemsPageResponse> ListAsync(long spaceId, long userId, ListItemsRequest request, CancellationToken cancellationToken = default)
    {
        await access.EnsureCanReadAsync(spaceId, userId, cancellationToken);

        if (request.LocationId is long locationId)
        {
            var location = await rooms.GetByIdAndSpaceAsync(locationId, spaceId, cancellationToken) ?? await boxes.GetByIdAndSpaceAsync(locationId, spaceId, cancellationToken);
            if (location is null)
            {
                throw InventoryExceptions.ItemReferenceNotFound();
            }
        }

        var query = new ItemListQuery(request.Page, request.PageSize, request.Sort, request.LocationId, request.Search);
        var result = await items.ListBySpaceAsync(spaceId, query, cancellationToken);
        var totalPages = (int)Math.Ceiling(result.TotalCount / (double)request.PageSize);
        var response = result.Items.Select(item => ToResponse(item, spaceId)).ToArray();
        return new ItemsPageResponse(response, request.Page, request.PageSize, result.TotalCount, totalPages);
    }

    public async Task<ItemResponse> GetByIdAsync(long id, long spaceId, long userId, CancellationToken cancellationToken = default)
    {
        await access.EnsureCanReadAsync(spaceId, userId, cancellationToken);
        var item = await items.GetByIdAndSpaceAsync(id, spaceId, cancellationToken) ?? throw InventoryExceptions.ItemNotFound();
        return ToResponse(item, spaceId);
    }

    public async Task<ItemResponse> CreateAsync(long spaceId, long userId, CreateItemRequest request, CancellationToken cancellationToken = default)
    {
        await access.EnsureCanEditAsync(spaceId, userId, cancellationToken);

        var location = await rooms.GetByIdAndSpaceAsync(request.LocationId, spaceId, cancellationToken)
            ?? await boxes.GetByIdAndSpaceAsync(request.LocationId, spaceId, cancellationToken) ?? throw InventoryExceptions.ItemReferenceNotFound();

        if (request.CategoryId is long categoryId && !await items.IsCategoryAvailableAsync(categoryId, spaceId, cancellationToken))
        {
            throw InventoryExceptions.ItemReferenceNotFound();
        }

        var item = new Item(location.Id, request.Name, categoryId: request.CategoryId, createdByUserId: userId, description: request.Description, quantity: request.Quantity, notes: request.Notes);
        await unitOfWork.ExecuteAsync(async transactionCancellationToken =>
        {
            await items.AddAsync(item, transactionCancellationToken);
            await activities.LogAsync(spaceId, userId, ActivityActions.Created, ActivityEntityTypes.Item, item.Id, new { item.Name, item.LocationId, item.CategoryId, item.Quantity }, transactionCancellationToken);
        }, cancellationToken);

        return ToResponse(item, spaceId);
    }

    public async Task<ItemResponse> UpdateAsync(long id, long spaceId, long userId, UpdateItemRequest request, CancellationToken cancellationToken = default)
    {
        var space = await access.EnsureCanEditAsync(spaceId, userId, cancellationToken);

        var item = await items.GetByIdAndSpaceAsync(id, spaceId, cancellationToken) ?? throw InventoryExceptions.ItemNotFound();
        var location = await rooms.GetByIdAndSpaceAsync(request.LocationId, spaceId, cancellationToken)
            ?? await boxes.GetByIdAndSpaceAsync(request.LocationId, spaceId, cancellationToken) ?? throw InventoryExceptions.ItemReferenceNotFound();

        if (request.CategoryId is long categoryId && !await items.IsCategoryAvailableAsync(categoryId, spaceId, cancellationToken))
        {
            throw InventoryExceptions.ItemReferenceNotFound();
        }

        var previousLocationId = item.LocationId;
        var action = previousLocationId == location.Id ? ActivityActions.Updated : ActivityActions.Moved;
        item.UpdateDetails(location.Id, request.Name, request.CategoryId, request.Description, request.Quantity, request.Notes);
        await unitOfWork.ExecuteAsync(async transactionCancellationToken =>
        {
            await items.UpdateAsync(item, transactionCancellationToken);
            await activities.LogAsync(spaceId, userId, action, ActivityEntityTypes.Item, item.Id, new { item.Name, item.LocationId, item.CategoryId, item.Quantity, PreviousLocationId = previousLocationId }, transactionCancellationToken);
            await NotifyOwnerAsync(space, userId, item, "Item editado", "editou", transactionCancellationToken);
        }, cancellationToken);

        return ToResponse(item, spaceId);
    }

    public async Task DeleteAsync(long id, long spaceId, long userId, CancellationToken cancellationToken = default)
    {
        var space = await access.EnsureCanEditAsync(spaceId, userId, cancellationToken);

        var item = await items.GetByIdAndSpaceAsync(id, spaceId, cancellationToken) ?? throw InventoryExceptions.ItemNotFound();
        await unitOfWork.ExecuteAsync(async transactionCancellationToken =>
        {
            await items.DeleteAsync(item, transactionCancellationToken);
            await activities.LogAsync(spaceId, userId, ActivityActions.Deleted, ActivityEntityTypes.Item, item.Id, new { item.Name, item.LocationId, item.CategoryId, item.Quantity }, transactionCancellationToken);
            await NotifyOwnerAsync(space, userId, item, "Item removido", "removeu", transactionCancellationToken);
        }, cancellationToken);
    }

    #endregion

    #region Helper Methods

    // Apenas alterações feitas por membros convidados geram notificação; o proprietário não é avisado das próprias ações.
    private async Task NotifyOwnerAsync(Space space, long userId, Item item, string title, string verb, CancellationToken cancellationToken)
    {
        if (space.OwnerUserId == userId)
        {
            return;
        }

        var authorName = (await users.ListByIdsAsync([userId], cancellationToken)).SingleOrDefault()?.Name ?? "Usuário indisponível";
        var box = await boxes.GetByIdAndSpaceAsync(item.LocationId, space.Id, cancellationToken);
        var screen = box?.ParentLocationId is long roomId ? NotificationScreens.Location(space.Id, roomId, box.Id) : NotificationScreens.Location(space.Id, item.LocationId);
        await notifications.CreateAsync(space.OwnerUserId, title, $"{authorName} {verb} o item \"{item.Name}\" no espaço \"{space.Name}\".",
            NotificationTypes.Item, screen, new { spaceId = space.Id, itemId = item.Id, item.LocationId }, cancellationToken);
    }

    private static RecentItemResponse ToResponse(Item item, Activity activity, Location room, Location? box)
    {
        return new RecentItemResponse(
            item.Id, item.Name,
            new RecentItemLocationResponse(room.Id, room.Name),
            box is null ? null : new RecentItemLocationResponse(box.Id, box.Name),
            activity.Action, DateTime.SpecifyKind(activity.CreatedAt, DateTimeKind.Utc));
    }

    private static ItemResponse ToResponse(Item item, long spaceId)
    {
        return new ItemResponse(item.Id, spaceId, item.LocationId, item.CategoryId, item.CreatedByUserId, item.Name, item.Description, item.Quantity, item.Notes, DateTime.SpecifyKind(item.CreatedAt, DateTimeKind.Utc), DateTime.SpecifyKind(item.UpdatedAt, DateTimeKind.Utc));
    }

    #endregion
}

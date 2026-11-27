using Domain.Modules.Spaces.Entities;

namespace Application.Interfaces.Services.Spaces;

public interface ISpaceAccessService
{
    Task EnsureCanReadAsync(long spaceId, long userId, CancellationToken cancellationToken = default);
    Task<Space> EnsureCanEditAsync(long spaceId, long userId, CancellationToken cancellationToken = default);
}

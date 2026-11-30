namespace SerendibLuxe.Application.Common;

public static class CurrentUserExtensions
{
    public static Guid RequireUserId(this Abstractions.ICurrentUser user)
    {
        if (!user.IsAuthenticated || user.UserId is null)
        {
            throw AppException.Unauthorized("Authentication required.");
        }

        return user.UserId.Value;
    }
}

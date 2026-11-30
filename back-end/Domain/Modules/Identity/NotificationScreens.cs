namespace Domain.Modules.Identity;

// ScreenId guarda a rota do front para onde a notificação redireciona o usuário.
public static class NotificationScreens
{
    public const string Invitations = "/convites";
    public const string Spaces = "/espacos";

    public static string Space(long spaceId)
    {
        return $"/espacos/{spaceId}";
    }

    // A visão do espaço abre as abas de Caixas (roomId) e Itens (boxId) a partir da query string.
    public static string Location(long spaceId, long roomId, long? boxId = null)
    {
        return boxId.HasValue ? $"/espacos/{spaceId}?roomId={roomId}&boxId={boxId}" : $"/espacos/{spaceId}?roomId={roomId}";
    }
}

using System.ComponentModel.DataAnnotations;

namespace Application.Models.Boxes;

public sealed class ListBoxesRequest
{
    // Sem ordenação informada, mantém a ordem padrão das mais recentes.
    [RegularExpression("^(recent|oldest|name-asc|name-desc)$", ErrorMessage = "Ordenação inválida. Use recent, oldest, name-asc ou name-desc.")]
    public string? Sort { get; init; }

    [MaxLength(100, ErrorMessage = "A busca deve ter no máximo 100 caracteres.")]
    public string? Search { get; init; }
}

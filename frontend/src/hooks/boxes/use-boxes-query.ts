import { useQuery } from "@tanstack/react-query";
import { getBoxes } from "../../services/boxes";
import type { ListBoxesRequest } from "../../services/boxes";
import { useAuthStore } from "../../stores/auth-store";

// Sem params, usa a lista completa (abas e modais de itens dependem dela).
export function useBoxesQuery(spaceId: string, params?: ListBoxesRequest) {
  const userId = useAuthStore((state) => state.session?.user.id);

  return useQuery({
    queryKey: params ? ["spaces", userId, "boxes", spaceId, "list", params] : ["spaces", userId, "boxes", spaceId, "list"],
    queryFn: ({ signal }) => getBoxes(spaceId, params, signal),
    enabled: !!userId && !!spaceId,
    staleTime: 30000,
    retry: false,
    networkMode: "always",
    meta: {
      errorMessage: "Não foi possível carregar as caixas.",
      notFoundMessage: "Espaço não encontrado ou sem permissão de acesso.",
    },
  });
}

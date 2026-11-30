import { useQuery } from "@tanstack/react-query";
import { getRooms } from "../../services/rooms";
import type { ListRoomsRequest } from "../../services/rooms";
import { useAuthStore } from "../../stores/auth-store";

// Sem params, usa a lista completa na ordem padrão (abas, visão geral e seletores dependem dela).
export function useRoomsQuery(spaceId: string, params?: ListRoomsRequest) {
  const userId = useAuthStore((state) => state.session?.user.id);

  return useQuery({
    queryKey: params ? ["spaces", userId, "rooms", spaceId, "list", params] : ["spaces", userId, "rooms", spaceId, "list"],
    queryFn: ({ signal }) => getRooms(spaceId, params, signal),
    enabled: !!userId && !!spaceId,
    staleTime: 30000,
    retry: false,
    networkMode: "always",
    meta: {
      errorMessage: "Não foi possível carregar os ambientes.",
      notFoundMessage: "Espaço não encontrado ou sem permissão de acesso.",
    },
  });
}

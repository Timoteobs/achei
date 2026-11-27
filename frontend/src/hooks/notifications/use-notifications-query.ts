import { useInfiniteQuery } from "@tanstack/react-query";
import { getNotifications } from "../../services/notifications";
import type { NotificationType } from "../../services/notifications";
import { useAuthStore } from "../../stores/auth-store";

export interface NotificationsFilter {
  type?: NotificationType;
  wasRead?: boolean;
}

export function useNotificationsQuery(filter: NotificationsFilter) {
  const userId = useAuthStore((state) => state.session?.user.id);

  return useInfiniteQuery({
    queryKey: ["notifications", userId, "list", filter],
    queryFn: ({ signal, pageParam }) => getNotifications({ ...filter, page: pageParam, pageSize: 20 }, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
    enabled: !!userId,
    staleTime: 30000,
    refetchOnMount: "always",
    retry: false,
    networkMode: "always",
    meta: { errorMessage: "Não foi possível carregar suas notificações." },
  });
}

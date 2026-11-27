import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { toast } from "sonner";
import { markNotificationAsRead } from "../../services/notifications";
import { useAuthStore } from "../../stores/auth-store";

export function useMarkNotificationAsReadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["notifications", "read"],
    mutationFn: (id: number) => markNotificationAsRead(id),
    retry: false,
    networkMode: "always",
    onMutate: () => ({ userId: useAuthStore.getState().session?.user.id }),
    onSuccess: (_response, _id, context) => {
      const userId = context?.userId;
      if (!userId || useAuthStore.getState().session?.user.id !== userId) return;
      void queryClient.invalidateQueries({ queryKey: ["notifications", userId] });
    },
    onError: (error, _id, context) => {
      const userId = context?.userId;
      if (!userId || useAuthStore.getState().session?.user.id !== userId) return;
      if (isAxiosError(error)) {
        if (error.response?.status === 401) return;
        if (error.response?.status === 404) {
          void queryClient.invalidateQueries({ queryKey: ["notifications", userId] });
          toast.warning("Esta notificação não está mais disponível.");
          return;
        }
      }
      toast.error("Não foi possível marcar a notificação como lida. Tente novamente.");
    },
  });
}

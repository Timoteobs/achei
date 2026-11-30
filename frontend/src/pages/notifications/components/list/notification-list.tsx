import { Box, Flex, IconButton, LinkOverlay, Spinner, Text } from "@chakra-ui/react";
import { Link } from "@tanstack/react-router";
import type { LinkProps } from "@tanstack/react-router";
import { Bell, Check, Package, UserPlus } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "../../../../components/button/button";
import type { ColorVariant } from "../../../../components/color-variants";
import { EmptyState } from "../../../../components/empty-state/empty-state";
import { NotificationItem } from "../../../../components/notification-item/notification-item";
import { useMarkNotificationAsReadMutation } from "../../../../hooks/notifications/use-mark-notification-as-read-mutation";
import type { useNotificationsQuery } from "../../../../hooks/notifications/use-notifications-query";
import { formatDateTime } from "../../../../utils/date";

const presentations: Record<string, { icon: LucideIcon; variant: ColorVariant }> = {
  SHARE: { icon: UserPlus, variant: "teal" },
  ITEM: { icon: Package, variant: "blue" },
};

// screenId é a rota do front gravada pela API (ex.: /espacos/1?roomId=2&boxId=3); só aceita caminhos internos.
function getNotificationRoute(screenId: string | null) {
  if (!screenId?.startsWith("/") || screenId.startsWith("//")) return undefined;
  const url = new URL(screenId, window.location.origin);
  const search = Object.fromEntries(Array.from(url.searchParams, ([key, value]) => [key, Number.isNaN(Number(value)) ? value : Number(value)]));
  return { to: url.pathname as LinkProps["to"], search };
}

export function NotificationList({ query }: Readonly<{ query: ReturnType<typeof useNotificationsQuery> }>) {
  const markAsReadMutation = useMarkNotificationAsReadMutation();
  const notifications = Array.from(new Map(
    query.data?.pages.flatMap((page) => page.items).map((notification) => [notification.id, notification]),
  ).values());

  if (query.isPending) {
    return (
      <Flex role="status" align="center" gap="3" mt="6" p="5" color="fg.muted">
        <Spinner size="sm" color="brand.fg" />
        <Text fontSize="sm">Carregando notificações...</Text>
      </Flex>
    );
  }

  if (query.isError && notifications.length === 0) {
    return <ListError message="Não foi possível carregar suas notificações." loading={query.isFetching} onRetry={() => { void query.refetch(); }} />;
  }

  if (notifications.length === 0) {
    return <EmptyState title="Nenhuma notificação" description="As atualizações dos seus espaços aparecerão aqui." />;
  }

  return (
    <Box aria-busy={query.isFetching}>
      <Box
        as="ul"
        aria-label="Notificações"
        listStyleType="none"
        mt="6"
        mb="0"
        p="0"
        minW="0"
        bg="bg.surface"
        borderWidth="1px"
        borderColor="border.default"
        borderRadius="sm"
        overflow="hidden"
      >
        {notifications.map((notification) => {
          const presentation = presentations[notification.type] ?? { icon: Bell, variant: "neutral" };
          const route = getNotificationRoute(notification.screenId);
          return (
            <Box
              as="li"
              key={notification.id}
              minW="0"
              borderBottomWidth="1px"
              borderColor="border.default"
              _last={{ borderBottomWidth: "0" }}
            >
              <NotificationItem
                icon={presentation.icon}
                iconVariant={presentation.variant}
                title={route ? (
                  <LinkOverlay asChild>
                    <Link
                      to={route.to}
                      search={route.search as never}
                      onClick={() => {
                        if (!notification.wasRead) markAsReadMutation.mutate(notification.id);
                      }}
                    >
                      {notification.title}
                    </Link>
                  </LinkOverlay>
                ) : notification.title}
                description={notification.message}
                date={formatDateTime(notification.sentAt)}
                unread={!notification.wasRead}
                actions={!notification.wasRead && (
                  <IconButton
                    type="button"
                    aria-label={`Marcar como lida: ${notification.title}`}
                    title="Marcar como lida"
                    variant="ghost"
                    boxSize="10"
                    minW="10"
                    color="fg.muted"
                    borderRadius="sm"
                    _hover={{ bg: "bg.subtle" }}
                    loading={markAsReadMutation.isPending && markAsReadMutation.variables === notification.id}
                    disabled={markAsReadMutation.isPending}
                    onClick={() => markAsReadMutation.mutate(notification.id)}
                  >
                    <Check size={20} strokeWidth={1.8} aria-hidden="true" />
                  </IconButton>
                )}
              />
            </Box>
          );
        })}
      </Box>
      {query.isError ? (
        <ListError
          message={query.isFetchNextPageError ? "Não foi possível carregar mais notificações." : "Não foi possível atualizar as notificações."}
          loading={query.isFetching}
          onRetry={() => {
            if (query.isFetchNextPageError) {
              void query.fetchNextPage({ cancelRefetch: false });
            } else {
              void query.refetch();
            }
          }}
        />
      ) : query.hasNextPage && (
        <Flex justify="center" p="4">
          <Button type="button" variant="outline" h="10" px="4" loading={query.isFetchingNextPage} disabled={query.isFetching} onClick={() => { void query.fetchNextPage({ cancelRefetch: false }); }}>
            Carregar mais notificações
          </Button>
        </Flex>
      )}
    </Box>
  );
}

function ListError({ message, loading, onRetry }: Readonly<{ message: string; loading: boolean; onRetry: () => void }>) {
  return (
    <Flex align="center" gap="3" wrap="wrap" mt="6" p="5">
      <Text role="alert" color="fg.muted" fontSize="sm">{message}</Text>
      <Button type="button" variant="outline" h="10" px="4" loading={loading} onClick={onRetry}>Tentar novamente</Button>
    </Flex>
  );
}

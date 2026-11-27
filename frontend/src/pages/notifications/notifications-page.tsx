import { Box } from "@chakra-ui/react";
import { useState } from "react";
import { CollectionHeader } from "../../components/collection-header/collection-header";
import { useNotificationsQuery } from "../../hooks/notifications/use-notifications-query";
import { NotificationFilters } from "./components/filters/notification-filters";
import { notificationFilters } from "./components/filters/notification-filter-options";
import type { NotificationFilterId } from "./components/filters/notification-filter-options";
import { NotificationList } from "./components/list/notification-list";

export function NotificationsPage() {
  const [filterId, setFilterId] = useState<NotificationFilterId>("all");
  const filter = notificationFilters.find(({ id }) => id === filterId)?.filter ?? {};
  const query = useNotificationsQuery(filter);

  return (
    <Box
      as="main"
      flex="1"
      minW="0"
      px={{ base: "5", md: "6", lg: "8" }}
      py="5"
    >
      <CollectionHeader
        title="Notificações"
        description="Acompanhe as atualizações dos seus espaços."
        searchLabel="Buscar notificações"
        showFilters={false}
      />
      <NotificationFilters value={filterId} unreadCount={query.data?.pages[0]?.unreadCount} onChange={setFilterId} />
      <NotificationList query={query} />
    </Box>
  );
}

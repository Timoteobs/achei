import { Flex } from "@chakra-ui/react";
import { FilterChip } from "../../../../components/filter-chip/filter-chip";
import { notificationFilters } from "./notification-filter-options";
import type { NotificationFilterId } from "./notification-filter-options";

export interface NotificationFiltersProps {
  value: NotificationFilterId;
  unreadCount?: number;
  onChange: (value: NotificationFilterId) => void;
}

export function NotificationFilters({ value, unreadCount, onChange }: Readonly<NotificationFiltersProps>) {
  return (
    <Flex
      role="group"
      aria-label="Filtros de notificações"
      flexWrap="wrap"
      gap="3"
      w="full"
      minW="0"
      mt="6"
    >
      {notificationFilters.map(({ id, label }) => (
        <FilterChip
          key={id}
          active={value === id}
          badge={id === "unread" && unreadCount ? unreadCount : undefined}
          onClick={() => onChange(id)}
        >
          {label}
        </FilterChip>
      ))}
    </Flex>
  );
}

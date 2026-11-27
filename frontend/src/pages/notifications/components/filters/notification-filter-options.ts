import type { NotificationsFilter } from "../../../../hooks/notifications/use-notifications-query";

export const notificationFilters = [
  { id: "all", label: "Todas", filter: {} },
  { id: "unread", label: "Não lidas", filter: { wasRead: false } },
  { id: "shares", label: "Compartilhamentos", filter: { type: "SHARE" } },
  { id: "items", label: "Itens", filter: { type: "ITEM" } },
] as const satisfies { id: string; label: string; filter: NotificationsFilter }[];

export type NotificationFilterId = (typeof notificationFilters)[number]["id"];

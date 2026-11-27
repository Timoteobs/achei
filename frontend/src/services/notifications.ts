import { api } from "./api";

export type NotificationType = "SHARE" | "ITEM";

export interface NotificationResponse {
  id: number;
  userId: number;
  title: string;
  message: string;
  type: string;
  screenId: string | null;
  payload: string | null;
  wasRead: boolean;
  sentAt: string;
  readAt: string | null;
  createdAt: string;
  updatedAt: string | null;
}

export interface ListNotificationsRequest {
  page: number;
  pageSize: number;
  type?: NotificationType;
  wasRead?: boolean;
}

export interface NotificationsPageResponse {
  items: NotificationResponse[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  unreadCount: number;
}

export async function getNotifications(params: ListNotificationsRequest, signal?: AbortSignal) {
  const { data } = await api.get<NotificationsPageResponse>("/notifications", { params, signal });
  return data;
}

export async function markNotificationAsRead(id: number) {
  const { data } = await api.put<NotificationResponse>(`/notifications/${id}/read`);
  return data;
}

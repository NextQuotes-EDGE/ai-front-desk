"use client";

import { create } from "zustand";
import type { AppNotification, NotificationType } from "@/types";

interface NotificationState {
  notifications: AppNotification[];
  unread: number;
  preferences: Record<NotificationType, boolean>;
  setNotifications: (items: AppNotification[]) => void;
  markAllRead: () => void;
  markRead: (id: string) => void;
  setPreferences: (prefs: Record<NotificationType, boolean>) => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [],
  unread: 0,
  preferences: {
    booking: true,
    "failed-booking": true,
    escalation: true,
    "missed-call": true,
    outage: true,
    "low-confidence": true,
    "usage-threshold": true,
    payment: true,
  },
  setNotifications: (items) =>
    set({ notifications: items, unread: items.filter((n) => !n.read).length }),
  markAllRead: () =>
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
      unread: 0,
    })),
  markRead: (id) =>
    set((s) => ({
      notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
      unread: Math.max(0, s.notifications.filter((n) => !n.read && n.id !== id).length),
    })),
  setPreferences: (prefs) => set({ preferences: prefs }),
}));

"use client";

import { useState, useEffect, useCallback } from "react";
import type { AppNotification } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Bell, BellOff, X, Check, CheckCheck, Info, AlertTriangle,
  CheckCircle2, XCircle, Clock, Trash2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";
import Link from "next/link";

const typeConfig: Record<string, { icon: typeof Info; color: string; bg: string }> = {
  info: { icon: Info, color: "text-blue-400", bg: "bg-blue-500/15" },
  warning: { icon: AlertTriangle, color: "text-amber-400", bg: "bg-amber-500/15" },
  success: { icon: CheckCircle2, color: "text-emerald-400", bg: "bg-emerald-500/15" },
  error: { icon: XCircle, color: "text-red-400", bg: "bg-red-500/15" },
  reminder: { icon: Clock, color: "text-purple-400", bg: "bg-purple-500/15" },
};

export function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [permissionGranted, setPermissionGranted] = useState(false);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
        setUnreadCount(data.filter((n: AppNotification) => !n.read).length);
      }
    } catch {}
  }, []);

  useEffect(() => {
    fetchNotifications();
    // Poll every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  // Check browser notification permission
  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setPermissionGranted(Notification.permission === "granted");
    }
  }, []);

  const requestPermission = async () => {
    if (typeof window !== "undefined" && "Notification" in window) {
      const result = await Notification.requestPermission();
      setPermissionGranted(result === "granted");
      if (result === "granted") {
        new Notification("Bildirimler Açıldı! 🔔", {
          body: "Artık hatırlatıcı ve uyarı bildirimleri alacaksınız.",
          icon: "/favicon.ico",
        });
      }
    }
  };

  // Send browser notification for new unread notifications
  useEffect(() => {
    if (permissionGranted && notifications.length > 0) {
      const newest = notifications[0];
      if (!newest.read && newest.createdAt) {
        const createdAt = new Date(newest.createdAt).getTime();
        const now = Date.now();
        // Only show browser notification for notifications created in the last 60 seconds
        if (now - createdAt < 60000) {
          new Notification(newest.title, {
            body: newest.message,
            icon: "/favicon.ico",
          });
        }
      }
    }
  }, [notifications, permissionGranted]);

  const markRead = async (id: number) => {
    await fetch("/api/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "markRead", id }),
    });
    fetchNotifications();
  };

  const markAllRead = async () => {
    await fetch("/api/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "markAllRead" }),
    });
    fetchNotifications();
  };

  const deleteNotification = async (id: number) => {
    await fetch("/api/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete", id }),
    });
    fetchNotifications();
  };

  return (
    <div className="relative">
      {/* Bell Button */}
      <Button
        size="icon"
        variant="ghost"
        onClick={() => setIsOpen(!isOpen)}
        className="relative"
        title="Bildirimler"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-red-500 text-[9px] font-bold text-white flex items-center justify-center animate-pulse">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </Button>

      {/* Dropdown Panel */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              className="absolute right-0 top-full mt-2 w-80 sm:w-96 max-h-[500px] bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-2xl z-50 overflow-hidden"
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <Bell className="h-4 w-4 text-[var(--primary)]" />
                  Bildirimler
                  {unreadCount > 0 && (
                    <span className="text-[10px] bg-red-500 text-white px-1.5 py-0.5 rounded-full">{unreadCount}</span>
                  )}
                </h3>
                <div className="flex items-center gap-1">
                  {unreadCount > 0 && (
                    <button onClick={markAllRead} className="text-[10px] text-[var(--primary)] hover:underline cursor-pointer px-2 py-1">
                      Tümünü oku
                    </button>
                  )}
                  {!permissionGranted && (
                    <button onClick={requestPermission} className="text-[10px] bg-[var(--primary)] text-[var(--primary-foreground)] px-2 py-1 rounded-md cursor-pointer hover:opacity-90">
                      🔔 İzin Ver
                    </button>
                  )}
                </div>
              </div>

              {/* Notification List */}
              <div className="overflow-y-auto max-h-[400px]" style={{ scrollbarWidth: "thin" }}>
                {notifications.length === 0 ? (
                  <div className="text-center py-12">
                    <BellOff className="h-8 w-8 text-[var(--muted-foreground)] mx-auto mb-2 opacity-30" />
                    <p className="text-xs text-[var(--muted-foreground)]">Bildirim yok</p>
                  </div>
                ) : (
                  notifications.map((notification) => {
                    const config = typeConfig[notification.type] || typeConfig.info;
                    const Icon = config.icon;
                    return (
                      <motion.div
                        key={notification.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={`flex items-start gap-3 px-4 py-3 border-b border-[var(--border)] transition-colors hover:bg-[var(--accent)]/50 ${
                          !notification.read ? "bg-[var(--primary)]/5" : ""
                        }`}
                      >
                        <div className={`rounded-md p-1 ${config.bg} shrink-0 mt-0.5`}>
                          <Icon className={`h-3.5 w-3.5 ${config.color}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className={`text-xs font-medium leading-snug ${!notification.read ? "" : "text-[var(--muted-foreground)]"}`}>
                              {notification.title}
                            </p>
                            <div className="flex items-center gap-0.5 shrink-0">
                              {!notification.read && (
                                <button onClick={() => markRead(notification.id)} className="p-0.5 rounded hover:bg-[var(--accent)] cursor-pointer" title="Okundu">
                                  <Check className="h-3 w-3 text-[var(--muted-foreground)]" />
                                </button>
                              )}
                              <button onClick={() => deleteNotification(notification.id)} className="p-0.5 rounded hover:bg-red-500/15 cursor-pointer" title="Sil">
                                <Trash2 className="h-3 w-3 text-red-400" />
                              </button>
                            </div>
                          </div>
                          <p className="text-[10px] text-[var(--muted-foreground)] mt-0.5 leading-relaxed">{notification.message}</p>
                          <p className="text-[9px] text-[var(--muted-foreground)] mt-1 opacity-60">
                            {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true, locale: tr })}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

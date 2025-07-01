"use client";

import React, { useState, useEffect, useRef } from "react";
import { Bell, AlertTriangle, Archive, Trash2 } from "lucide-react";
import { Notification } from "types";
import {
  archiveNotification,
  archiveAllNotifications,
  getNotifications,
  markNotificationAsRead,
} from "@/actions/notifications";
import { toast } from "sonner";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";

export const Notifications = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchNotifications = async () => {
    try {
      setIsLoading(true);
      const fetchedNotifications = await getNotifications();
      setNotifications(fetchedNotifications);
    } catch (error) {
      toast.error("Failed to fetch notifications");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // 30-second polling
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleArchiveNotification = async (notificationId: string) => {
    try {
      await archiveNotification(notificationId);
      setNotifications(notifications.filter((n) => n.id !== notificationId));
      toast.success("Notification archived successfully");
    } catch (error) {
      toast.error("Failed to archive notification");
      console.error(error);
    }
  };

  const handleArchiveAll = async () => {
    try {
      await archiveAllNotifications();
      setNotifications([]);
      setIsOpen(false);
      toast.success("All notifications archived successfully");
    } catch (error) {
      toast.error("Failed to archive all notifications");
      console.error(error);
    }
  };

  const handleNotificationClick = async (notification: Notification) => {
    if (notification.link && !notification.isRead) {
      try {
        await markNotificationAsRead(notification.id);
        setNotifications((prev) =>
          prev.map((n) =>
            n.id === notification.id ? { ...n, isRead: true } : n,
          ),
        );
      } catch (error) {
        toast.error("Failed to mark notification as read");
        console.error(error);
      }
    }
  };

  const getIconForLevel = (level: string) => {
    switch (level) {
      case "WARNING":
        return (
          <AlertTriangle className="w-5 h-5 text-yellow-500 dark:text-yellow-400" />
        );
      case "ERROR":
        return (
          <AlertTriangle className="w-5 h-5 text-red-500 dark:text-red-400" />
        );
      case "INFO":
        return <Bell className="w-5 h-5 text-gray-500 dark:text-gray-400" />;
      default:
        return <Bell className="w-5 h-5 text-gray-600 dark:text-gray-300" />;
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="relative" ref={wrapperRef}>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsOpen(!isOpen)}
        disabled={isLoading}
        className="relative z-[60]"
      >
        <Bell className="w-6 h-6 text-gray-600 dark:text-gray-300" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-red-500 rounded-full transform translate-x-1/2 -translate-y-1/2">
            {unreadCount}
          </span>
        )}
      </Button>
      {isOpen && (
        <Card
          className="absolute right-0 mt-2 w-[550px] bg-gray-100 dark:bg-gray-800 shadow-xl rounded-lg z-[60] max-h-[500px]"
          style={{ top: "calc(100% + 8px)" }}
        >
          <ScrollArea className="max-h-[500px]">
            <CardContent className="p-3">
              {notifications.length === 0 ? (
                <div className="p-3 text-center text-sm text-gray-500 dark:text-gray-400">
                  No new notifications
                </div>
              ) : (
                <div className="space-y-2">
                  {notifications.map((notification) => (
                    <Card
                      key={notification.id}
                      className="flex items-center p-3 hover:bg-gray-200 dark:hover:bg-gray-700 dark:bg-gray-700 rounded cursor-pointer group"
                    >
                      {notification.link ? (
                        <Link
                          href={notification.link}
                          className="flex items-center flex-1"
                          onClick={() => handleNotificationClick(notification)}
                        >
                          {getIconForLevel(notification.level)}
                          <span className="ml-2 flex-1 text-sm text-gray-800 dark:text-gray-200">
                            {notification.message}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {formatDistanceToNow(
                              new Date(notification.createdAt),
                              {
                                addSuffix: true,
                              },
                            )}
                          </span>
                        </Link>
                      ) : (
                        <div className="flex items-center flex-1">
                          {getIconForLevel(notification.level)}
                          <span className="ml-2 flex-1 text-sm text-gray-800 dark:text-gray-200">
                            {notification.message}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {formatDistanceToNow(
                              new Date(notification.createdAt),
                              {
                                addSuffix: true,
                              },
                            )}
                          </span>
                        </div>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          handleArchiveNotification(notification.id)
                        }
                        className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                      </Button>
                    </Card>
                  ))}
                  <Card
                    className="flex items-center p-3 hover:bg-gray-200 dark:bg-gray-700 rounded cursor-pointer"
                    onClick={handleArchiveAll}
                  >
                    <Archive className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                    <span className="ml-2 flex-1 text-sm text-gray-800 dark:text-gray-200">
                      Archive All Notifications
                    </span>
                  </Card>
                </div>
              )}
            </CardContent>
          </ScrollArea>
        </Card>
      )}
    </div>
  );
};


"use client";
// The exported code uses Tailwind CSS. Install Tailwind CSS in your dev environment to ensure all styles work.

import React, { useState, useEffect } from "react";
import Link from 'next/link';
import { getSetting, setSetting } from '@/lib/db';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

const defaultNotifications = [
    {
      id: "notif-1",
      type: "achievement",
      icon: "fa-medal",
      iconBg: "bg-amber-500/20",
      iconColor: "text-amber-500",
      content:
        'You\'ve earned the "Mindfulness Master" badge for completing 30 days of meditation!',
      timestamp: new Date(2025, 4, 31, 9, 30).toISOString(),
      read: false,
    },
    {
      id: "notif-2",
      type: "social",
      icon: "fa-comment",
      iconBg: "bg-purple-500/20",
      iconColor: "text-purple-500",
      content:
        'Sarah commented on your affirmation journey: "So inspiring to see your progress!"',
      timestamp: new Date(2025, 4, 31, 8, 15).toISOString(),
      read: false,
    },
    {
      id: "notif-3",
      type: "system",
      icon: "fa-bell",
      iconBg: "bg-blue-500/20",
      iconColor: "text-blue-500",
      content:
        "Your daily affirmation reminder is now set for 8:00 AM every morning.",
      timestamp: new Date(2025, 4, 30, 20, 45).toISOString(),
      read: true,
    },
    {
      id: "notif-4",
      type: "achievement",
      icon: "fa-star",
      iconBg: "bg-[#00ffcc]/20",
      iconColor: "text-[#00ffcc]",
      content:
        "You've maintained your affirmation streak for 7 days! Keep up the great work!",
      timestamp: new Date(2025, 4, 30, 16, 20).toISOString(),
      read: false,
    },
    {
      id: "notif-5",
      type: "social",
      icon: "fa-heart",
      iconBg: "bg-red-500/20",
      iconColor: "text-red-500",
      content: "Michael liked your recent affirmation about career growth.",
      timestamp: new Date(2025, 4, 30, 12, 10).toISOString(),
      read: true,
    },
    {
      id: "notif-6",
      type: "system",
      icon: "fa-sync",
      iconBg: "bg-green-500/20",
      iconColor: "text-green-500",
      content:
        "Your account has been successfully upgraded to Premium. Enjoy all the new features!",
      timestamp: new Date(2025, 4, 29, 19, 30).toISOString(),
      read: true,
    },
    {
      id: "notif-7",
      type: "achievement",
      icon: "fa-trophy",
      iconBg: "bg-amber-500/20",
      iconColor: "text-amber-500",
      content:
        'Congratulations! You\'ve completed the "21 Days of Gratitude" challenge.',
      timestamp: new Date(2025, 4, 29, 14, 45).toISOString(),
      read: true,
    },
    {
      id: "notif-8",
      type: "social",
      icon: "fa-user-plus",
      iconBg: "bg-indigo-500/20",
      iconColor: "text-indigo-500",
      content: "Jennifer started following your affirmation journey.",
      timestamp: new Date(2025, 4, 28, 10, 15).toISOString(),
      read: true,
    },
    {
      id: "notif-9",
      type: "system",
      icon: "fa-calendar-check",
      iconBg: "bg-blue-500/20",
      iconColor: "text-blue-500",
      content:
        "Your sound healing session has been scheduled for tomorrow at 6:00 PM.",
      timestamp: new Date(2025, 4, 28, 8, 30).toISOString(),
      read: true,
    },
    {
      id: "notif-10",
      type: "achievement",
      icon: "fa-fire",
      iconBg: "bg-orange-500/20",
      iconColor: "text-orange-500",
      content:
        "You've set a new record! 30 consecutive days of affirmations completed.",
      timestamp: new Date(2025, 4, 27, 21, 20).toISOString(),
      read: true,
    },
  ];


const App: React.FC = () => {
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Handle category dropdown
      const categoryDropdown = document.getElementById("categoryDropdown");
      const categoryButton = document.getElementById("categoryDropdownButton");
      if (
        categoryDropdown &&
        categoryButton &&
        !categoryButton.contains(event.target as Node) &&
        !categoryDropdown.contains(event.target as Node)
      ) {
        categoryDropdown.classList.add("hidden");
      }

      // Handle sort dropdown
      const sortDropdown = document.getElementById("sortDropdown");
      const sortButton = document.getElementById("sortDropdownButton");
      const sortIcon = document.getElementById("sortDropdownIcon");
      if (
        sortDropdown &&
        sortButton &&
        !sortButton.contains(event.target as Node) &&
        !sortDropdown.contains(event.target as Node)
      ) {
        sortDropdown.classList.add("hidden");
        if (sortIcon) {
          sortIcon.classList.remove("rotate-180");
        }
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  // State for notification filters
  const [activeFilter, setActiveFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("latest");
  const [showSettings, setShowSettings] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [showSystemDisableConfirm, setShowSystemDisableConfirm] = useState(false);

  const [notificationsList, setNotificationsList] = useState<any[]>([]);

  useEffect(() => {
    const loadNotifications = async () => {
        let savedNotifications = await getSetting('notifications');
        if (!savedNotifications || savedNotifications.length === 0) {
            savedNotifications = defaultNotifications;
            await setSetting('notifications', savedNotifications);
        }
        setNotificationsList(savedNotifications);
    };
    loadNotifications();
  }, []);
  
  const updateStoredNotifications = async (updatedNotifications: any[]) => {
      setNotificationsList(updatedNotifications);
      await setSetting('notifications', updatedNotifications);
  };

  const [settings, setSettings] = useState({
    sound: true,
    vibration: true,
    deliveryMethods: {
      email: true,
      push: true,
      inApp: true,
    },
    categories: {
      achievement: true,
      social: true,
      system: true,
    },
  });

  useEffect(() => {
    const loadSettings = async () => {
        const savedSettings = await getSetting('notificationSettings');
        if (savedSettings) {
            setSettings(savedSettings);
        }
    };
    loadSettings();
  }, []);

  const handleSettingsSave = async () => {
    await setSetting('notificationSettings', settings);
    setShowSettings(false);
    showToastMessage("Settings saved successfully");
  };

  const handleCategoryChange = (category: string, enabled: boolean) => {
    if (category === 'system' && !enabled) {
      setShowSystemDisableConfirm(true);
    } else {
      setSettings(prev => ({
        ...prev,
        categories: {
          ...prev.categories,
          [category]: enabled,
        },
      }));
    }
  };
  
  const confirmDisableSystemNotifications = () => {
    setSettings(prev => ({
      ...prev,
      categories: {
        ...prev.categories,
        system: false,
      },
    }));
    setShowSystemDisableConfirm(false);
  };

  // Filter notifications based on active filters
  const filteredNotifications = notificationsList
    .filter((notification) => {
      if (activeFilter === "read") return notification.read;
      if (activeFilter === "unread") return !notification.read;
      return true;
    })
    .filter((notification) => {
      if (categoryFilter === "all") return true;
      return notification.type === categoryFilter.toLowerCase();
    })
    .sort((a, b) => {
      if (sortOrder === "latest") {
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      } else {
        return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
      }
    });

  // Group notifications by date
  const groupedNotifications: Record<string, typeof notificationsList> = {};
  filteredNotifications.forEach((notification) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const notificationDate = new Date(notification.timestamp);
    let dateGroup = "";
    if (notificationDate.toDateString() === today.toDateString()) {
      dateGroup = "Today";
    } else if (
      notificationDate.toDateString() === yesterday.toDateString()
    ) {
      dateGroup = "Yesterday";
    } else {
      // Check if it's within this week
      const daysDiff = Math.floor(
        (today.getTime() - notificationDate.getTime()) /
          (1000 * 60 * 60 * 24),
      );
      if (daysDiff < 7) {
        dateGroup = "This Week";
      } else {
        dateGroup = "Earlier";
      }
    }
    if (!groupedNotifications[dateGroup]) {
      groupedNotifications[dateGroup] = [];
    }
    groupedNotifications[dateGroup].push(notification);
  });

  // Show toast message
  const showToastMessage = (message: string) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 3000);
  };

  // Mark notification as read
  const markAsRead = (id: string) => {
    const updatedNotifications = notificationsList.map((notification) =>
      notification.id === id ? { ...notification, read: true } : notification,
    );
    updateStoredNotifications(updatedNotifications);
    showToastMessage("Notification marked as read");
  };

  // Mark all as read
  const markAllAsRead = () => {
    const updatedNotifications = notificationsList.map((notification) => ({
      ...notification,
      read: true,
    }));
    updateStoredNotifications(updatedNotifications);
    showToastMessage("All notifications marked as read");
  };

  // Delete notification
  const deleteNotification = (id: string) => {
    const updatedNotifications = notificationsList.filter(
      (notification) => notification.id !== id,
    );
    updateStoredNotifications(updatedNotifications);
    showToastMessage("Notification deleted");
  };

  // Format time
  const formatTime = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffMins < 60) {
      return `${diffMins} min ago`;
    } else if (diffHours < 24) {
      return `${diffHours} hours ago`;
    } else if (diffDays === 1) {
      return "Yesterday";
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    }
  };

  return (
    <div className="bg-[#1a2634] min-h-screen text-white text-sm">
      {/* Navigation Bar */}
      <div className="fixed w-full top-0 z-50 bg-[#1a2634]/80 backdrop-blur-sm border-b border-[#2a3844]">
        <div className="flex justify-between items-center px-4 py-2 mt-[calc(env(safe-area-inset-top))] pt-[calc(env(safe-area-inset-top)+0.5rem)]">
          <div className="flex items-center">
            <Link
              href="/"
              className="text-white hover:text-[#00ffcc] cursor-pointer no-underline"
            >
              <i className="fas fa-arrow-left text-lg mr-2"></i>
            </Link>
            <div className="text-lg font-semibold text-white">
              Notifications
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button
              id="settingsButton"
              onClick={() => setShowSettings(true)}
              className="text-white hover:text-[#00ffcc] cursor-pointer !rounded-button"
            >
              <i className="fas fa-cog text-xl"></i>
            </button>
            {/* Settings Modal */}
            {showSettings && (
              <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center px-4 pt-[15%]">
                <div className="bg-[#2a3844] w-full max-w-md max-h-[90vh] overflow-y-auto rounded-lg">
                  <div className="p-4">
                    <div className="flex justify-between items-center mb-4">
                      <h2 className="text-lg font-semibold">
                        Notification Settings
                      </h2>
                      <button
                        id="closeSettingsButton"
                        onClick={() => setShowSettings(false)}
                        className="text-white/60 hover:text-white"
                      >
                        <i className="fas fa-times text-lg"></i>
                      </button>
                    </div>
                    <div className="space-y-4">
                      {/* Basic Settings */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Sound</span>
                          <button
                            id="soundToggle"
                            onClick={() =>
                              setSettings({
                                ...settings,
                                sound: !settings.sound,
                              })
                            }
                            className={`w-10 h-5 rounded-full transition-colors ${settings.sound ? "bg-[#00ffcc]" : "bg-[#1a2634]"} relative`}
                          >
                            <span
                              className={`block w-4 h-4 rounded-full bg-white transition-transform ${settings.sound ? "translate-x-5" : "translate-x-0.5"} absolute top-0.5`}
                            ></span>
                          </button>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Vibration</span>
                          <button
                            id="vibrationToggle"
                            onClick={() =>
                              setSettings({
                                ...settings,
                                vibration: !settings.vibration,
                              })
                            }
                            className={`w-10 h-5 rounded-full transition-colors ${settings.vibration ? "bg-[#00ffcc]" : "bg-[#1a2634]"} relative`}
                          >
                            <span
                              className={`block w-4 h-4 rounded-full bg-white transition-transform ${settings.vibration ? "translate-x-5" : "translate-x-0.5"} absolute top-0.5`}
                            ></span>
                          </button>
                        </div>
                      </div>
                      {/* Delivery Methods */}
                      <div>
                        <h3 className="text-base font-medium mb-2">
                          Delivery Methods
                        </h3>
                        <div className="space-y-3">
                          {Object.entries(settings.deliveryMethods).map(
                            ([method, enabled]) => (
                              <div
                                key={method}
                                className="flex items-center justify-between"
                              >
                                <span className="capitalize text-sm">{method}</span>
                                <button
                                  id={`${method}Toggle`}
                                  onClick={() =>
                                    setSettings({
                                      ...settings,
                                      deliveryMethods: {
                                        ...settings.deliveryMethods,
                                        [method]: !enabled,
                                      },
                                    })
                                  }
                                  className={`w-10 h-5 rounded-full transition-colors ${enabled ? "bg-[#00ffcc]" : "bg-[#1a2634]"} relative`}
                                >
                                  <span
                                    className={`block w-4 h-4 rounded-full bg-white transition-transform ${enabled ? "translate-x-5" : "translate-x-0.5"} absolute top-0.5`}
                                  ></span>
                                </button>
                              </div>
                            ),
                          )}
                        </div>
                      </div>
                      {/* Categories */}
                      <div>
                        <h3 className="text-base font-medium mb-2">Categories</h3>
                        <div className="space-y-3">
                          {Object.entries(settings.categories).map(
                            ([category, enabled]) => (
                              <div
                                key={category}
                                className="flex items-center justify-between"
                              >
                                <span className="capitalize text-sm">{category}</span>
                                <button
                                  id={`${category}Toggle`}
                                  onClick={() => handleCategoryChange(category, !enabled)}
                                  className={`w-10 h-5 rounded-full transition-colors ${enabled ? "bg-[#00ffcc]" : "bg-[#1a2634]"} relative`}
                                >
                                  <span
                                    className={`block w-4 h-4 rounded-full bg-white transition-transform ${enabled ? "translate-x-5" : "translate-x-0.5"} absolute top-0.5`}
                                  ></span>
                                </button>
                              </div>
                            ),
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-3 mt-5">
                      <button
                        id="cancelButton"
                        onClick={() => setShowSettings(false)}
                        className="flex-1 py-2 px-3 rounded-md bg-[#1a2634] text-white font-medium hover:bg-[#1a2634]/80 text-sm !rounded-button"
                      >
                        Cancel
                      </button>
                      <button
                        id="saveButton"
                        onClick={handleSettingsSave}
                        className="flex-1 py-2 px-3 rounded-md bg-[#00ffcc] text-[#1a2634] font-medium hover:bg-[#00ffcc]/80 text-sm !rounded-button"
                      >
                        Save Changes
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      {/* Main Content */}
      <div className="pt-[calc(3rem+env(safe-area-inset-top))] pb-20 px-4 safe-area-inset-top">
        {/* Filter Options */}
        <div className="mb-5">
          {/* Read/Unread Tabs */}
          <div className="bg-[#2a3844] p-1.5 rounded-md flex mb-4">
            <button
              onClick={() => setActiveFilter("all")}
              className={`flex-1 py-2 text-center rounded-md cursor-pointer text-sm !rounded-button ${
                activeFilter === "all"
                  ? "bg-[#00ffcc] text-[#1a2634] font-medium shadow-sm"
                  : "text-white hover:bg-[#1a2634]/50"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setActiveFilter("unread")}
              className={`flex-1 py-2 text-center rounded-md cursor-pointer text-sm !rounded-button ${
                activeFilter === "unread"
                  ? "bg-[#00ffcc] text-[#1a2634] font-medium shadow-sm"
                  : "text-white hover:bg-[#1a2634]/50"
              }`}
            >
              Unread
            </button>
            <button
              onClick={() => setActiveFilter("read")}
              className={`flex-1 py-2 text-center rounded-md cursor-pointer text-sm !rounded-button ${
                activeFilter === "read"
                  ? "bg-[#00ffcc] text-[#1a2634] font-medium shadow-sm"
                  : "text-white hover:bg-[#1a2634]/50"
              }`}
            >
              Read
            </button>
          </div>
          {/* Category and Sort Filters */}
          <div className="flex space-x-3">
            <div className="relative flex-1">
              <button
                id="categoryDropdownButton"
                onClick={() => {
                  const dropdown = document.getElementById("categoryDropdown");
                  if (dropdown) {
                    dropdown.classList.toggle("hidden");
                  }
                }}
                className="w-full bg-[#2a3844] text-white px-4 py-2.5 rounded-md cursor-pointer flex justify-between items-center text-sm"
              >
                <span className="capitalize">
                  {categoryFilter === "all"
                    ? "All Categories"
                    : categoryFilter === "achievement"
                      ? "Achievements"
                      : categoryFilter === "social"
                        ? "Social"
                        : "System"}
                </span>
                <i className="fas fa-chevron-down text-white/50 text-xs"></i>
              </button>
              <div
                id="categoryDropdown"
                className="hidden absolute top-full left-0 right-0 mt-1 bg-[#2a3844] rounded-md overflow-hidden shadow-lg z-10"
              >
                {[
                  { value: "all", label: "All Categories" },
                  { value: "achievement", label: "Achievements" },
                  { value: "social", label: "Social" },
                  { value: "system", label: "System" },
                ].map((option) => (
                  <div
                    key={option.value}
                    onClick={() => {
                      setCategoryFilter(option.value);
                      const dropdown =
                        document.getElementById("categoryDropdown");
                      if (dropdown) {
                        dropdown.classList.add("hidden");
                      }
                    }}
                    className={`px-4 py-2.5 cursor-pointer hover:bg-[#1a2634] transition-colors text-sm ${
                      categoryFilter === option.value ? "bg-[#1a2634]" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-white">{option.label}</span>
                      {categoryFilter === option.value && (
                        <i className="fas fa-check text-[#00ffcc] text-xs"></i>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative flex-1">
              <button
                id="sortDropdownButton"
                onClick={() => {
                  const dropdown = document.getElementById("sortDropdown");
                  if (dropdown) {
                    dropdown.classList.toggle("hidden");
                    const icon = document.getElementById("sortDropdownIcon");
                    if (icon) {
                      icon.classList.toggle("rotate-180");
                    }
                  }
                }}
                className="w-full bg-[#2a3844] text-white px-4 py-2.5 rounded-md cursor-pointer flex justify-between items-center hover:bg-[#2a3844]/80 transition-colors text-sm"
              >
                <span>
                  {sortOrder === "latest" ? "Latest First" : "Oldest First"}
                </span>
                <i
                  id="sortDropdownIcon"
                  className="fas fa-chevron-down text-white/50 transition-transform duration-200 text-xs"
                ></i>
              </button>
              <div
                id="sortDropdown"
                className="hidden absolute top-full left-0 right-0 mt-1 bg-[#2a3844] rounded-md overflow-hidden shadow-lg z-10 transform transition-transform duration-200"
              >
                {[
                  { value: "latest", label: "Latest First" },
                  { value: "oldest", label: "Oldest First" },
                ].map((option) => (
                  <div
                    key={option.value}
                    onClick={() => {
                      setSortOrder(option.value);
                      const dropdown = document.getElementById("sortDropdown");
                      const icon = document.getElementById("sortDropdownIcon");
                      if (dropdown) {
                        dropdown.classList.add("hidden");
                      }
                      if (icon) {
                        icon.classList.remove("rotate-180");
                      }
                    }}
                    className={`px-4 py-2.5 cursor-pointer hover:bg-[#1a2634] transition-colors text-sm ${
                      sortOrder === option.value ? "bg-[#1a2634]" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-white">{option.label}</span>
                      {sortOrder === option.value && (
                        <i className="fas fa-check text-[#00ffcc] text-xs"></i>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        {/* Notifications List */}
        <div className="space-y-5">
          {Object.keys(groupedNotifications).length > 0 ? (
            Object.entries(groupedNotifications).map(
              ([dateGroup, notifications]) => (
                <div key={dateGroup}>
                  <h3 className="text-white/60 text-sm font-medium mb-3">
                    {dateGroup}
                  </h3>
                  <div className="space-y-3">
                    {notifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={`relative p-4 rounded-md ${notification.read ? "bg-[#2a3844]" : "bg-[#2a3844]/80 border-l-2 border-[#00ffcc]"}`}
                      >
                        <div className="flex gap-3">
                          <div
                            className={`w-9 h-9 rounded-full ${notification.iconBg} flex items-center justify-center flex-shrink-0`}
                          >
                            <i
                              className={`fas ${notification.icon} ${notification.iconColor} text-sm`}
                            ></i>
                          </div>
                          <div className="flex-1">
                            <p
                              className={`text-sm ${notification.read ? "text-white/80" : "text-white font-medium"}`}
                            >
                              {notification.content}
                            </p>
                            <div className="flex items-center mt-1.5">
                              <span className="text-white/50 text-sm">
                                {formatTime(new Date(notification.timestamp))}
                              </span>
                              {!notification.read && (
                                <span className="ml-2 w-2 h-2 bg-[#00ffcc] rounded-full"></span>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col space-y-2">
                            <button
                              onClick={() => markAsRead(notification.id)}
                              className="text-white/50 hover:text-[#00ffcc] cursor-pointer !rounded-button"
                            >
                              <i className="fas fa-check-circle text-sm"></i>
                            </button>
                            <button
                              onClick={() =>
                                deleteNotification(notification.id)
                              }
                              className="text-white/50 hover:text-red-500 cursor-pointer !rounded-button"
                            >
                              <i className="fas fa-trash-alt text-sm"></i>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ),
            )
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 rounded-full bg-[#2a3844] flex items-center justify-center mb-4">
                <i className="fas fa-bell-slash text-white/40 text-xl"></i>
              </div>
              <h3 className="text-white font-medium mb-1.5 text-lg">No notifications</h3>
              <p className="text-white/60 text-sm max-w-xs">
                {activeFilter === "unread"
                  ? "You've read all your notifications. Great job staying up to date!"
                  : categoryFilter !== "all"
                    ? `You don't have any ${categoryFilter} notifications at the moment.`
                    : "You don't have any notifications at the moment."}
              </p>
            </div>
          )}
        </div>
      </div>
       <AlertDialog open={showSystemDisableConfirm} onOpenChange={setShowSystemDisableConfirm}>
        <AlertDialogContent className="bg-[#1a2634] border-[#2a3844] text-white rounded-md">
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription className="text-white/70">
              Disabling system notifications will prevent you from receiving important app updates and announcements. Your daily affirmations and other custom notifications will not be affected.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => setShowSystemDisableConfirm(false)}
              className="bg-[#2a3844] text-white hover:bg-[#2a3844]/80 border-none"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDisableSystemNotifications}
              className="bg-[#00ffcc] text-[#1a2634] hover:bg-[#00ffcc]/80"
            >
              Disable Anyway
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {/* Action Bar */}
      <div className="fixed bottom-0 w-full bg-[#1a2634]/80 backdrop-blur-sm border-t border-[#2a3844] px-4 py-3 flex justify-between items-center">
        <button
          id="markAllAsReadButton"
          onClick={markAllAsRead}
          className="bg-[#2a3844] text-white py-2.5 px-4 rounded-md font-medium hover:bg-[#2a3844]/80 text-sm !rounded-button"
        >
          Mark all as read
        </button>
      </div>

      {/* Toast Notification */}
      {showToast && (
        <div className="fixed bottom-20 left-0 right-0 mx-auto w-4/5 bg-[#2a3844] text-white py-2.5 px-4 rounded-md shadow-lg flex items-center justify-between z-50 animate-fade-in-up text-sm">
          <div className="flex items-center">
            <i className="fas fa-check-circle text-[#00ffcc] mr-2.5 text-lg"></i>
            <span>{toastMessage}</span>
          </div>
          <button
            onClick={() => setShowToast(false)}
            className="text-white/60 hover:text-white"
          >
            <i className="fas fa-times text-lg"></i>
          </button>
        </div>
      )}
    </div>
  );
};

export default App;

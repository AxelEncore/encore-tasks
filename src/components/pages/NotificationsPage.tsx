"use client";

import React, { useState, useMemo } from "react";
import { useApp } from "@/contexts/AppContext";
import { TelegramService } from "@/services/telegram";
import { formatDateTime } from "@/lib/utils";
import {
  Bell,
  MessageCircle,
  Settings,
  Check,
  X,
  Send,
  TestTube,
  AlertCircle,
  CheckCircle2,
  Info } from
"lucide-react";

interface Notification {
  id: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  read: boolean;
  createdAt: Date;
  projectId?: string;
  userId?: string; // User this notification is for
  taskId?: string;
}

export function NotificationsPage() {
  const { state } = useApp();
  const [activeTab, setActiveTab] = useState<"notifications" | "settings">(
    "notifications"
  );
  const [testChatId, setTestChatId] = useState("");
  const [testTopicId, setTestTopicId] = useState("");
  const [testStatus, setTestStatus] = useState<
    "idle" | "testing" | "success" | "error">(
    "idle");

  // Generate notifications based on user's tasks and projects
  const notifications = useMemo(() => {
    const userNotifications: Notification[] = [];
    const currentUserId = state.currentUser?.id;

    if (!currentUserId) return [];

    // Check for overdue tasks assigned to current user
    const overdueTasks = state.tasks.filter(
      (task) =>
      task.assignee?.id === currentUserId &&
      task.deadline &&
      new Date(task.deadline) < new Date() &&
      task.status !== "done"
    );

    overdueTasks.forEach((task) => {
      userNotifications.push({
        id: `overdue-${task.id}`,
        title: "Задача просрочена",
        message: `Задача "${task.title}" просрочена`,
        type: "error",
        read: false,
        createdAt: new Date(task.deadline!),
        projectId: task.projectId,
        userId: currentUserId,
        taskId: task.id
      });
    });

    // Check for tasks due soon (within 2 days)
    const dueSoonTasks = state.tasks.filter((task) => {
      if (
      !task.deadline ||
      !task.assignee ||
      task.assignee.id !== currentUserId)

      return false;
      const deadline = new Date(task.deadline);
      const now = new Date();
      const twoDaysFromNow = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
      return (
        deadline > now && deadline <= twoDaysFromNow && task.status !== "done");

    });

    dueSoonTasks.forEach((task) => {
      const daysLeft = Math.ceil(
        (new Date(task.deadline!).getTime() - new Date().getTime()) / (
        1000 * 60 * 60 * 24)
      );
      userNotifications.push({
        id: `due-soon-${task.id}`,
        title: "Приближается дедлайн",
        message: `До дедлайна задачи "${task.title}" осталось ${daysLeft} дн.`,
        type: "warning",
        read: false,
        createdAt: new Date(),
        projectId: task.projectId,
        userId: currentUserId,
        taskId: task.id
      });
    });

    // Check for recently assigned tasks
    const recentlyAssignedTasks = state.tasks.filter((task) => {
      if (!task.assignee || task.assignee.id !== currentUserId) return false;
      const assignedTime = new Date(task.updatedAt);
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      return assignedTime > oneDayAgo;
    });

    recentlyAssignedTasks.forEach((task) => {
      userNotifications.push({
        id: `assigned-${task.id}`,
        title: "Новая задача назначена",
        message: `Вам назначена задача "${task.title}"`,
        type: "info",
        read: false,
        createdAt: new Date(task.updatedAt),
        projectId: task.projectId,
        userId: currentUserId,
        taskId: task.id
      });
    });

    // Check for completed tasks where user was assignee
    const recentlyCompletedTasks = state.tasks.filter((task) => {
      if (
      !task.assignee ||
      task.assignee.id !== currentUserId ||
      task.status !== "done")

      return false;
      const completedTime = new Date(task.updatedAt);
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      return completedTime > oneDayAgo;
    });

    recentlyCompletedTasks.forEach((task) => {
      userNotifications.push({
        id: `completed-${task.id}`,
        title: "Задача выполнена",
        message: `Задача "${task.title}" была завершена`,
        type: "success",
        read: false,
        createdAt: new Date(task.updatedAt),
        projectId: task.projectId,
        userId: currentUserId,
        taskId: task.id
      });
    });

    // Sort by creation date (newest first)
    return userNotifications.sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }, [state.tasks, state.currentUser?.id]);

  const handleTestTelegram = async () => {
    if (!testChatId.trim()) return;

    setTestStatus("testing");

    try {
      const success = await TelegramService.testConnection(
        testChatId,
        testTopicId || undefined
      );

      setTestStatus(success ? "success" : "error");
      setTimeout(() => setTestStatus("idle"), 3000);
    } catch (error) {
      setTestStatus("error");
      setTimeout(() => setTestStatus("idle"), 3000);
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    if (notification.taskId) {
      // Navigate to the task
      const task = state.tasks.find((t) => t.id === notification.taskId);
      if (task) {
        const project = state.projects.find((p) => p.id === task.projectId);
        const board = state.boards.find((b) => b.id === task.boardId);

        if (project && board) {
          // This would trigger navigation to boards - implement as needed
          console.log("Navigate to task:", task.id);
        }
      }
    }
  };

  const getNotificationIcon = (type: Notification["type"]) => {
    switch (type) {
      case "success":
        return (
          <CheckCircle2 className="w-5 h-5 text-green-400" data-oid="rztwrbl" />);

      case "warning":
        return (
          <AlertCircle className="w-5 h-5 text-yellow-400" data-oid="it7gv92" />);

      case "error":
        return <X className="w-5 h-5 text-red-400" data-oid="bbbfbhg" />;
      default:
        return <Info className="w-5 h-5 text-blue-400" data-oid="k:o-3e-" />;
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="p-6 space-y-6" data-oid="zxkmrf3">
      {/* Header */}
      <div className="flex items-center justify-between" data-oid="flxaiyu">
        <h1
          className="text-2xl font-bold text-white flex items-center gap-2"
          data-oid="o93qcx.">

          <Bell className="w-6 h-6" data-oid="lj2i92z" />
          Уведомления
          {unreadCount > 0 &&
          <span
            className="px-2 py-1 bg-red-500 text-white text-xs rounded-full"
            data-oid="e6q6-4.">

              {unreadCount}
            </span>
          }
        </h1>
      </div>

      {/* Tabs */}
      <div className="flex bg-white/5 rounded-lg p-1" data-oid="sik9ug9">
        <button
          onClick={() => setActiveTab("notifications")}
          className={`flex-1 px-4 py-2 rounded text-sm transition-colors ${
          activeTab === "notifications" ?
          "bg-primary-500 text-white" :
          "text-gray-400 hover:text-white"}`
          }
          data-oid="rwg73k:">

          Уведомления
        </button>
        <button
          onClick={() => setActiveTab("settings")}
          className={`flex-1 px-4 py-2 rounded text-sm transition-colors ${
          activeTab === "settings" ?
          "bg-primary-500 text-white" :
          "text-gray-400 hover:text-white"}`
          }
          data-oid="oi7ss0v">

          Настройки
        </button>
      </div>

      {activeTab === "notifications" ? (
      /* Notifications List */
      <div className="space-y-4" data-oid="g6om2s5">
          {notifications.length > 0 ?
        notifications.map((notification) =>
        <div
          key={notification.id}
          className={`p-4 rounded-xl border transition-colors cursor-pointer hover:bg-white/10 ${
          notification.read ?
          "bg-white/5 border-white/10" :
          "bg-primary-500/10 border-primary-500/20"}`
          }
          onClick={() => handleNotificationClick(notification)}
          data-oid="xvvwcp9">

                <div className="flex items-start gap-4" data-oid="_1i.e4x">
                  <div className="flex-shrink-0 mt-1" data-oid="6-loqze">
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="flex-1 min-w-0" data-oid="r0p_xzc">
                    <div
                className="flex items-start justify-between gap-4"
                data-oid="p272a_z">

                      <div data-oid="ujaukg5">
                        <h3
                    className={`font-medium ${
                    notification.read ? "text-gray-300" : "text-white"}`
                    }
                    data-oid="l-.pavp">

                          {notification.title}
                        </h3>
                        <p
                    className={`text-sm mt-1 ${
                    notification.read ?
                    "text-gray-400" :
                    "text-gray-300"}`
                    }
                    data-oid="m14gp33">

                          {notification.message}
                        </p>
                        <p
                    className="text-xs text-gray-500 mt-2"
                    data-oid="k::06wk">

                          {formatDateTime(notification.createdAt)}
                        </p>
                      </div>
                      {!notification.read &&
                <button
                  className="p-1 hover:bg-white/10 rounded transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    // Mark as read - implement as needed
                  }}
                  data-oid="93w5tu9">

                          <Check
                    className="w-4 h-4 text-gray-400"
                    data-oid="ok4hz8t" />

                        </button>
                }
                    </div>
                  </div>
                </div>
              </div>
        ) :

        <div className="text-center py-12" data-oid="n_j465l">
              <Bell
            className="w-12 h-12 text-gray-400 mx-auto mb-4"
            data-oid="wa6_i.x" />

              <p className="text-gray-400" data-oid="9lrmohd">
                Уведомлений пока нет
              </p>
            </div>
        }
        </div>) : (

      /* Settings */
      <div className="space-y-6" data-oid="kd2b.cd">
          {/* Telegram Integration */}
          <div
          className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6"
          data-oid="8p4eo4:">

            <h2
            className="text-lg font-semibold text-white mb-4 flex items-center gap-2"
            data-oid="a1eu-:e">

              <MessageCircle className="w-5 h-5" data-oid="xvf2-d5" />
              Интеграция с Telegram
            </h2>

            <div className="space-y-4" data-oid="s9w802h">
              <div
              className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg"
              data-oid="j2cdawm">

                <div className="flex items-start gap-3" data-oid="0m1js2.">
                  <Info
                  className="w-5 h-5 text-blue-400 mt-0.5"
                  data-oid="32pyb-f" />

                  <div className="text-sm text-blue-300" data-oid="5nwalso">
                    <p className="font-medium mb-1" data-oid="pk_o2n6">
                      Как настроить уведомления:
                    </p>
                    <ol
                    className="list-decimal list-inside space-y-1 text-blue-200"
                    data-oid="v:9tk3k">

                      <li data-oid="t0xecsx">
                        Создайте группу в Telegram или используйте существующую
                      </li>
                      <li data-oid="gms:8n5">
                        Добавьте бота @TaskFlowBot в группу
                      </li>
                      <li data-oid="o0q4-ew">
                        Получите ID чата (можно через @userinfobot)
                      </li>
                      <li data-oid="r9cf6bm">
                        Введите ID чата в настройках проекта
                      </li>
                    </ol>
                  </div>
                </div>
              </div>

              {/* Test Connection */}
              <div className="space-y-4" data-oid="9b..:ug">
                <h3 className="text-white font-medium" data-oid="h_3pkgv">
                  Тестирование подключения
                </h3>

                <div
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
                data-oid="imufzct">

                  <div data-oid="x4_.6tk">
                    <label
                    className="block text-sm text-gray-400 mb-2"
                    data-oid="s_727uv">

                      ID чата/группы *
                    </label>
                    <input
                    type="text"
                    value={testChatId}
                    onChange={(e) => setTestChatId(e.target.value)}
                    placeholder="-1001234567890"
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary-500"
                    data-oid="jm9njn7" />

                  </div>

                  <div data-oid="1t16g_e">
                    <label
                    className="block text-sm text-gray-400 mb-2"
                    data-oid="uiy:wdd">

                      ID топика (необязательно)
                    </label>
                    <input
                    type="text"
                    value={testTopicId}
                    onChange={(e) => setTestTopicId(e.target.value)}
                    placeholder="123"
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary-500"
                    data-oid="npqeidy" />

                  </div>
                </div>

                <button
                onClick={handleTestTelegram}
                disabled={!testChatId.trim() || testStatus === "testing"}
                className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                data-oid="j:zr9tx">

                  {testStatus === "testing" ?
                <>
                      <div
                    className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"
                    data-oid="9.cdno:" />

                      Отправка...
                    </> :

                <>
                      <TestTube className="w-4 h-4" data-oid="wf5ryct" />
                      Отправить тестовое сообщение
                    </>
                }
                </button>

                {testStatus === "success" &&
              <div
                className="flex items-center gap-2 p-3 bg-green-500/10 border border-green-500/20 rounded-lg"
                data-oid="w8q.kts">

                    <CheckCircle2
                  className="w-5 h-5 text-green-400"
                  data-oid="683.f9v" />

                    <span className="text-green-300" data-oid="auqdszy">
                      Сообщение успешно отправлено!
                    </span>
                  </div>
              }

                {testStatus === "error" &&
              <div
                className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg"
                data-oid="2_e:9gq">

                    <X className="w-5 h-5 text-red-400" data-oid="ym0v6sp" />
                    <span className="text-red-300" data-oid="qpl8._w">
                      Ошибка отправки. Проверьте настройки.
                    </span>
                  </div>
              }
              </div>
            </div>
          </div>

          {/* Project Settings */}
          <div
          className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6"
          data-oid="jra._4u">

            <h2
            className="text-lg font-semibold text-white mb-4 flex items-center gap-2"
            data-oid="6.ux22a">

              <Settings className="w-5 h-5" data-oid="4d1w.e5" />
              Настройки проектов
            </h2>

            <div className="space-y-4" data-oid="syhnadn">
              {state.projects.map((project) =>
            <div
              key={project.id}
              className="p-4 bg-white/5 rounded-lg"
              data-oid="qk:n_2i">

                  <div
                className="flex items-center gap-3 mb-3"
                data-oid="p99fvo9">

                    <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: project.color }}
                  data-oid="n1almqx" />

                    <h3 className="text-white font-medium" data-oid="tif:fca">
                      {project.name}
                    </h3>
                  </div>

                  <div
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
                data-oid="cel892n">

                    <div data-oid="pdrzr45">
                      <label
                    className="block text-sm text-gray-400 mb-1"
                    data-oid="n_txcr7">

                        ID чата Telegram
                      </label>
                      <input
                    type="text"
                    value={project.telegramChatId || ""}
                    readOnly
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white text-sm"
                    placeholder="Не настроено"
                    data-oid="nqrspga" />

                    </div>

                    <div data-oid="6kt1029">
                      <label
                    className="block text-sm text-gray-400 mb-1"
                    data-oid="xsp:my1">

                        ID топика
                      </label>
                      <input
                    type="text"
                    value={project.telegramTopicId || ""}
                    readOnly
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white text-sm"
                    placeholder="Не настроено"
                    data-oid="-38mqui" />

                    </div>
                  </div>

                  <div
                className="flex items-center justify-between mt-4"
                data-oid="z7fawmd">

                    <div className="flex items-center gap-2" data-oid="q81s4_3">
                      <div
                    className={`w-2 h-2 rounded-full ${
                    project.telegramChatId ?
                    "bg-green-500" :
                    "bg-gray-500"}`
                    }
                    data-oid="in1m9z7" />

                      <span
                    className="text-sm text-gray-400"
                    data-oid="tcjmg_b">

                        {project.telegramChatId ? "Настроено" : "Не настроено"}
                      </span>
                    </div>

                    <button
                  className="px-3 py-1 bg-primary-500/20 text-primary-300 rounded hover:bg-primary-500/30 transition-colors text-sm"
                  data-oid="9121kc6">

                      Настроить
                    </button>
                  </div>
                </div>
            )}
            </div>
          </div>
        </div>)
      }
    </div>);

}
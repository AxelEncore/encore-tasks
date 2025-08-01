import { Task, Project } from "@/types";

const TELEGRAM_BOT_TOKEN = "7854204812:AAHZd5Qw78WXRuTTcF2UufXYIGZ3sbbjEus";
const TELEGRAM_API_URL = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}`;

interface TelegramMessage {
  chat_id: string;
  text: string;
  parse_mode?: "HTML" | "Markdown";
  message_thread_id?: string;
}

export class TelegramService {
  static async sendMessage(message: TelegramMessage): Promise<boolean> {
    try {
      const response = await fetch(`${TELEGRAM_API_URL}/sendMessage`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(message)
      });

      const result = await response.json();
      return result.ok;
    } catch (error) {
      console.error("Failed to send Telegram message:", error);
      return false;
    }
  }

  static async sendTaskNotification(
  task: Task,
  project: Project,
  action: "created" | "updated" | "moved" | "completed" | "assigned",
  details?: string)
  : Promise<boolean> {
    if (!project.telegramChatId) {
      console.warn("No Telegram chat ID configured for project:", project.name);
      return false;
    }

    const actionEmojis = {
      created: "🆕",
      updated: "✏️",
      moved: "🔄",
      completed: "✅",
      assigned: "👤"
    };

    const priorityEmojis = {
      low: "🟢",
      medium: "🟡",
      high: "🟠",
      urgent: "🔴"
    };

    const statusEmojis = {
      todo: "📋",
      "in-progress": "⚡",
      review: "👀",
      done: "✅"
    };

    let messageText = `${actionEmojis[action]} <b>Задача ${
    action === "created" ?
    "создана" :
    action === "updated" ?
    "обновлена" :
    action === "moved" ?
    "перемещена" :
    action === "completed" ?
    "завершена" :
    "назначена"}</b>\n\n`;


    messageText += `📝 <b>${task.title}</b>\n`;

    if (task.description) {
      messageText += `📄 ${task.description.substring(0, 100)}${task.description.length > 100 ? "..." : ""}\n`;
    }

    messageText += `${priorityEmojis[task.priority]} Приоритет: ${
    task.priority === "low" ?
    "Низкий" :
    task.priority === "medium" ?
    "Средний" :
    task.priority === "high" ?
    "Высокий" :
    "Срочный"}\n`;


    messageText += `${statusEmojis[task.status]} Статус: ${
    task.status === "todo" ?
    "К выполнению" :
    task.status === "in-progress" ?
    "В работе" :
    task.status === "review" ?
    "На проверке" :
    "Выполнено"}\n`;


    if (task.assignee) {
      messageText += `👤 Исполнитель: ${task.assignee.name}\n`;
    }

    if (task.deadline) {
      const deadline = new Date(task.deadline);
      messageText += `⏰ Дедлайн: ${deadline.toLocaleDateString("ru-RU")}\n`;
    }

    messageText += `🏷️ Проект: ${project.name}\n`;

    if (details) {
      messageText += `\n💬 ${details}`;
    }

    const message: TelegramMessage = {
      chat_id: project.telegramChatId,
      text: messageText,
      parse_mode: "HTML"
    };

    if (project.telegramTopicId) {
      message.message_thread_id = project.telegramTopicId;
    }

    return await this.sendMessage(message);
  }

  static async sendProjectNotification(
  project: Project,
  message: string,
  type: "info" | "warning" | "error" = "info")
  : Promise<boolean> {
    if (!project.telegramChatId) {
      return false;
    }

    const typeEmojis = {
      info: "ℹ️",
      warning: "⚠️",
      error: "❌"
    };

    const messageText = `${typeEmojis[type]} <b>Проект: ${project.name}</b>\n\n${message}`;

    const telegramMessage: TelegramMessage = {
      chat_id: project.telegramChatId,
      text: messageText,
      parse_mode: "HTML"
    };

    if (project.telegramTopicId) {
      telegramMessage.message_thread_id = project.telegramTopicId;
    }

    return await this.sendMessage(telegramMessage);
  }

  static async sendDailyReport(
  project: Project,
  tasks: Task[])
  : Promise<boolean> {
    if (!project.telegramChatId) {
      return false;
    }

    const today = new Date();
    const todayTasks = tasks.filter((task) => {
      const taskDate = new Date(task.createdAt);
      return taskDate.toDateString() === today.toDateString();
    });

    const completedTasks = tasks.filter((task) => task.status === "done");
    const inProgressTasks = tasks.filter(
      (task) => task.status === "in-progress"
    );
    const overdueTasks = tasks.filter((task) => {
      if (!task.deadline) return false;
      return new Date(task.deadline) < today && task.status !== "done";
    });

    let messageText = `📊 <b>Ежедневный отчет - ${today.toLocaleDateString("ru-RU")}</b>\n`;
    messageText += `🏷️ Проект: ${project.name}\n\n`;

    messageText += `📈 <b>Статистика:</b>\n`;
    messageText += `• Всего задач: ${tasks.length}\n`;
    messageText += `• Создано сегодня: ${todayTasks.length}\n`;
    messageText += `• Выполнено: ${completedTasks.length}\n`;
    messageText += `• В работе: ${inProgressTasks.length}\n`;
    messageText += `• Просрочено: ${overdueTasks.length}\n\n`;

    if (overdueTasks.length > 0) {
      messageText += `⚠️ <b>Просроченные задачи:</b>\n`;
      overdueTasks.slice(0, 5).forEach((task) => {
        messageText += `• ${task.title} (${task.assignee?.name || "Не назначено"})\n`;
      });
      if (overdueTasks.length > 5) {
        messageText += `• ... и еще ${overdueTasks.length - 5} задач\n`;
      }
    }

    const message: TelegramMessage = {
      chat_id: project.telegramChatId,
      text: messageText,
      parse_mode: "HTML"
    };

    if (project.telegramTopicId) {
      message.message_thread_id = project.telegramTopicId;
    }

    return await this.sendMessage(message);
  }

  static async testConnection(
  chatId: string,
  topicId?: string)
  : Promise<boolean> {
    const message: TelegramMessage = {
      chat_id: chatId,
      text: "🤖 Тестовое сообщение от TaskFlow\n\nИнтеграция с Telegram настроена успешно!",
      parse_mode: "HTML"
    };

    if (topicId) {
      message.message_thread_id = topicId;
    }

    return await this.sendMessage(message);
  }
}
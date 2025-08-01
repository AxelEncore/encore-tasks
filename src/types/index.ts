export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: UserRole;
  createdAt: Date;
}

export interface UserRole {
  id: string;
  name: string;
  permissions: Permission[];
}

export interface Permission {
  id: string;
  name: string;
  description: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  color: string;
  members: User[];
  createdBy: string;
  createdAt: Date;
  telegramChatId?: string;
  telegramTopicId?: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee?: User;
  reporter: User;
  projectId: string;
  boardId: string;
  parentTaskId?: string;
  subtasks: Task[];
  deadline?: Date;
  attachments: Attachment[];
  comments: Comment[];
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  position: number;
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  type: "image" | "document" | "other";
  size: number;
  uploadedBy: string;
  uploadedAt: Date;
}

export interface Comment {
  id: string;
  content: string;
  author: User;
  createdAt: Date;
  updatedAt?: Date;
}

export interface Board {
  id: string;
  name: string;
  projectId: string;
  columns: Column[];
  createdAt: Date;
}

export interface Column {
  id: string;
  title: string;
  tasks: Task[];
  position: number;
  color?: string;
}

export type TaskStatus = "todo" | "in-progress" | "review" | "done";
export type TaskPriority = "low" | "medium" | "high" | "urgent";

export interface NotificationSettings {
  projectId: string;
  telegramBotToken: string;
  telegramChatId: string;
  telegramTopicId?: string;
  enabled: boolean;
}

export interface DragEndEvent {
  active: {
    id: string;
    data: {
      current?: {
        type: string;
        task?: Task;
        columnId?: string;
      };
    };
  };
  over: {
    id: string;
    data: {
      current?: {
        type: string;
        columnId?: string;
      };
    };
  } | null;
}
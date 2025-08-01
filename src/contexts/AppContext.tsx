"use client";

import React, { createContext, useContext, useReducer, ReactNode } from "react";
import { Task, Project, User, Board, Column, TaskStatus } from "@/types";
import { generateId } from "@/lib/utils";
import { TelegramService } from "@/services/telegram";

interface AppState {
  currentUser: User | null;
  isAuthenticated: boolean;
  projects: Project[];
  boards: Board[];
  tasks: Task[];
  users: User[];
  selectedProject: Project | null;
  selectedBoard: Board | null;
  filters: {
    assignee: string;
    priority: string;
    status: string;
    deadline: string;
  };
  sortBy: "priority" | "deadline" | "created" | "updated";
  sortOrder: "asc" | "desc";
}

type AppAction =
{type: "SET_CURRENT_USER";payload: User;} |
{type: "LOGIN";payload: User;} |
{type: "LOGOUT";} |
{type: "ADD_PROJECT";payload: Project;} |
{type: "UPDATE_PROJECT";payload: Project;} |
{type: "DELETE_PROJECT";payload: string;} |
{type: "SELECT_PROJECT";payload: Project | null;} |
{type: "ADD_BOARD";payload: Board;} |
{type: "UPDATE_BOARD";payload: Board;} |
{type: "DELETE_BOARD";payload: string;} |
{type: "SELECT_BOARD";payload: Board | null;} |
{type: "ADD_TASK";payload: Task;} |
{type: "UPDATE_TASK";payload: Task;} |
{type: "DELETE_TASK";payload: string;} |
{
  type: "MOVE_TASK";
  payload: {taskId: string;newStatus: TaskStatus;newPosition: number;};
} |
{type: "ADD_COLUMN";payload: {boardId: string;column: Column;};} |
{type: "UPDATE_COLUMN";payload: {boardId: string;column: Column;};} |
{type: "DELETE_COLUMN";payload: {boardId: string;columnId: string;};} |
{type: "SET_FILTERS";payload: Partial<AppState["filters"]>;} |
{
  type: "SET_SORT";
  payload: {sortBy: AppState["sortBy"];sortOrder: AppState["sortOrder"];};
};

const initialState: AppState = {
  currentUser: null,
  isAuthenticated: false,
  projects: [],
  boards: [],
  tasks: [],
  users: [],
  selectedProject: null,
  selectedBoard: null,
  filters: {
    assignee: "",
    priority: "",
    status: "",
    deadline: ""
  },
  sortBy: "created",
  sortOrder: "desc"
};

// Mock data for development
const mockUser: User = {
  id: "1",
  name: "Администратор",
  email: "admin@example.com",
  role: {
    id: "1",
    name: "Администратор",
    permissions: [
    { id: "1", name: "create_tasks", description: "Создание задач" },
    { id: "2", name: "manage_projects", description: "Управление проектами" },
    {
      id: "3",
      name: "manage_users",
      description: "Управление пользователями"
    }]

  },
  createdAt: new Date()
};

const mockUsers: User[] = [
mockUser,
{
  id: "2",
  name: "Иван Петров",
  email: "ivan@example.com",
  role: {
    id: "2",
    name: "Разработчик",
    permissions: [
    { id: "1", name: "create_tasks", description: "Создание задач" }]

  },
  createdAt: new Date()
},
{
  id: "3",
  name: "Мария Сидорова",
  email: "maria@example.com",
  role: {
    id: "3",
    name: "Дизайнер",
    permissions: [
    { id: "1", name: "create_tasks", description: "Создание задач" }]

  },
  createdAt: new Date()
}];


const mockProject: Project = {
  id: "1",
  name: "Основной проект",
  description: "Проект для управления задачами команды",
  color: "#0ea5e9",
  members: mockUsers,
  createdBy: "1",
  createdAt: new Date(),
  telegramChatId: "-1001234567890"
};

const mockBoard: Board = {
  id: "1",
  name: "Канбан доска",
  projectId: "1",
  columns: [
  {
    id: "1",
    title: "К выполнению",
    tasks: [],
    position: 0,
    color: "#6b7280"
  },
  {
    id: "2",
    title: "В работе",
    tasks: [],
    position: 1,
    color: "#f59e0b"
  },
  {
    id: "3",
    title: "На проверке",
    tasks: [],
    position: 2,
    color: "#8b5cf6"
  },
  {
    id: "4",
    title: "Выполнено",
    tasks: [],
    position: 3,
    color: "#10b981"
  }],


  createdAt: new Date()
};

const mockTasks: Task[] = [
{
  id: "1",
  title: "Создать дизайн главной страницы",
  description:
  "Разработать макет главной страницы с учетом современных трендов UX/UI",
  status: "todo",
  priority: "high",
  assignee: mockUsers[2], // Maria
  reporter: mockUser,
  projectId: "1",
  boardId: "1", // Add boardId
  subtasks: [],
  deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  attachments: [],
  comments: [],
  tags: ["дизайн", "ui/ux"],
  createdAt: new Date(),
  updatedAt: new Date(),
  position: 0
},
{
  id: "2",
  title: "Настроить CI/CD pipeline",
  description: "Автоматизировать процесс деплоя приложения",
  status: "in-progress",
  priority: "medium",
  assignee: mockUsers[1], // Ivan
  reporter: mockUser,
  projectId: "1",
  boardId: "1", // Add boardId
  subtasks: [],
  deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
  attachments: [],
  comments: [],
  tags: ["devops", "автоматизация"],
  createdAt: new Date(),
  updatedAt: new Date(),
  position: 0
}];


// Initialize with empty state - no mock data by default
const initialStateEmpty: AppState = {
  ...initialState
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "LOGIN":
      return {
        ...state,
        currentUser: action.payload,
        isAuthenticated: true,
        // Load mock data on login for demo purposes
        projects: [mockProject],
        boards: [mockBoard],
        tasks: mockTasks,
        users: mockUsers,
        selectedProject: mockProject,
        selectedBoard: mockBoard
      };

    case "LOGOUT":
      return {
        ...initialState
      };

    case "SET_CURRENT_USER":
      return { ...state, currentUser: action.payload };

    case "ADD_PROJECT":
      return {
        ...state,
        projects: [...state.projects, action.payload]
      };

    case "UPDATE_PROJECT":
      return {
        ...state,
        projects: state.projects.map((p) =>
        p.id === action.payload.id ? action.payload : p
        ),
        selectedProject:
        state.selectedProject?.id === action.payload.id ?
        action.payload :
        state.selectedProject
      };

    case "DELETE_PROJECT":
      return {
        ...state,
        projects: state.projects.filter((p) => p.id !== action.payload),
        boards: state.boards.filter((b) => b.projectId !== action.payload),
        tasks: state.tasks.filter((t) => t.projectId !== action.payload),
        selectedProject:
        state.selectedProject?.id === action.payload ?
        null :
        state.selectedProject,
        selectedBoard:
        state.selectedBoard?.projectId === action.payload ?
        null :
        state.selectedBoard
      };

    case "SELECT_PROJECT":
      const projectBoards = state.boards.filter(
        (b) => b.projectId === action.payload?.id
      );
      return {
        ...state,
        selectedProject: action.payload,
        selectedBoard: projectBoards.length > 0 ? projectBoards[0] : null
      };

    case "ADD_BOARD":
      return {
        ...state,
        boards: [...state.boards, action.payload],
        selectedBoard: action.payload
      };

    case "UPDATE_BOARD":
      return {
        ...state,
        boards: state.boards.map((b) =>
        b.id === action.payload.id ? action.payload : b
        ),
        selectedBoard:
        state.selectedBoard?.id === action.payload.id ?
        action.payload :
        state.selectedBoard
      };

    case "DELETE_BOARD":
      return {
        ...state,
        boards: state.boards.filter((b) => b.id !== action.payload),
        tasks: state.tasks.filter((t) => t.boardId !== action.payload),
        selectedBoard:
        state.selectedBoard?.id === action.payload ?
        null :
        state.selectedBoard
      };

    case "SELECT_BOARD":
      return {
        ...state,
        selectedBoard: action.payload
      };

    case "SET_FILTERS":
      return {
        ...state,
        filters: { ...state.filters, ...action.payload }
      };

    case "SET_SORT":
      return {
        ...state,
        sortBy: action.payload.sortBy,
        sortOrder: action.payload.sortOrder
      };

    case "ADD_TASK":
      // Send Telegram notification
      if (state.selectedProject && action.payload.assignee) {
        TelegramService.sendTaskNotification(
          action.payload,
          state.selectedProject,
          "created"
        );
      }
      return { ...state, tasks: [...state.tasks, action.payload] };

    case "UPDATE_TASK":
      // Send Telegram notification for updates
      const oldTask = state.tasks.find((t) => t.id === action.payload.id);
      if (state.selectedProject && oldTask) {
        if (oldTask.assignee?.id !== action.payload.assignee?.id) {
          TelegramService.sendTaskNotification(
            action.payload,
            state.selectedProject,
            "assigned"
          );
        } else {
          TelegramService.sendTaskNotification(
            action.payload,
            state.selectedProject,
            "updated"
          );
        }
      }
      return {
        ...state,
        tasks: state.tasks.map((t) =>
        t.id === action.payload.id ? action.payload : t
        )
      };

    case "DELETE_TASK":
      return {
        ...state,
        tasks: state.tasks.filter((t) => t.id !== action.payload)
      };

    case "MOVE_TASK":
      const movedTask = state.tasks.find((t) => t.id === action.payload.taskId);
      if (movedTask && state.selectedProject) {
        const updatedTask = {
          ...movedTask,
          status: action.payload.newStatus,
          position: action.payload.newPosition,
          updatedAt: new Date()
        };

        // Send notification for status change
        if (action.payload.newStatus === "done") {
          TelegramService.sendTaskNotification(
            updatedTask,
            state.selectedProject,
            "completed"
          );
        } else {
          TelegramService.sendTaskNotification(
            updatedTask,
            state.selectedProject,
            "moved"
          );
        }

        return {
          ...state,
          tasks: state.tasks.map((t) =>
          t.id === action.payload.taskId ? updatedTask : t
          )
        };
      }
      return state;

    case "ADD_COLUMN":
      return {
        ...state,
        boards: state.boards.map((board) =>
        board.id === action.payload.boardId ?
        {
          ...board,
          columns: [...board.columns, action.payload.column]
        } :
        board
        ),
        selectedBoard:
        state.selectedBoard?.id === action.payload.boardId ?
        {
          ...state.selectedBoard,
          columns: [
          ...state.selectedBoard.columns,
          action.payload.column]

        } :
        state.selectedBoard
      };

    case "UPDATE_COLUMN":
      return {
        ...state,
        boards: state.boards.map((board) =>
        board.id === action.payload.boardId ?
        {
          ...board,
          columns: board.columns.map((col) =>
          col.id === action.payload.column.id ?
          action.payload.column :
          col
          )
        } :
        board
        ),
        selectedBoard:
        state.selectedBoard?.id === action.payload.boardId ?
        {
          ...state.selectedBoard,
          columns: state.selectedBoard.columns.map((col) =>
          col.id === action.payload.column.id ?
          action.payload.column :
          col
          )
        } :
        state.selectedBoard
      };

    case "DELETE_COLUMN":
      return {
        ...state,
        boards: state.boards.map((board) =>
        board.id === action.payload.boardId ?
        {
          ...board,
          columns: board.columns.filter(
            (col) => col.id !== action.payload.columnId
          )
        } :
        board
        ),
        selectedBoard:
        state.selectedBoard?.id === action.payload.boardId ?
        {
          ...state.selectedBoard,
          columns: state.selectedBoard.columns.filter(
            (col) => col.id !== action.payload.columnId
          )
        } :
        state.selectedBoard
      };

    default:
      return state;
  }
}

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

export function AppProvider({ children }: {children: ReactNode;}) {
  const [state, dispatch] = useReducer(appReducer, initialStateEmpty);

  return (
    <AppContext.Provider value={{ state, dispatch }} data-oid="upoa57g">
      {children}
    </AppContext.Provider>);

}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
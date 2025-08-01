"use client";

import React, { useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverEvent,
  closestCorners } from
"@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { Task, TaskStatus } from "@/types";
import { useApp } from "@/contexts/AppContext";
import { KanbanColumn } from "./KanbanColumn";
import { TaskCard } from "./TaskCard";
import { TaskModal } from "./TaskModal";

const statusMapping: Record<string, TaskStatus> = {
  "1": "todo",
  "2": "in-progress",
  "3": "review",
  "4": "done"
};

export function KanbanBoard() {
  const { state, dispatch } = useApp();
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8
      }
    })
  );

  // Filter and sort tasks for current board only
  const getFilteredAndSortedTasks = (tasks: Task[]) => {
    let filteredTasks = tasks.filter(
      (task) =>
      task.projectId === state.selectedProject?.id &&
      task.boardId === state.selectedBoard?.id
    );

    // Apply filters
    if (state.filters.assignee) {
      filteredTasks = filteredTasks.filter(
        (task) => task.assignee?.id === state.filters.assignee
      );
    }

    if (state.filters.priority) {
      filteredTasks = filteredTasks.filter(
        (task) => task.priority === state.filters.priority
      );
    }

    if (state.filters.status) {
      filteredTasks = filteredTasks.filter(
        (task) => task.status === state.filters.status
      );
    }

    if (state.filters.deadline) {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const weekFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
      const monthFromNow = new Date(
        today.getFullYear(),
        today.getMonth() + 1,
        today.getDate()
      );

      filteredTasks = filteredTasks.filter((task) => {
        if (!task.deadline) return state.filters.deadline === "";

        const deadline = new Date(task.deadline);

        switch (state.filters.deadline) {
          case "overdue":
            return deadline < today;
          case "today":
            return deadline.toDateString() === today.toDateString();
          case "week":
            return deadline >= today && deadline <= weekFromNow;
          case "month":
            return deadline >= today && deadline <= monthFromNow;
          default:
            return true;
        }
      });
    }

    // Apply sorting
    filteredTasks.sort((a, b) => {
      let comparison = 0;

      switch (state.sortBy) {
        case "priority":
          const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
          comparison = priorityOrder[a.priority] - priorityOrder[b.priority];
          break;
        case "deadline":
          if (!a.deadline && !b.deadline) comparison = 0;else
          if (!a.deadline) comparison = 1;else
          if (!b.deadline) comparison = -1;else

          comparison =
          new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
          break;
        case "created":
          comparison =
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        case "updated":
          comparison =
          new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
          break;
        default:
          comparison = a.position - b.position;
      }

      return state.sortOrder === "asc" ? comparison : -comparison;
    });

    return filteredTasks;
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = state.tasks.find((t) => t.id === active.id);
    setActiveTask(task || null);
  };

  const handleDragOver = (event: DragOverEvent) => {

    // This helps with better drop zone detection
  };const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const activeTask = state.tasks.find((t) => t.id === active.id);
    if (!activeTask) return;

    // Handle dropping on column
    let overId = over.id as string;
    let newStatus: TaskStatus | undefined;

    // Check if dropped on a column directly
    if (statusMapping[overId]) {
      newStatus = statusMapping[overId];
    } else {
      // If dropped on a task, find the column it belongs to
      const overTask = state.tasks.find((t) => t.id === overId);
      if (overTask) {
        newStatus = overTask.status;
      } else {
        // Check if dropped on column container
        const columnElement = document.querySelector(
          `[data-column-id="${overId}"]`
        );
        if (columnElement) {
          const columnId = columnElement.getAttribute("data-column-id");
          if (columnId && statusMapping[columnId]) {
            newStatus = statusMapping[columnId];
          }
        }
      }
    }

    if (newStatus && activeTask.status !== newStatus) {
      const tasksInNewColumn = state.tasks.filter(
        (t) =>
        t.status === newStatus &&
        t.projectId === state.selectedProject?.id &&
        t.boardId === state.selectedBoard?.id
      );
      const newPosition = tasksInNewColumn.length;

      dispatch({
        type: "MOVE_TASK",
        payload: {
          taskId: activeTask.id,
          newStatus,
          newPosition
        }
      });
    }
  };

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
    setIsTaskModalOpen(true);
  };

  const handleAddTask = (columnId: string) => {
    const status = statusMapping[columnId];
    if (!status || !state.selectedBoard) return;

    // Create a new task with default values
    const newTask: Task = {
      id: Date.now().toString(),
      title: "Новая задача",
      status,
      priority: "medium",
      reporter: state.currentUser!,
      projectId: state.selectedProject!.id,
      boardId: state.selectedBoard.id,
      subtasks: [],
      attachments: [],
      comments: [],
      tags: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      position: state.tasks.filter(
        (t) =>
        t.status === status &&
        t.boardId === state.selectedBoard!.id &&
        t.projectId === state.selectedProject!.id
      ).length
    };

    dispatch({ type: "ADD_TASK", payload: newTask });
    setSelectedTask(newTask);
    setIsTaskModalOpen(true);
  };

  if (!state.selectedBoard) {
    return (
      <div
        className="flex items-center justify-center h-full text-gray-400"
        data-oid="miujqkr">

        <div className="text-center" data-oid="5y43:ig">
          <p data-oid="10:187z">Выберите доску для работы</p>
          <p className="text-sm mt-2" data-oid="dgvjqa9">
            Используйте боковое меню для выбора проекта и доски
          </p>
        </div>
      </div>);

  }

  return (
    <div className="h-full overflow-hidden" data-oid="-kpg_.1">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        data-oid="mpofvb6">

        <div
          className="flex gap-6 h-full overflow-x-auto p-6"
          data-oid="_skbiyy">

          {state.selectedBoard.columns.map((column) => {
            const columnTasks = state.tasks.filter(
              (task) =>
              task.projectId === state.selectedProject?.id &&
              task.boardId === state.selectedBoard?.id &&
              task.status === statusMapping[column.id]
            );

            const filteredAndSortedTasks =
            getFilteredAndSortedTasks(columnTasks);

            return (
              <KanbanColumn
                key={column.id}
                column={column}
                tasks={filteredAndSortedTasks}
                onAddTask={() => handleAddTask(column.id)}
                onTaskClick={handleTaskClick}
                data-oid="kd4guir" />);


          })}
        </div>

        <DragOverlay data-oid="u3n2_9u">
          {activeTask ?
          <div className="rotate-2 scale-105 opacity-90" data-oid="wl0c6uw">
              <TaskCard task={activeTask} data-oid="yp0pnz9" />
            </div> :
          null}
        </DragOverlay>
      </DndContext>

      {/* Task Modal */}
      {selectedTask &&
      <TaskModal
        task={selectedTask}
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setSelectedTask(null);
        }}
        onSave={(updatedTask) => {
          dispatch({ type: "UPDATE_TASK", payload: updatedTask });
          setIsTaskModalOpen(false);
          setSelectedTask(null);
        }}
        data-oid="cjfjdu0" />

      }
    </div>);

}
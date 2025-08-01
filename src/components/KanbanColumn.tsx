"use client";

import React from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy } from
"@dnd-kit/sortable";
import { Column, Task } from "@/types";
import { TaskCard } from "./TaskCard";
import { cn } from "@/lib/utils";
import { Plus, MoreHorizontal } from "lucide-react";

interface KanbanColumnProps {
  column: Column;
  tasks: Task[];
  onAddTask?: () => void;
  onTaskClick?: (task: Task) => void;
}

export function KanbanColumn({
  column,
  tasks,
  onAddTask,
  onTaskClick
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: {
      type: "column",
      columnId: column.id
    }
  });

  return (
    <div
      className="flex flex-col h-full min-w-[280px] max-w-[320px]"
      data-oid="baevvrb">

      {/* Column header */}
      <div
        className="flex items-center justify-between p-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-t-lg"
        data-oid="x9qxwd-">

        <div className="flex items-center gap-2" data-oid="zp7bg-6">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: column.color || "#6b7280" }}
            data-oid="zknb_rz" />


          <h3 className="font-medium text-white" data-oid="uc-rl45">
            {column.title}
          </h3>
          <span
            className="px-2 py-1 text-xs bg-white/10 text-gray-300 rounded-full"
            data-oid="ucetj-m">

            {tasks.length}
          </span>
        </div>
        <div className="flex items-center gap-1" data-oid="k:fwdbq">
          <button
            onClick={onAddTask}
            className="p-1 hover:bg-white/10 rounded transition-colors"
            title="Добавить задачу"
            data-oid="0vd2-:n">

            <Plus className="w-4 h-4 text-gray-400" data-oid="0-5f3lo" />
          </button>
          <button
            className="p-1 hover:bg-white/10 rounded transition-colors"
            data-oid="qewdylh">

            <MoreHorizontal
              className="w-4 h-4 text-gray-400"
              data-oid="d90:62i" />

          </button>
        </div>
      </div>

      {/* Tasks container */}
      <div
        ref={setNodeRef}
        data-column-id={column.id}
        className={cn(
          "flex-1 p-4 bg-white/5 backdrop-blur-sm border-x border-b border-white/10 rounded-b-lg transition-all duration-200",
          tasks.length === 0 ? "min-h-[200px]" : "min-h-[400px]",
          isOver &&
          "bg-primary-500/10 border-primary-500/30 ring-2 ring-primary-500/20"
        )}
        data-oid="0_737rg">

        <SortableContext
          items={tasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
          data-oid="md:ek_j">

          <div className="space-y-3" data-oid="ojk-ldx">
            {tasks.map((task) =>
            <TaskCard
              key={task.id}
              task={task}
              onClick={() => onTaskClick?.(task)}
              data-oid="nko.htr" />

            )}

            {/* Add task button */}
            {tasks.length === 0 &&
            <button
              onClick={onAddTask}
              className="w-full p-6 border-2 border-dashed border-white/20 rounded-lg text-gray-400 hover:border-white/40 hover:text-gray-300 hover:bg-white/5 transition-all group"
              data-oid="i7h0k2e">

                <div
                className="flex flex-col items-center gap-2"
                data-oid="74fq3xl">

                  <Plus
                  className="w-6 h-6 group-hover:scale-110 transition-transform"
                  data-oid="d00xrgp" />

                  <span className="text-sm" data-oid="ip_3ezx">
                    Добавить задачу
                  </span>
                </div>
              </button>
            }

            {/* Drop zone indicator when dragging */}
            {isOver && tasks.length > 0 &&
            <div
              className="w-full h-2 bg-primary-500/30 rounded-full animate-pulse"
              data-oid="fp.v27q" />

            }
          </div>
        </SortableContext>
      </div>
    </div>);

}
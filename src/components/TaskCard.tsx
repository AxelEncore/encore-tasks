"use client";

import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Task, TaskPriority } from "@/types";
import { cn, formatDate, getDaysUntilDeadline, getInitials } from "@/lib/utils";
import {
  Calendar,
  MessageSquare,
  Paperclip,
  User,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Trash2,
  MoreHorizontal } from
"lucide-react";
import { useApp } from "@/contexts/AppContext";

interface TaskCardProps {
  task: Task;
  onClick?: () => void;
}

const priorityColors: Record<TaskPriority, string> = {
  low: "border-l-green-500",
  medium: "border-l-yellow-500",
  high: "border-l-orange-500",
  urgent: "border-l-red-500"
};

const priorityIcons: Record<TaskPriority, React.ReactNode> = {
  low: <CheckCircle2 className="w-3 h-3 text-green-500" data-oid="hklu-g4" />,
  medium: <Clock className="w-3 h-3 text-yellow-500" data-oid="rnv5m:0" />,
  high:
  <AlertTriangle className="w-3 h-3 text-orange-500" data-oid="0r:wuf:" />,


  urgent: <AlertTriangle className="w-3 h-3 text-red-500" data-oid="ke7azx6" />
};

export function TaskCard({ task, onClick }: TaskCardProps) {
  const { dispatch } = useApp();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition
  };

  const daysUntilDeadline = task.deadline ?
  getDaysUntilDeadline(task.deadline) :
  null;
  const isOverdue = daysUntilDeadline !== null && daysUntilDeadline < 0;
  const isDueSoon =
  daysUntilDeadline !== null &&
  daysUntilDeadline <= 2 &&
  daysUntilDeadline >= 0;

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Вы уверены, что хотите удалить эту задачу?")) {
      dispatch({ type: "DELETE_TASK", payload: task.id });
    }
  };

  const handleCardClick = (e: React.MouseEvent) => {
    // Don't trigger onClick if clicking on action buttons
    if ((e.target as HTMLElement).closest(".task-actions")) {
      return;
    }
    onClick?.();
  };

  // Handle multiple assignees - for now we'll show the primary assignee
  // In a real app, you might want to support multiple assignees
  const assignees = task.assignee ? [task.assignee] : [];

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn(
        "group relative bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-4 cursor-pointer transition-all duration-200 hover:bg-white/10 hover:border-white/20 hover:shadow-lg",
        priorityColors[task.priority],
        "border-l-4",
        isDragging && "opacity-50 rotate-2 scale-105"
      )}
      onClick={handleCardClick}
      data-oid="quv.626">

      {/* Priority indicator and actions */}
      <div
        className="flex items-center justify-between mb-2"
        data-oid="y8jc81.">

        <div className="flex items-center gap-1" data-oid="4tzw5bc">
          {priorityIcons[task.priority]}
          <span className="text-xs text-gray-400 capitalize" data-oid="j6xi24q">
            {task.priority}
          </span>
        </div>

        <div
          className="task-actions flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
          data-oid="0hi1x28">

          {task.subtasks.length > 0 &&
          <div className="text-xs text-gray-400 mr-2" data-oid="kathmuh">
              {task.subtasks.filter((st) => st.status === "done").length}/
              {task.subtasks.length}
            </div>
          }
          <button
            onClick={handleDelete}
            className="p-1 hover:bg-red-500/20 rounded transition-colors"
            title="Удалить задачу"
            data-oid="ntz1zn3">

            <Trash2 className="w-3 h-3 text-red-400" data-oid="sdjd7-_" />
          </button>
          <button
            className="p-1 hover:bg-white/10 rounded transition-colors"
            title="Дополнительные действия"
            data-oid="tf:_3rk">

            <MoreHorizontal
              className="w-3 h-3 text-gray-400"
              data-oid="u-:d3bu" />

          </button>
        </div>
      </div>

      {/* Task title */}
      <h3
        className="text-sm font-medium text-white mb-2 line-clamp-2"
        data-oid="fq7kujc">

        {task.title}
      </h3>

      {/* Task description */}
      {task.description &&
      <p
        className="text-xs text-gray-400 mb-3 line-clamp-2"
        data-oid="soff5zg">

          {task.description}
        </p>
      }

      {/* Tags */}
      {task.tags.length > 0 &&
      <div className="flex flex-wrap gap-1 mb-3" data-oid="l6a3ze.">
          {task.tags.slice(0, 3).map((tag, index) =>
        <span
          key={index}
          className="px-2 py-1 text-xs bg-primary-500/20 text-primary-300 rounded-full"
          data-oid="1.37n8b">

              {tag}
            </span>
        )}
          {task.tags.length > 3 &&
        <span
          className="px-2 py-1 text-xs bg-gray-500/20 text-gray-400 rounded-full"
          data-oid="g0ql3g:">

              +{task.tags.length - 3}
            </span>
        }
        </div>
      }

      {/* Deadline */}
      {task.deadline &&
      <div
        className={cn(
          "flex items-center gap-1 mb-2 text-xs",
          isOverdue && "text-red-400",
          isDueSoon && "text-yellow-400",
          !isOverdue && !isDueSoon && "text-gray-400"
        )}
        data-oid="73h4pgz">

          <Calendar className="w-3 h-3" data-oid="-.8767z" />
          <span data-oid="d69j4.m">{formatDate(task.deadline)}</span>
          {isOverdue &&
        <span className="text-red-400" data-oid="9lat1ca">
              (просрочено)
            </span>
        }
          {isDueSoon &&
        <span className="text-yellow-400" data-oid="9liw4fa">
              ({Math.abs(daysUntilDeadline!)} дн.)
            </span>
        }
        </div>
      }

      {/* Bottom section */}
      <div className="flex items-center justify-between" data-oid="qmks2-3">
        {/* Assignees */}
        <div className="flex items-center gap-2" data-oid="yid2xpu">
          {assignees.length > 0 ?
          <div className="flex items-center gap-1" data-oid="adz7fpr">
              {/* Show avatars for multiple assignees */}
              <div className="flex -space-x-1" data-oid="4z3qxlj">
                {assignees.slice(0, 3).map((assignee, index) =>
              <div
                key={assignee.id}
                className="relative"
                data-oid="6vc888p">

                    {assignee.avatar ?
                <img
                  src={assignee.avatar}
                  alt={assignee.name}
                  className="w-6 h-6 rounded-full border border-white/20"
                  title={assignee.name}
                  data-oid="_id-0_w" /> :


                <div
                  className="w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center text-xs text-white border border-white/20"
                  title={assignee.name}
                  data-oid="omx5dpx">

                        {getInitials(assignee.name)}
                      </div>
                }
                  </div>
              )}
                {assignees.length > 3 &&
              <div
                className="w-6 h-6 bg-gray-500 rounded-full flex items-center justify-center text-xs text-white border border-white/20"
                title={`+${assignees.length - 3} еще`}
                data-oid="hs5ik9.">

                    +{assignees.length - 3}
                  </div>
              }
              </div>
              {/* Show name only for single assignee */}
              {assignees.length === 1 &&
            <span
              className="text-xs text-gray-400 hidden sm:inline"
              data-oid="3q8q4kj">

                  {assignees[0].name.split(" ")[0]}
                </span>
            }
              {/* Show count for multiple assignees */}
              {assignees.length > 1 &&
            <span
              className="text-xs text-gray-400 hidden sm:inline"
              data-oid="c4igr7q">

                  {assignees.length} исп.
                </span>
            }
            </div> :

          <div
            className="flex items-center gap-1 text-gray-500"
            data-oid="7jmjpnf">

              <User className="w-4 h-4" data-oid="y87f1.0" />
              <span className="text-xs" data-oid="uvmeo5a">
                Не назначено
              </span>
            </div>
          }
        </div>

        {/* Attachments and comments */}
        <div className="flex items-center gap-2" data-oid="wx2esgm">
          {task.attachments.length > 0 &&
          <div
            className="flex items-center gap-1 text-gray-400"
            data-oid="t.c6u7s">

              <Paperclip className="w-3 h-3" data-oid="zzl-zwp" />
              <span className="text-xs" data-oid="k2t-5rf">
                {task.attachments.length}
              </span>
            </div>
          }
          {task.comments.length > 0 &&
          <div
            className="flex items-center gap-1 text-gray-400"
            data-oid="a50y8rh">

              <MessageSquare className="w-3 h-3" data-oid="tqxpzuv" />
              <span className="text-xs" data-oid="4ngdj-7">
                {task.comments.length}
              </span>
            </div>
          }
        </div>
      </div>

      {/* Hover overlay */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-primary-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-lg pointer-events-none"
        data-oid="n-:kn_p" />

    </div>);

}
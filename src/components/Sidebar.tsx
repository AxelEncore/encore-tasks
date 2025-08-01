"use client";

import React, { useState } from "react";
import { useApp } from "@/contexts/AppContext";
import { cn, getInitials } from "@/lib/utils";
import {
  Home,
  Kanban,
  Calendar,
  Users,
  Settings,
  Plus,
  ChevronDown,
  ChevronRight,
  Bell,
  Search,
  Filter,
  Upload } from
"lucide-react";
import { CreateProjectModal } from "./CreateProjectModal";

interface SidebarProps {
  isCollapsed?: boolean;
  onToggle?: () => void;
  onNavigate?: (page: string) => void;
  currentPage?: string;
}

export function Sidebar({
  isCollapsed = false,
  onNavigate,
  currentPage = "boards"
}: SidebarProps) {
  const { state, dispatch } = useApp();
  const [expandedProjects, setExpandedProjects] = useState<Set<string>>(
    new Set(state.selectedProject ? [state.selectedProject.id] : [])
  );
  const [isCreateProjectModalOpen, setIsCreateProjectModalOpen] =
  useState(false);

  const toggleProject = (projectId: string) => {
    const newExpanded = new Set(expandedProjects);
    if (newExpanded.has(projectId)) {
      newExpanded.delete(projectId);
    } else {
      newExpanded.add(projectId);
    }
    setExpandedProjects(newExpanded);
  };

  const handleProjectSelect = (project: any) => {
    dispatch({ type: "SELECT_PROJECT", payload: project });
    if (!expandedProjects.has(project.id)) {
      setExpandedProjects((prev) => new Set([...prev, project.id]));
    }
  };

  const handleCreateProject = (projectData: any) => {
    const newProject = {
      ...projectData,
      id: Date.now().toString(),
      createdBy: state.currentUser!.id,
      members: [state.currentUser!, ...projectData.members],
      createdAt: new Date()
    };
    dispatch({ type: "ADD_PROJECT", payload: newProject });
    setIsCreateProjectModalOpen(false);
  };

  const handleAvatarUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && state.currentUser) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        alert("Пожалуйста, выберите изображение");
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert("Размер файла не должен превышать 5MB");
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const updatedUser = {
          ...state.currentUser!,
          avatar: e.target?.result as string
        };
        dispatch({ type: "SET_CURRENT_USER", payload: updatedUser });
      };
      reader.onerror = () => {
        alert("Ошибка при загрузке файла");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBoardSelect = (board: any) => {
    dispatch({ type: "SELECT_BOARD", payload: board });
    // Navigate to boards page when selecting a board
    if (currentPage !== "boards") {
      onNavigate?.("boards");
    }
  };

  const menuItems = [
  {
    icon: Home,
    label: "Главная",
    active: currentPage === "home",
    page: "home"
  },
  {
    icon: Kanban,
    label: "Доски",
    active: currentPage === "boards",
    page: "boards"
  },
  {
    icon: Calendar,
    label: "Календарь",
    active: currentPage === "calendar",
    page: "calendar"
  },
  {
    icon: Users,
    label: "Команда",
    active: currentPage === "team",
    page: "team"
  },
  {
    icon: Bell,
    label: "Уведомления",
    active: currentPage === "notifications",
    page: "notifications"
  },
  {
    icon: Settings,
    label: "Настройки",
    active: currentPage === "settings",
    page: "settings"
  }];


  return (
    <>
      <div
        className={cn(
          "h-full bg-gray-900/50 backdrop-blur-xl border-r border-white/10 transition-all duration-300",
          isCollapsed ? "w-16" : "w-80"
        )}
        data-oid="lxi59qh">

        {/* Header */}
        <div className="p-6 border-b border-white/10" data-oid="v9s61at">
          {!isCollapsed &&
          <>
              <h1
              className="text-xl font-bold text-white mb-2"
              data-oid="-tyxp.t">

                TaskFlow
              </h1>
              <div className="flex items-center gap-3" data-oid="f6wyrv8">
                <div className="relative group" data-oid="rvgkfmx">
                  {state.currentUser?.avatar ?
                <img
                  src={state.currentUser.avatar}
                  alt={state.currentUser.name}
                  className="w-8 h-8 rounded-full cursor-pointer hover:ring-2 hover:ring-primary-500 transition-all"
                  data-oid="du1b7di" /> :


                <div
                  className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center text-sm text-white cursor-pointer hover:ring-2 hover:ring-primary-400 transition-all"
                  data-oid="jvn90_4">

                      {state.currentUser ?
                  getInitials(state.currentUser.name) :
                  "?"}
                    </div>
                }
                  <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  title="Загрузить аватар"
                  data-oid="wbm:tds" />

                  <div
                  className="absolute -bottom-1 -right-1 w-4 h-4 bg-primary-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  data-oid="wjju0wz">

                    <Upload className="w-2 h-2 text-white" data-oid="0-c8wi2" />
                  </div>
                </div>
                <div className="flex-1 min-w-0" data-oid="81e6c8g">
                  <p
                  className="text-sm font-medium text-white truncate"
                  data-oid="639a5zd">

                    {state.currentUser?.name}
                  </p>
                  <p
                  className="text-xs text-gray-400 truncate"
                  data-oid="dbc6ts3">

                    {state.currentUser?.role.name}
                  </p>
                </div>
              </div>
            </>
          }
        </div>

        {/* Search */}
        {!isCollapsed &&
        <div className="p-4" data-oid=":clo86s">
            <div className="relative" data-oid="b:9947t">
              <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400"
              data-oid="10ogdey" />

              <input
              type="text"
              placeholder="Поиск задач..."
              className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary-500"
              data-oid="ds_:pxb" />

            </div>
          </div>
        }

        {/* Navigation */}
        <nav className="px-4 py-2" data-oid="-5p8.9j">
          <ul className="space-y-1" data-oid="o.t7f2z">
            {menuItems.map((item, index) =>
            <li key={index} data-oid="_-mo9hq">
                <button
                onClick={() => onNavigate?.(item.page)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
                  item.active ?
                  "bg-primary-500/20 text-primary-300" :
                  "text-gray-400 hover:text-white hover:bg-white/5"
                )}
                data-oid="78an39p">

                  <item.icon
                  className="w-5 h-5 flex-shrink-0"
                  data-oid="8onxj39" />

                  {!isCollapsed &&
                <span className="text-sm" data-oid="7a.ykm-">
                      {item.label}
                    </span>
                }
                </button>
              </li>
            )}
          </ul>
        </nav>

        {/* Projects */}
        {!isCollapsed &&
        <div className="px-4 py-4" data-oid="dt79tzq">
            <div
            className="flex items-center justify-between mb-3"
            data-oid="wb0b8d-">

              <h3
              className="text-sm font-medium text-gray-300"
              data-oid="b.s3t45">

                Проекты
              </h3>
              <button
              onClick={() => setIsCreateProjectModalOpen(true)}
              className="p-1 hover:bg-white/10 rounded"
              title="Создать новый проект"
              data-oid="yeaiq47">

                <Plus className="w-4 h-4 text-gray-400" data-oid="0ir485f" />
              </button>
            </div>

            <div className="space-y-1" data-oid="-w9-kot">
              {state.projects.map((project) =>
            <div key={project.id} data-oid="84we0r7">
                  <button
                onClick={() => {
                  handleProjectSelect(project);
                  toggleProject(project.id);
                }}
                className={cn(
                  "w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-colors",
                  state.selectedProject?.id === project.id ?
                  "bg-primary-500/20 text-primary-300" :
                  "text-gray-400 hover:text-white hover:bg-white/5"
                )}
                data-oid="pg1f6uz">

                    {expandedProjects.has(project.id) ?
                <ChevronDown className="w-4 h-4" data-oid="kdc:96m" /> :

                <ChevronRight className="w-4 h-4" data-oid="q_xy_2_" />
                }
                    <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: project.color }}
                  data-oid="dcrcm_o" />

                    <span className="text-sm truncate" data-oid=".rqjx9y">
                      {project.name}
                    </span>
                  </button>

                  {expandedProjects.has(project.id) &&
              <div className="ml-6 mt-1 space-y-1" data-oid="g760dol">
                      {state.boards.
                filter((board) => board.projectId === project.id).
                map((board) =>
                <button
                  key={board.id}
                  onClick={() => handleBoardSelect(board)}
                  className={cn(
                    "w-full flex items-center gap-2 px-3 py-1.5 rounded text-left transition-colors",
                    state.selectedBoard?.id === board.id ?
                    "bg-primary-500/10 text-primary-400" :
                    "text-gray-500 hover:text-gray-300 hover:bg-white/5"
                  )}
                  data-oid="90azt_n">

                            <Kanban className="w-4 h-4" data-oid="n7w1czy" />
                            <span
                    className="text-sm truncate"
                    data-oid="c0ff9i.">

                              {board.name}
                            </span>
                          </button>
                )}
                    </div>
              }
                </div>
            )}
            </div>
          </div>
        }

        {/* Quick Stats */}
        {!isCollapsed &&
        <div
          className="px-4 py-4 border-t border-white/10 mt-auto"
          data-oid="s.e.94j">

            <h3
            className="text-sm font-medium text-gray-300 mb-3"
            data-oid=".7.yddc">

              Статистика
            </h3>
            <div className="space-y-2" data-oid="8-i5enu">
              <div className="flex justify-between text-sm" data-oid="cbsuq5y">
                <span className="text-gray-400" data-oid="szvwry1">
                  Всего задач:
                </span>
                <span className="text-white" data-oid="hx-3kgh">
                  {
                state.tasks.filter(
                  (t) =>
                  t.projectId === state.selectedProject?.id &&
                  t.boardId === state.selectedBoard?.id
                ).length
                }
                </span>
              </div>
              <div className="flex justify-between text-sm" data-oid="y1z88ni">
                <span className="text-gray-400" data-oid="ltw35p8">
                  В работе:
                </span>
                <span className="text-yellow-400" data-oid="9tx:e8i">
                  {
                state.tasks.filter(
                  (t) =>
                  t.status === "in-progress" &&
                  t.projectId === state.selectedProject?.id &&
                  t.boardId === state.selectedBoard?.id
                ).length
                }
                </span>
              </div>
              <div className="flex justify-between text-sm" data-oid="f-_t:5s">
                <span className="text-gray-400" data-oid="2xk77q7">
                  Выполнено:
                </span>
                <span className="text-green-400" data-oid=":9j5spk">
                  {
                state.tasks.filter(
                  (t) =>
                  t.status === "done" &&
                  t.projectId === state.selectedProject?.id &&
                  t.boardId === state.selectedBoard?.id
                ).length
                }
                </span>
              </div>
            </div>
          </div>
        }
      </div>

      {/* Create Project Modal */}
      <CreateProjectModal
        isOpen={isCreateProjectModalOpen}
        onClose={() => setIsCreateProjectModalOpen(false)}
        onSave={handleCreateProject}
        data-oid="ej_zwfb" />

    </>);

}
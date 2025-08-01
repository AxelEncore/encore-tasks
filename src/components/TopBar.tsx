"use client";

import React, { useState } from "react";
import { useApp } from "@/contexts/AppContext";
import { cn } from "@/lib/utils";
import {
  Plus,
  Filter,
  SortAsc,
  MoreHorizontal,
  Users,
  Calendar,
  Bell,
  Menu,
  X,
  Settings,
  LogOut } from
"lucide-react";
import { CreateTaskModal } from "./CreateTaskModal";
import { BoardManager } from "./BoardManager";

interface TopBarProps {
  onToggleSidebar?: () => void;
  sidebarCollapsed?: boolean;
  onNavigate?: (page: string) => void;
}

export function TopBar({
  onToggleSidebar,
  sidebarCollapsed,
  onNavigate
}: TopBarProps) {
  const { state, dispatch } = useApp();
  const [showFilters, setShowFilters] = useState(false);
  const [isCreateTaskModalOpen, setIsCreateTaskModalOpen] = useState(false);
  const [isBoardManagerOpen, setIsBoardManagerOpen] = useState(false);

  const handleCreateTask = (taskData: any) => {
    const newTask = {
      ...taskData,
      id: Date.now().toString(),
      boardId: state.selectedBoard!.id,
      projectId: state.selectedProject!.id,
      reporter: state.currentUser!,
      createdAt: new Date(),
      updatedAt: new Date(),
      position: state.tasks.filter(
        (t) =>
        t.status === taskData.status && t.boardId === state.selectedBoard!.id
      ).length
    };
    dispatch({ type: "ADD_TASK", payload: newTask });
    setIsCreateTaskModalOpen(false);
  };

  const handleSort = () => {
    const newOrder = state.sortOrder === "asc" ? "desc" : "asc";
    dispatch({
      type: "SET_SORT",
      payload: { sortBy: state.sortBy, sortOrder: newOrder }
    });
  };

  const handleFilterChange = (filterType: string, value: string) => {
    dispatch({
      type: "SET_FILTERS",
      payload: { [filterType]: value }
    });
  };

  const handleLogout = () => {
    if (confirm("Вы уверены, что хотите выйти?")) {
      dispatch({ type: "LOGOUT" });
    }
  };

  // Count unread notifications (mock)
  const unreadNotifications = 3;

  return (
    <>
      <div
        className="relative h-16 bg-gray-900/50 backdrop-blur-xl border-b border-white/10 px-6 flex items-center justify-between"
        data-oid="a9tf:m3">

        {/* Left section */}
        <div className="flex items-center gap-4" data-oid="9g7jnfn">
          <button
            onClick={onToggleSidebar}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors lg:hidden"
            data-oid="muj-i9-">

            {sidebarCollapsed ?
            <Menu className="w-5 h-5 text-gray-400" data-oid="9wujrs6" /> :

            <X className="w-5 h-5 text-gray-400" data-oid="dd6i5z1" />
            }
          </button>

          <div className="flex items-center gap-2" data-oid="9d_5n4q">
            <h1 className="text-xl font-semibold text-white" data-oid="ys5n69y">
              {state.selectedBoard?.name || "Выберите доску"}
            </h1>
            {state.selectedProject &&
            <div
              className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full"
              data-oid="4tht53h">

                <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: state.selectedProject.color }}
                data-oid="rfi5lh." />

                <span className="text-sm text-gray-300" data-oid="fmtdcgr">
                  {state.selectedProject.name}
                </span>
              </div>
            }

            {/* Board management button */}
            <button
              onClick={() => setIsBoardManagerOpen(true)}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              title="Управление досками"
              data-oid="p-g-_z_">

              <Settings className="w-4 h-4 text-gray-400" data-oid="_asezpr" />
            </button>
          </div>
        </div>

        {/* Center section - Filters */}
        <div className="hidden md:flex items-center gap-2" data-oid="thb3i:p">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-lg transition-colors",
              showFilters ?
              "bg-primary-500/20 text-primary-300" :
              "bg-white/5 text-gray-400 hover:text-white hover:bg-white/10"
            )}
            data-oid="adwyo8.">

            <Filter className="w-4 h-4" data-oid="48n0x64" />
            <span className="text-sm" data-oid="1-ph:mq">
              Фильтры
            </span>
          </button>

          <button
            onClick={handleSort}
            className="flex items-center gap-2 px-3 py-2 bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            data-oid="tz0xdvx">

            <SortAsc className="w-4 h-4" data-oid="rj7cq3d" />
            <span className="text-sm" data-oid="t3b-ifa">
              {state.sortOrder === "asc" ? "↑" : "↓"} {state.sortBy}
            </span>
          </button>

          <button
            onClick={() => onNavigate?.("team")}
            className="flex items-center gap-2 px-3 py-2 bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            data-oid="oqoonsc">

            <Users className="w-4 h-4" data-oid="0n.wuwq" />
            <span className="text-sm" data-oid="..yd9jl">
              Команда ({state.selectedProject?.members.length || 0})
            </span>
          </button>
        </div>

        {/* Right section */}
        <div className="flex items-center gap-2" data-oid="7:-nh66">
          <button
            onClick={() => onNavigate?.("notifications")}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors relative"
            data-oid="bbc4jzh">

            <Bell className="w-5 h-5 text-gray-400" data-oid="dp.gfmc" />
            {unreadNotifications > 0 &&
            <div
              className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-xs text-white"
              data-oid="-xgw:5n">

                {unreadNotifications}
              </div>
            }
          </button>

          <button
            onClick={() => onNavigate?.("calendar")}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            data-oid="rseo0ey">

            <Calendar className="w-5 h-5 text-gray-400" data-oid="xscfnf6" />
          </button>

          <div className="w-px h-6 bg-white/10 mx-2" data-oid="mmpjrmi"></div>

          <button
            onClick={() => setIsCreateTaskModalOpen(true)}
            disabled={!state.selectedBoard}
            className="flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
            data-oid="ug:wdc:">

            <Plus className="w-4 h-4" data-oid="qmw_2b8" />
            <span className="hidden sm:inline" data-oid="ykhpb3e">
              Создать задачу
            </span>
          </button>

          <button
            onClick={handleLogout}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            title="Выйти"
            data-oid="logout-btn">

            <LogOut className="w-5 h-5 text-gray-400" data-oid="logout-icon" />
          </button>
        </div>
      </div>

      {/* Filters dropdown - positioned relative to the page, not the topbar */}
      {showFilters &&
      <div
        className="fixed inset-0 z-40"
        onClick={() => setShowFilters(false)}
        data-oid="qkr3p:v">

          <div
          className="absolute top-20 left-1/2 transform -translate-x-1/2 w-96 bg-gray-900/95 backdrop-blur-xl border border-white/10 rounded-xl p-6 z-50 shadow-2xl"
          onClick={(e) => e.stopPropagation()}
          data-oid="588vpr8">

            <h3
            className="text-lg font-medium text-white mb-4"
            data-oid="in80zla">

              Фильтры
            </h3>
            <div className="space-y-4" data-oid="83h2ouv">
              {/* Assignee filter */}
              <div data-oid="wo69a3b">
                <label
                className="block text-sm font-medium text-gray-300 mb-2"
                data-oid="a3pki7n">

                  Исполнитель
                </label>
                <select
                value={state.filters.assignee}
                onChange={(e) =>
                handleFilterChange("assignee", e.target.value)
                }
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary-500"
                data-oid="duf_57x">

                  <option value="" data-oid="o5-7oe_">
                    Все исполнители
                  </option>
                  {state.selectedProject?.members.map((member) =>
                <option
                  key={member.id}
                  value={member.id}
                  data-oid="1rkjk2.">

                      {member.name}
                    </option>
                )}
                </select>
              </div>

              {/* Priority filter */}
              <div data-oid="x.1l520">
                <label
                className="block text-sm font-medium text-gray-300 mb-2"
                data-oid="tohyw69">

                  Приоритет
                </label>
                <select
                value={state.filters.priority}
                onChange={(e) =>
                handleFilterChange("priority", e.target.value)
                }
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary-500"
                data-oid="c0w46d8">

                  <option value="" data-oid="b5tfqz7">
                    Все приоритеты
                  </option>
                  <option value="low" data-oid="wqo-itl">
                    Низкий
                  </option>
                  <option value="medium" data-oid="rj6t_mo">
                    Средний
                  </option>
                  <option value="high" data-oid="9.xdzw3">
                    Высокий
                  </option>
                  <option value="urgent" data-oid="jc3sip9">
                    Срочный
                  </option>
                </select>
              </div>

              {/* Status filter */}
              <div data-oid="wdtu74m">
                <label
                className="block text-sm font-medium text-gray-300 mb-2"
                data-oid="wb848cu">

                  Статус
                </label>
                <select
                value={state.filters.status}
                onChange={(e) => handleFilterChange("status", e.target.value)}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary-500"
                data-oid="z3aod0p">

                  <option value="" data-oid="c3jw-9o">
                    Все статусы
                  </option>
                  <option value="todo" data-oid="i2k0y5u">
                    К выполнению
                  </option>
                  <option value="in-progress" data-oid="ebpnxcm">
                    В работе
                  </option>
                  <option value="review" data-oid="0k_p01k">
                    На проверке
                  </option>
                  <option value="done" data-oid="lwd_8ew">
                    Выполнено
                  </option>
                </select>
              </div>

              {/* Deadline filter */}
              <div data-oid="mpcnwkk">
                <label
                className="block text-sm font-medium text-gray-300 mb-2"
                data-oid=":uvcq5x">

                  Дедлайн
                </label>
                <select
                value={state.filters.deadline}
                onChange={(e) =>
                handleFilterChange("deadline", e.target.value)
                }
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary-500"
                data-oid="m3b5vle">

                  <option value="" data-oid="c7lsfyl">
                    Все задачи
                  </option>
                  <option value="overdue" data-oid="1agh8xq">
                    Просроченные
                  </option>
                  <option value="today" data-oid="tly0a7b">
                    Сегодня
                  </option>
                  <option value="week" data-oid="tm6gneb">
                    На этой неделе
                  </option>
                  <option value="month" data-oid="ucmi-iy">
                    В этом месяце
                  </option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6" data-oid="02f8bqy">
              <button
              onClick={() => setShowFilters(false)}
              className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
              data-oid="faw5fu1">

                Закрыть
              </button>
              <button
              onClick={() => {
                dispatch({
                  type: "SET_FILTERS",
                  payload: {
                    assignee: "",
                    priority: "",
                    status: "",
                    deadline: ""
                  }
                });
              }}
              className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors"
              data-oid="-0wxgbq">

                Сбросить
              </button>
            </div>
          </div>
        </div>
      }

      {/* Create Task Modal */}
      <CreateTaskModal
        isOpen={isCreateTaskModalOpen}
        onClose={() => setIsCreateTaskModalOpen(false)}
        onSave={handleCreateTask}
        data-oid="93q-20r" />


      {/* Board Manager Modal */}
      <BoardManager
        isOpen={isBoardManagerOpen}
        onClose={() => setIsBoardManagerOpen(false)}
        data-oid="mtiij.f" />

    </>);

}
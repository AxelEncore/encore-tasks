"use client";

import React, { useState } from "react";
import { useApp } from "@/contexts/AppContext";
import { getInitials, formatDate } from "@/lib/utils";
import {
  Users,
  Mail,
  Calendar,
  Target,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Plus,
  Search,
  Filter } from
"lucide-react";

export function TeamPage() {
  const { state } = useApp();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProject, setSelectedProject] = useState<string>("");

  const filteredMembers =
  state.selectedProject?.members.filter(
    (member) =>
    member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.email.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const getUserStats = (userId: string) => {
    const userTasks = state.tasks.filter(
      (task) => task.assignee?.id === userId
    );
    const completedTasks = userTasks.filter((task) => task.status === "done");
    const inProgressTasks = userTasks.filter(
      (task) => task.status === "in-progress"
    );
    const overdueTasks = userTasks.filter((task) => {
      if (!task.deadline) return false;
      return new Date(task.deadline) < new Date() && task.status !== "done";
    });

    return {
      total: userTasks.length,
      completed: completedTasks.length,
      inProgress: inProgressTasks.length,
      overdue: overdueTasks.length,
      completionRate:
      userTasks.length > 0 ?
      Math.round(completedTasks.length / userTasks.length * 100) :
      0
    };
  };

  return (
    <div className="p-6 space-y-6" data-oid="gwb9h2j">
      {/* Header */}
      <div className="flex items-center justify-between" data-oid="3j9y-4h">
        <h1
          className="text-2xl font-bold text-white flex items-center gap-2"
          data-oid="iohtam9">

          <Users className="w-6 h-6" data-oid="-a2vfgp" />
          Команда
        </h1>
        <button
          className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
          data-oid="lq6:kqz">

          <Plus className="w-4 h-4" data-oid="-ea_d15" />
          Пригласить участника
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4" data-oid="ly1okii">
        <div className="relative flex-1 max-w-md" data-oid="t6g.nch">
          <Search
            className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400"
            data-oid="nu8_ri2" />

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Поиск участников..."
            className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary-500"
            data-oid="r5j00k_" />

        </div>
        <div className="flex items-center gap-2" data-oid="njmcz.:">
          <Filter className="w-4 h-4 text-gray-400" data-oid="6v-bm0k" />
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary-500"
            data-oid="ubg3v8-">

            <option value="" data-oid="f_dxec7">
              Все проекты
            </option>
            {state.projects.map((project) =>
            <option key={project.id} value={project.id} data-oid="4tr1xzt">
                {project.name}
              </option>
            )}
          </select>
        </div>
      </div>

      {/* Team Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6" data-oid="hddkrt2">
        <div
          className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6"
          data-oid="bsws1p2">

          <div className="flex items-center justify-between" data-oid="yyv.6po">
            <div data-oid="etpv0zz">
              <p className="text-sm text-gray-400 mb-1" data-oid="7-yfb5x">
                Всего участников
              </p>
              <p className="text-2xl font-bold text-white" data-oid="ltqq_lo">
                {filteredMembers.length}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-blue-500/10" data-oid=":0jgw1s">
              <Users className="w-6 h-6 text-blue-400" data-oid="47c0ucd" />
            </div>
          </div>
        </div>

        <div
          className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6"
          data-oid="qwpqh.5">

          <div className="flex items-center justify-between" data-oid="u_dnoc-">
            <div data-oid="15.17p3">
              <p className="text-sm text-gray-400 mb-1" data-oid="61hw5d0">
                Активных задач
              </p>
              <p className="text-2xl font-bold text-white" data-oid="ku.w_:o">
                {state.tasks.filter((t) => t.status === "in-progress").length}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-yellow-500/10" data-oid="hk0bmyk">
              <Clock className="w-6 h-6 text-yellow-400" data-oid="3i0qkuo" />
            </div>
          </div>
        </div>

        <div
          className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6"
          data-oid="cgl8qw9">

          <div className="flex items-center justify-between" data-oid="1gre:84">
            <div data-oid="c3d-vbj">
              <p className="text-sm text-gray-400 mb-1" data-oid="7cnup62">
                Выполнено
              </p>
              <p className="text-2xl font-bold text-white" data-oid="wawou.2">
                {state.tasks.filter((t) => t.status === "done").length}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-green-500/10" data-oid="xe7w_w8">
              <CheckCircle2
                className="w-6 h-6 text-green-400"
                data-oid="xd0d4cm" />

            </div>
          </div>
        </div>

        <div
          className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6"
          data-oid="phim8w.">

          <div className="flex items-center justify-between" data-oid="58qka41">
            <div data-oid="mf-os94">
              <p className="text-sm text-gray-400 mb-1" data-oid="a7vlb0.">
                Просрочено
              </p>
              <p className="text-2xl font-bold text-white" data-oid="2xmg13m">
                {
                state.tasks.filter((t) => {
                  if (!t.deadline) return false;
                  return (
                    new Date(t.deadline) < new Date() && t.status !== "done");

                }).length
                }
              </p>
            </div>
            <div className="p-3 rounded-lg bg-red-500/10" data-oid="3_z:187">
              <AlertTriangle
                className="w-6 h-6 text-red-400"
                data-oid="i-:m9im" />

            </div>
          </div>
        </div>
      </div>

      {/* Team Members */}
      <div
        className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6"
        data-oid="elryihv">

        <h2
          className="text-lg font-semibold text-white mb-6"
          data-oid="lnkdjqi">

          Участники команды
        </h2>

        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          data-oid="abx25x8">

          {filteredMembers.map((member) => {
            const stats = getUserStats(member.id);

            return (
              <div
                key={member.id}
                className="bg-white/5 rounded-xl p-6 hover:bg-white/10 transition-colors"
                data-oid="mk44f21">

                {/* Member Info */}
                <div
                  className="flex items-center gap-4 mb-4"
                  data-oid="emu261b">

                  {member.avatar ?
                  <img
                    src={member.avatar}
                    alt={member.name}
                    className="w-12 h-12 rounded-full"
                    data-oid="xuhjfol" /> :


                  <div
                    className="w-12 h-12 bg-primary-500 rounded-full flex items-center justify-center text-white font-medium"
                    data-oid="_cxywj5">

                      {getInitials(member.name)}
                    </div>
                  }
                  <div className="flex-1 min-w-0" data-oid="25v.782">
                    <h3
                      className="text-white font-medium truncate"
                      data-oid="vfkrf-x">

                      {member.name}
                    </h3>
                    <p
                      className="text-sm text-gray-400 truncate"
                      data-oid="07l9vt2">

                      {member.role.name}
                    </p>
                  </div>
                </div>

                {/* Contact Info */}
                <div className="space-y-2 mb-4" data-oid="wv5c63h">
                  <div
                    className="flex items-center gap-2 text-sm text-gray-400"
                    data-oid="zc3e9-n">

                    <Mail className="w-4 h-4" data-oid="5.n1iln" />
                    <span className="truncate" data-oid=":h9p-it">
                      {member.email}
                    </span>
                  </div>
                  <div
                    className="flex items-center gap-2 text-sm text-gray-400"
                    data-oid="_2yrw8t">

                    <Calendar className="w-4 h-4" data-oid="1u4zsiu" />
                    <span data-oid=":00yp87">
                      С {formatDate(member.createdAt)}
                    </span>
                  </div>
                </div>

                {/* Stats */}
                <div className="space-y-3" data-oid="sfl5:7:">
                  <div
                    className="flex justify-between items-center"
                    data-oid="hl6ginn">

                    <span className="text-sm text-gray-400" data-oid="tp4dc-6">
                      Выполнение
                    </span>
                    <span
                      className="text-sm text-white font-medium"
                      data-oid="s46cugs">

                      {stats.completionRate}%
                    </span>
                  </div>
                  <div
                    className="w-full bg-gray-700 rounded-full h-2"
                    data-oid="ap-ar34">

                    <div
                      className="bg-primary-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${stats.completionRate}%` }}
                      data-oid="bx.f685" />

                  </div>

                  <div
                    className="grid grid-cols-3 gap-2 text-center"
                    data-oid="mzo65so">

                    <div data-oid="4b9.-v3">
                      <p
                        className="text-lg font-semibold text-white"
                        data-oid="3i-rf27">

                        {stats.total}
                      </p>
                      <p className="text-xs text-gray-400" data-oid="pxa_va6">
                        Всего
                      </p>
                    </div>
                    <div data-oid="979pol5">
                      <p
                        className="text-lg font-semibold text-green-400"
                        data-oid="u9g0i-o">

                        {stats.completed}
                      </p>
                      <p className="text-xs text-gray-400" data-oid="b7abe9g">
                        Готово
                      </p>
                    </div>
                    <div data-oid="vbf2sge">
                      <p
                        className="text-lg font-semibold text-yellow-400"
                        data-oid="21r:ns2">

                        {stats.inProgress}
                      </p>
                      <p className="text-xs text-gray-400" data-oid="qfgo:bh">
                        В работе
                      </p>
                    </div>
                  </div>

                  {stats.overdue > 0 &&
                  <div
                    className="flex items-center gap-2 p-2 bg-red-500/10 rounded-lg"
                    data-oid="wmwrufh">

                      <AlertTriangle
                      className="w-4 h-4 text-red-400"
                      data-oid="hxr6g7b" />

                      <span className="text-sm text-red-400" data-oid="cib5.bg">
                        {stats.overdue} просроченных задач
                      </span>
                    </div>
                  }
                </div>

                {/* Actions */}
                <div className="flex gap-2 mt-4" data-oid="yub11sg">
                  <button
                    className="flex-1 px-3 py-2 bg-primary-500/20 text-primary-300 rounded-lg hover:bg-primary-500/30 transition-colors text-sm"
                    data-oid="34ovrb0">

                    Задачи
                  </button>
                  <button
                    className="flex-1 px-3 py-2 bg-white/10 text-gray-300 rounded-lg hover:bg-white/20 transition-colors text-sm"
                    data-oid="8rvijfa">

                    Профиль
                  </button>
                </div>
              </div>);

          })}
        </div>

        {filteredMembers.length === 0 &&
        <div className="text-center py-12" data-oid="8k2m.uf">
            <Users
            className="w-12 h-12 text-gray-400 mx-auto mb-4"
            data-oid="u5omqtr" />

            <p className="text-gray-400" data-oid="2r8054n">
              Участники не найдены
            </p>
          </div>
        }
      </div>
    </div>);

}
"use client";

import React, { useState } from "react";
import { useApp } from "@/contexts/AppContext";
import { Board } from "@/types";
import { generateId } from "@/lib/utils";
import { Plus, Edit2, Trash2, Settings } from "lucide-react";

interface BoardManagerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function BoardManager({ isOpen, onClose }: BoardManagerProps) {
  const { state, dispatch } = useApp();
  const [editingBoard, setEditingBoard] = useState<Board | null>(null);
  const [newBoardName, setNewBoardName] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  if (!isOpen || !state.selectedProject) return null;

  const projectBoards = state.boards.filter(
    (board) => board.projectId === state.selectedProject!.id
  );

  const handleCreateBoard = () => {
    if (!newBoardName.trim()) return;

    const newBoard: Board = {
      id: generateId(),
      name: newBoardName,
      projectId: state.selectedProject!.id,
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

    dispatch({ type: "ADD_BOARD", payload: newBoard });
    setNewBoardName("");
    setIsCreating(false);
  };

  const handleUpdateBoard = (board: Board, newName: string) => {
    if (!newName.trim()) return;

    const updatedBoard = { ...board, name: newName };
    dispatch({ type: "UPDATE_BOARD", payload: updatedBoard });
    setEditingBoard(null);
  };

  const handleDeleteBoard = (boardId: string) => {
    if (
    confirm(
      "Вы уверены, что хотите удалить эту доску? Все задачи будут удалены."
    ))
    {
      dispatch({ type: "DELETE_BOARD", payload: boardId });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      data-oid="haojl0:">

      <div
        className="w-full max-w-2xl bg-gray-900/95 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden"
        data-oid="xq-8zo.">

        {/* Header */}
        <div
          className="flex items-center justify-between p-6 border-b border-white/10"
          data-oid="18n_i5-">

          <h2 className="text-xl font-semibold text-white" data-oid="bkl6lem">
            Управление досками
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            data-oid="rxiwhs:">

            ×
          </button>
        </div>

        <div className="p-6" data-oid="snu0pk_">
          {/* Create new board */}
          <div className="mb-6" data-oid="2eg:mf9">
            {!isCreating ?
            <button
              onClick={() => setIsCreating(true)}
              className="flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors"
              data-oid="vthtim4">

                <Plus className="w-4 h-4" data-oid="p9dtn2k" />
                Создать новую доску
              </button> :

            <div className="flex gap-2" data-oid="d6zp99n">
                <input
                type="text"
                value={newBoardName}
                onChange={(e) => setNewBoardName(e.target.value)}
                placeholder="Название доски"
                className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary-500"
                autoFocus
                onKeyPress={(e) => e.key === "Enter" && handleCreateBoard()}
                data-oid="2raf70l" />


                <button
                onClick={handleCreateBoard}
                className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
                data-oid="bs::m2o">

                  Создать
                </button>
                <button
                onClick={() => {
                  setIsCreating(false);
                  setNewBoardName("");
                }}
                className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors"
                data-oid="w9thuig">

                  Отмена
                </button>
              </div>
            }
          </div>

          {/* Boards list */}
          <div className="space-y-3" data-oid="5gos4k6">
            <h3
              className="text-lg font-medium text-white mb-4"
              data-oid="hxnaas6">

              Доски проекта "{state.selectedProject.name}"
            </h3>

            {projectBoards.length === 0 ?
            <p className="text-gray-400 text-center py-8" data-oid="a2c6tbg">
                Нет созданных досок
              </p> :

            projectBoards.map((board) =>
            <div
              key={board.id}
              className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-lg"
              data-oid="8h_un8p">

                  <div className="flex items-center gap-3" data-oid="2m2rgf1">
                    <div
                  className={`w-3 h-3 rounded-full ${
                  state.selectedBoard?.id === board.id ?
                  "bg-primary-500" :
                  "bg-gray-500"}`
                  }
                  data-oid="tvdevm0" />


                    {editingBoard?.id === board.id ?
                <input
                  type="text"
                  defaultValue={board.name}
                  className="px-2 py-1 bg-white/10 border border-white/20 rounded text-white focus:outline-none focus:border-primary-500"
                  autoFocus
                  onBlur={(e) => handleUpdateBoard(board, e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      handleUpdateBoard(board, e.currentTarget.value);
                    }
                  }}
                  data-oid="v3mqoe4" /> :


                <span
                  className="text-white font-medium"
                  data-oid="xpzgrx9">

                        {board.name}
                      </span>
                }
                    {state.selectedBoard?.id === board.id &&
                <span
                  className="text-xs text-primary-400 bg-primary-500/20 px-2 py-1 rounded-full"
                  data-oid="wi43-60">

                        Активная
                      </span>
                }
                  </div>

                  <div className="flex items-center gap-2" data-oid="fflk60m">
                    <button
                  onClick={() =>
                  dispatch({ type: "SELECT_BOARD", payload: board })
                  }
                  className="px-3 py-1 text-sm bg-primary-500/20 text-primary-300 hover:bg-primary-500/30 rounded transition-colors"
                  data-oid="rngra12">

                      Выбрать
                    </button>
                    <button
                  onClick={() => setEditingBoard(board)}
                  className="p-2 hover:bg-white/10 rounded transition-colors"
                  title="Переименовать"
                  data-oid="h7m1py_">

                      <Edit2
                    className="w-4 h-4 text-gray-400"
                    data-oid="0c97e1b" />

                    </button>
                    {projectBoards.length > 1 &&
                <button
                  onClick={() => handleDeleteBoard(board.id)}
                  className="p-2 hover:bg-red-500/20 rounded transition-colors"
                  title="Удалить"
                  data-oid="umvxy6d">

                        <Trash2
                    className="w-4 h-4 text-red-400"
                    data-oid="scazk_g" />

                      </button>
                }
                  </div>
                </div>
            )
            }
          </div>
        </div>
      </div>
    </div>);

}
"use client";

import React, { useState, useEffect } from "react";
import { useApp } from "@/contexts/AppContext";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { HomePage } from "./pages/HomePage";
import { CalendarPage } from "./pages/CalendarPage";
import { TeamPage } from "./pages/TeamPage";
import { NotificationsPage } from "./pages/NotificationsPage";
import { SettingsPage } from "./pages/SettingsPage";
import { KanbanBoard } from "./KanbanBoard";
import { AuthModal } from "./AuthModal";

interface LayoutProps {
  children?: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { state } = useApp();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [currentPage, setCurrentPage] = useState("boards");
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(
    !state.isAuthenticated
  );

  // Listen for navigation events from calendar
  useEffect(() => {
    const handleNavigateToBoards = () => {
      setCurrentPage("boards");
    };

    window.addEventListener("navigate-to-boards", handleNavigateToBoards);
    return () => {
      window.removeEventListener("navigate-to-boards", handleNavigateToBoards);
    };
  }, []);

  // Show auth modal if not authenticated
  if (!state.isAuthenticated) {
    return (
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        data-oid="auth-modal" />);


  }

  const renderPage = () => {
    switch (currentPage) {
      case "home":
        return <HomePage onNavigate={setCurrentPage} data-oid="hvlzykk" />;
      case "calendar":
        return <CalendarPage data-oid="37_ovjc" />;
      case "team":
        return <TeamPage data-oid="bknzp_w" />;
      case "notifications":
        return <NotificationsPage data-oid="69l3ox-" />;
      case "settings":
        return <SettingsPage data-oid="7klkex1" />;
      case "boards":
      default:
        return children || <KanbanBoard data-oid="z.s0h3k" />;
    }
  };

  return (
    <div
      className="h-screen flex overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900"
      data-oid="gcj74jv">

      {/* Sidebar */}
      <div
        className={`${
        sidebarCollapsed ? "w-16" : "w-80"} transition-all duration-300 flex-shrink-0`
        }
        data-oid="-t-odoy">

        <Sidebar
          isCollapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
          onNavigate={setCurrentPage}
          currentPage={currentPage}
          data-oid="bnxtoq_" />

      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden" data-oid="169v9vc">
        {currentPage === "boards" &&
        <TopBar
          onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
          sidebarCollapsed={sidebarCollapsed}
          onNavigate={setCurrentPage}
          data-oid="b8ayfz7" />

        }

        <main className="flex-1 overflow-hidden" data-oid="v:znibt">
          {renderPage()}
        </main>
      </div>

      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none" data-oid="13h43gs">
        <div
          className="absolute top-0 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl"
          data-oid="l.60xyu">
        </div>
        <div
          className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl"
          data-oid="x0h_vrf">
        </div>
      </div>
    </div>);

}
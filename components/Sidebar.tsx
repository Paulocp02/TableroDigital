"use client";

import { useState } from "react";
import type { Category } from "@/types";
import { CATEGORIES } from "@/types";

interface SidebarProps {
  activeCategory: Category | "all";
  onCategoryChange: (cat: Category | "all") => void;
  isAdmin: boolean;
  onLoginClick: () => void;
  onLogoutClick: () => void;
  onShareClick: () => void;
}

export default function Sidebar({
  activeCategory,
  onCategoryChange,
  isAdmin,
  onLoginClick,
  onLogoutClick,
  onShareClick,
}: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  const navItems = [
    { id: "all" as const, label: "Todos los documentos", icon: "📋" },
    ...CATEGORIES.map((c) => ({ id: c.id, label: c.label, icon: c.icon })),
  ];

  const getAccentColor = (id: string) => {
    if (id === "diarias") return "#F59E0B";
    if (id === "representantes") return "#3B82F6";
    if (id === "vigilancia") return "#10B981";
    return "#94A3B8";
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`sidebar-transition hidden md:flex flex-col bg-sidebar text-white h-screen sticky top-0 flex-shrink-0 ${
          collapsed ? "w-[72px]" : "w-64"
        }`}
      >
        {/* Logo / Header */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
          <span className="text-2xl flex-shrink-0">📋</span>
          {!collapsed && (
            <div className="overflow-hidden">
              <p className="font-semibold text-sm leading-tight">
                Portal de Documentos
              </p>
              <p className="text-xs text-white/50 mt-0.5">Gestión documental</p>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="ml-auto flex-shrink-0 p-1.5 rounded-md hover:bg-white/10 transition-colors"
            title={collapsed ? "Expandir" : "Colapsar"}
          >
            <svg
              className={`w-4 h-4 text-white/60 transition-transform ${collapsed ? "rotate-180" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M11 19l-7-7 7-7m8 14l-7-7 7-7"
              />
            </svg>
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = activeCategory === item.id;
            const accent = getAccentColor(item.id);
            return (
              <button
                key={item.id}
                onClick={() => onCategoryChange(item.id as Category | "all")}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                  isActive
                    ? "bg-white/15 text-white font-medium"
                    : "text-white/60 hover:bg-white/8 hover:text-white"
                }`}
                style={
                  isActive && item.id !== "all"
                    ? { borderLeft: `3px solid ${accent}` }
                    : { borderLeft: "3px solid transparent" }
                }
                title={collapsed ? item.label : undefined}
              >
                <span className="text-lg flex-shrink-0">{item.icon}</span>
                {!collapsed && (
                  <span className="truncate text-left">{item.label}</span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer Actions */}
        <div className="px-3 py-4 border-t border-white/10 space-y-1">
          <button
            onClick={onShareClick}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-white/60 hover:bg-white/8 hover:text-white transition-all"
            title={collapsed ? "Compartir tablero" : undefined}
          >
            <svg
              className="w-5 h-5 flex-shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
              />
            </svg>
            {!collapsed && <span>Compartir tablero</span>}
          </button>

          {isAdmin ? (
            <button
              onClick={onLogoutClick}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all"
              title={collapsed ? "Cerrar sesión" : undefined}
            >
              <svg
                className="w-5 h-5 flex-shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
              {!collapsed && <span>Cerrar sesión</span>}
            </button>
          ) : (
            <button
              onClick={onLoginClick}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-white/40 hover:bg-white/8 hover:text-white/70 transition-all"
              title={collapsed ? "Acceso Admin" : undefined}
            >
              <svg
                className="w-5 h-5 flex-shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
                />
              </svg>
              {!collapsed && <span className="text-xs">Acceso Admin</span>}
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-sidebar text-white border-t border-white/10 z-40 flex items-center justify-around px-2 py-2">
        {navItems.map((item) => {
          const isActive = activeCategory === item.id;
          const accent = getAccentColor(item.id);
          return (
            <button
              key={item.id}
              onClick={() => onCategoryChange(item.id as Category | "all")}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-all ${
                isActive ? "bg-white/15" : "text-white/50 hover:text-white"
              }`}
              style={isActive ? { color: accent } : undefined}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="text-[10px] font-medium">
                {item.id === "all"
                  ? "Todos"
                  : item.id === "diarias"
                    ? "Diarias"
                    : item.id === "representantes"
                      ? "Reps."
                      : "Vigil."}
              </span>
            </button>
          );
        })}
        <button
          onClick={isAdmin ? onLogoutClick : onLoginClick}
          className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg text-white/50 hover:text-white transition-all"
        >
          <span className="text-xl">{isAdmin ? "🔓" : "🔒"}</span>
          <span className="text-[10px] font-medium">
            {isAdmin ? "Salir" : "Admin"}
          </span>
        </button>
      </nav>
    </>
  );
}

import React from "react";
import { Bell, Settings, User as UserIcon } from "lucide-react";

interface TopBarProps {
  currentView: string;
  user: { nome: string; email: string; perfil: string } | null;
  unreadCount: number;
  onToggleNotifications: () => void;
  onNavigate: (view: string) => void;
}

export default function TopBar({ 
  currentView, 
  user, 
  unreadCount, 
  onToggleNotifications,
  onNavigate
}: TopBarProps) {
  
  const pageTitles: Record<string, string> = {
    dashboard: "Dashboard Geral",
    mapa: "Mapa de Pontos Georreferenciados",
    ordens: "Ordens de Serviço",
    medicao: "Boletim de Medição de Empreiteiro",
    materiais: "Materiais & Controle de Garantias",
    ipcadastro: "IPCadastro – Banco de Ativos",
    consultas: "Consultas Avançadas de Sistema",
    consumo: "Simulador de Consumo e Substituição LED",
    relatorios: "Gerador de Relatórios",
    admin: "Painel Administrativo do Sistema"
  };

  const getPerfilBadgeColor = (perfil: string) => {
    switch (perfil) {
      case "admin": return "bg-red-500/10 text-red-400 border-red-500/20";
      case "gestor": return "bg-purple-500/10 text-purple-400 border-purple-500/20";
      case "operador": return "bg-sky-500/10 text-sky-400 border-sky-500/20";
      case "tecnico": return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      default: return "bg-slate-500/10 text-slate-400 border-slate-500/20";
    }
  };

  const formatRole = (perfil: string) => {
    return perfil === "admin" ? "ADMINISTRADOR" : perfil.toUpperCase();
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between font-sans shrink-0">
      {/* Page Title & Breadcrumbs */}
      <div className="flex items-center gap-3">
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono tracking-wider font-semibold uppercase">
            <span>CIPEMAC</span>
            <span>/</span>
            <span>Macapá - AP</span>
          </div>
          <h2 id="page-title" className="text-sm font-display font-bold text-slate-800 tracking-tight">
            {pageTitles[currentView] || "Painel Principal"}
          </h2>
        </div>
      </div>

      {/* Accessories Right */}
      <div className="flex items-center gap-4">
        {/* Notification Trigger Button */}
        <button
          onClick={onToggleNotifications}
          id="btn-notifications-toggle"
          className="relative p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-full transition-all duration-150 cursor-pointer"
          title="Notificações"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span id="notif-badge" className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white rounded-full text-[9px] font-bold flex items-center justify-center animate-pulse scale-90 border border-white">
              {unreadCount}
            </span>
          )}
        </button>

        {/* Configurations button */}
        <button
          onClick={() => onNavigate("admin")}
          className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-full transition-all duration-150 cursor-pointer"
          title="Configurações Gerais"
        >
          <Settings className="w-4 h-4" />
        </button>

        {/* Separator */}
        <div className="w-[1px] h-6 bg-slate-200"></div>

        {/* User profile details badge */}
        {user ? (
          <div id="user-badge" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 border border-slate-200 shrink-0 font-bold">
              <UserIcon className="w-3.5 h-3.5 text-slate-500" />
            </div>
            <div className="flex flex-col text-left shrink-0 max-w-[120px]">
              <span id="current-user-name" className="text-xs font-semibold text-slate-700 truncate line-clamp-1">
                {user.nome}
              </span>
              <span id="current-user-role" className={`text-[9px] font-mono font-bold border rounded px-1.5 py-0.5 mt-0.5 tracking-wider self-start shrink-0 ${getPerfilBadgeColor(user.perfil)}`}>
                {formatRole(user.perfil)}
              </span>
            </div>
          </div>
        ) : (
          <span className="text-xs text-slate-400 font-medium">Offline</span>
        )}
      </div>
    </header>
  );
}

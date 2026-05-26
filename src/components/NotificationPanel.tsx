import React from "react";
import { AlertCircle, Wrench, CheckCircle, Package } from "lucide-react";

interface NotificationItem {
  id: string;
  type: "falha" | "os" | "concluida" | "garantia" | "app";
  title: string;
  desc: string;
  time: string;
  unread: boolean;
}

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: NotificationItem[];
  onMarkAllAsRead: () => void;
}

export default function NotificationPanel({ isOpen, onClose, notifications, onMarkAllAsRead }: NotificationPanelProps) {
  if (!isOpen) return null;

  const getIcon = (type: string) => {
    switch (type) {
      case "falha": return <AlertCircle className="w-4 h-4 text-red-500" />;
      case "os": return <Wrench className="w-4 h-4 text-amber-500" />;
      case "concluida": return <CheckCircle className="w-4 h-4 text-emerald-500" />;
      case "garantia": return <Package className="w-4 h-4 text-sky-500" />;
      default: return <CheckCircle className="w-4 h-4 text-purple-400" />;
    }
  };

  const getBg = (type: string) => {
    switch (type) {
      case "falha": return "bg-red-50";
      case "os": return "bg-amber-50";
      case "concluida": return "bg-emerald-50";
      case "garantia": return "bg-sky-50";
      default: return "bg-purple-50";
    }
  };

  return (
    <div id="notif-panel" className="absolute right-6 top-16 w-80 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden flex flex-col font-sans max-h-[480px]">
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-bold text-slate-800 tracking-tight">🔔 Notificações Ativas</span>
          {notifications.filter(n => n.unread).length > 0 && (
            <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded-full bg-red-100 text-red-600 font-bold">
              {notifications.filter(n => n.unread).length} Novas
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={onMarkAllAsRead}
            className="text-[10px] text-teal-600 hover:text-teal-700 font-bold"
          >
            Lidas
          </button>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-sm font-semibold"
          >
            ×
          </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto divide-y divide-slate-50 select-none">
        {notifications.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">
            Nenhuma notificação recente.
          </div>
        ) : (
          notifications.map((notif) => (
            <div 
              key={notif.id} 
              className={`p-3.5 flex gap-3 transition-colors ${notif.unread ? "bg-amber-50/20" : "hover:bg-slate-50/50"}`}
            >
              <div className={`w-7 h-7 rounded-lg shrink-0 flex items-center justify-center ${getBg(notif.type)}`}>
                {getIcon(notif.type)}
              </div>
              <div className="flex flex-col text-left">
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-[11px] font-bold text-slate-800 ${notif.unread ? "text-slate-900" : "text-slate-700"}`}>
                    {notif.title}
                  </span>
                  <span className="text-[9px] text-slate-400 capitalize font-mono">{notif.time}</span>
                </div>
                <p className="text-[10px] text-slate-500 leading-relaxed mt-0.5 max-w-[210px]">
                  {notif.desc}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

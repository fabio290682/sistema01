import React from "react";
import { 
  BarChart2, 
  Map, 
  Wrench, 
  FileText, 
  Package, 
  Tag, 
  Search, 
  Zap, 
  TrendingUp, 
  Sliders, 
  LogOut 
} from "lucide-react";

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  user: { nome: string; email: string; perfil: string } | null;
  onLogout: () => void;
}

export default function Sidebar({ currentView, onNavigate, user, onLogout }: SidebarProps) {
  const menuItems = [
    { category: "PRINCIPAL", items: [
      { id: "dashboard", label: "Dashboard", icon: BarChart2 },
      { id: "mapa", label: "Mapa de Pontos", icon: Map },
    ]},
    { category: "OPERAÇÃO", items: [
      { id: "ordens", label: "Ordens de Serviço", icon: Wrench },
      { id: "medicao", label: "Medição Empreiteiro", icon: FileText },
      { id: "materiais", label: "Materiais / Garantia", icon: Package },
    ]},
    { category: "INVENTÁRIO", items: [
      { id: "ipcadastro", label: "IPCadastro", icon: Tag },
      { id: "consultas", label: "Consultas Avançadas", icon: Search },
    ]},
    { category: "GESTÃO", items: [
      { id: "consumo", label: "Consumo Energético", icon: Zap },
      { id: "relatorios", label: "Relatórios", icon: TrendingUp },
      { id: "admin", label: "Administração", icon: Sliders },
    ]}
  ];

  // Access Restriction: Filter menu items dynamically according to user profile
  const filteredMenuItems = menuItems.map(group => {
    const allowedItems = group.items.filter(item => {
      const perfil = user?.perfil || "guest";
      
      if (perfil === "tecnico") {
        return item.id === "dashboard" || item.id === "ordens";
      }
      
      if (perfil === "operador") {
        return item.id !== "admin";
      }
      
      // admin profile has all views
      return true;
    });
    
    return {
      ...group,
      items: allowedItems
    };
  }).filter(group => group.items.length > 0);

  return (
    <aside id="sidebar" className="w-64 bg-slate-900 text-slate-100 flex flex-col shrink-0 border-r border-slate-800 font-sans select-none">
      {/* Sidebar Logo Header */}
      <div className="p-5 border-b border-slate-800 flex flex-col gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-teal-500 flex items-center justify-center font-display font-black text-slate-900 text-lg tracking-tight shadow-sm shadow-teal-500/20">
            C
          </div>
          <div>
            <h1 className="text-sm font-display font-bold tracking-wide text-white">CIPEMAC</h1>
            <span className="text-[10px] text-slate-400 font-mono tracking-tight font-medium uppercase">Macapá-AP</span>
          </div>
        </div>
        <div className="text-[10px] leading-relaxed text-slate-400 border-t border-slate-800/60 pt-2 font-light mt-1">
          Companhia de Iluminação Pública, Energia Sustentável e Saneamento
        </div>
      </div>

      {/* Nav groups */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {filteredMenuItems.map((group) => (
          <div key={group.category} className="space-y-1">
            <span className="px-3 text-[10px] font-mono tracking-wider font-semibold text-slate-500 block">
              {group.category}
            </span>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    id={`nav-item-${item.id}`}
                    onClick={() => onNavigate(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 text-left ${
                      isActive 
                        ? "bg-teal-500 text-slate-950 font-semibold shadow-md shadow-teal-500/10" 
                        : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/50"
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-slate-950" : "text-slate-400 group-hover:text-slate-100"}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Sidebar Footer logout */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/40">
        <button
          onClick={onLogout}
          id="btn-logout"
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-500/5 transition-colors text-left"
        >
          <LogOut className="w-4 h-4 text-red-400 shrink-0" />
          <span>Sair do Sistema</span>
        </button>
      </div>
    </aside>
  );
}

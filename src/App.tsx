import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import NotificationPanel from "./components/NotificationPanel";
import DashboardView from "./components/DashboardView";
import MapPointsView from "./components/MapPointsView";
import OrdensServicoView from "./components/OrdensServicoView";
import IPCadastroView from "./components/IPCadastroView";
import MedicaoView from "./components/MedicaoView";
import MateriaisView from "./components/MateriaisView";
import ConsumoView from "./components/ConsumoView";
import ConsultasAvançadasView from "./components/ConsultasAvançadasView";
import RelatoriosView from "./components/RelatoriosView";
import AdminView from "./components/AdminView";
import AIChatBot from "./components/AIChatBot";
import AuthView from "./components/AuthView";
import { OrdemServico, PontoILP, User, LogAuditoria, AppCidadaoSolicitacao, Relatorio } from "./types";
import { Sparkles, X, Check, Eye } from "lucide-react";

export default function App() {
  const [currentView, setCurrentView] = useState("dashboard");
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem("cipemac_user");
    if (savedUser) {
      try {
        return JSON.parse(savedUser) as User;
      } catch {
        return null;
      }
    }
    return null;
  });

  // Database core states
  const [osList, setOsList] = useState<OrdemServico[]>([]);
  const [pontos, setPontos] = useState<PontoILP[]>([]);
  const [usersList, setUsersList] = useState<User[]>([]);
  const [logsList, setLogsList] = useState<LogAuditoria[]>([]);
  const [relatoriosList, setRelatoriosList] = useState<Relatorio[]>([]);
  const [complaintsList, setComplaintsList] = useState<AppCidadaoSolicitacao[]>([
    { os: "OS-2346", dt: "02/03/2026 14:20", loc: "0.021562, -51.082561", ponto: "ILP-MAC-02156", foto: "📸", status: "aberta" },
    { os: "OS-2343", dt: "01/03/2026 09:45", loc: "0.038488, -51.069421", ponto: "ILP-MAC-02164", foto: "📸", status: "concluida" }
  ]);

  // Notifications State representation
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([
    { id: "n1", type: "falha", title: "Nova Falha Recebida", desc: "Instância de Lâmpada Apagada no bairro Buritizal reportada pelo App Cidadão.", time: "10m atrás", unread: true },
    { id: "n2", type: "os", title: "OS Atribuída com Sucesso", desc: "A Ordem de Serviço OS-2347 foi repassada para o técnico de campo João Silva.", time: "42m atrás", unread: true },
    { id: "n3", type: "concluida", title: "Ponto LED Ativado", desc: "Substituição concluída no poste ILP-MAC-01200.", time: "2h atrás", unread: false },
    { id: "n4", type: "garantia", title: "Recall de Fabricante Ativo", desc: "Um equipamento em garantia expirará em breve (Relé Tecnológico Pro).", time: "1d atrás", unread: false },
  ]);

  // Modals state
  const [osModalOpen, setOsModalOpen] = useState(false);
  const [ipModalOpen, setIpModalOpen] = useState(false);
  const [aiChatOpen, setAiChatOpen] = useState(false);

  // Form OS bindings
  const [formPonto, setFormPonto] = useState("");
  const [formTipo, setFormTipo] = useState("Lâmpada Apagada");
  const [formEnd, setFormEnd] = useState("");
  const [formBairro, setFormBairro] = useState("Centro");
  const [formTec, setFormTec] = useState("João Silva");
  const [formPriority, setFormPriority] = useState<"Normal" | "Alta" | "Urgente">("Normal");
  const [formDesc, setFormDesc] = useState("");

  // Form Point IPCadastro bindings
  const [ipEt, setIpEt] = useState("");
  const [ipEnd, setIpEnd] = useState("");
  const [ipBairro, setIpBairro] = useState("Centro");
  const [ipPoste, setIpPoste] = useState("Concreto / Duplo T");
  const [ipAlt, setIpAlt] = useState("11m");
  const [ipLum, setIpLum] = useState("Fechada");
  const [ipBraco, setIpBraco] = useState("Simples");
  const [ipLamp, setIpLamp] = useState<"LED" | "Vapor de Sódio" | "Vapor Metálico">("LED");
  const [ipPot, setIpPot] = useState("100W");
  const [ipLat, setIpLat] = useState("0.038");
  const [ipLng, setIpLng] = useState("-51.06");

  // Fetch initial system states from dynamic Express server
  const loadSystemData = async () => {
    try {
      const token = localStorage.getItem("cipemac_token");
      const headers: HeadersInit = {};
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      // Check current profile authentication
      const userMe = await fetch("/api/auth/me", { headers });
      const meData = await userMe.json();
      
      if (!meData || !meData.user) {
        // Clear state to force authentication if not active
        setUser(null);
        localStorage.removeItem("cipemac_token");
        localStorage.removeItem("cipemac_user");
        return;
      } else {
        setUser(meData.user);
        localStorage.setItem("cipemac_user", JSON.stringify(meData.user));
      }

      // 1. Fetch points
      const pointsRes = await fetch("/api/pontos-ilp", { headers });
      const pointsData = await pointsRes.json();
      if (pointsData && pointsData.items) {
        setPontos(pointsData.items);
      }

      // 2. Fetch OS
      const osRes = await fetch("/api/ordens-servico", { headers });
      const osData = await osRes.json();
      if (osData && osData.items) {
        setOsList(osData.items);
      }

      const usersRes = await fetch("/api/auth/users", { headers });
      const usersData = await usersRes.json();
      if (usersData && usersData.items) {
        setUsersList(usersData.items);
      }

      // 4. Fetch Logs
      const logsRes = await fetch("/api/logs", { headers });
      const logsData = await logsRes.json();
      if (logsData && logsData.items) {
        setLogsList(logsData.items);
      }

      // 5. Fetch Reports History
      const relatoriosRes = await fetch("/api/relatorios", { headers });
      const relatoriosData = await relatoriosRes.json();
      if (relatoriosData && relatoriosData.items) {
        setRelatoriosList(relatoriosData.items);
      }

      // 6. Fetch App Cidadão complaints
      const complaintsRes = await fetch("/api/app-cidadao", { headers });
      if (complaintsRes.ok) {
        const complaintsData = await complaintsRes.json();
        if (complaintsData && complaintsData.items) {
          setComplaintsList(complaintsData.items);
        }
      }
    } catch (err) {
      console.error("Error loading full-stack database logs: ", err);
    }
  };

  useEffect(() => {
    loadSystemData();
  }, []);

  // Access Restriction Safeguard redirect: Enforces route guards programmatically
  useEffect(() => {
    if (user) {
      if (user.perfil === "tecnico" && currentView !== "ordens" && currentView !== "dashboard") {
        setCurrentView("dashboard");
      } else if (user.perfil === "operador" && currentView === "admin") {
        setCurrentView("dashboard");
      }
    }
  }, [user, currentView]);

  const handleToggleNotifications = () => {
    setNotifOpen(!notifOpen);
  };

  const handleMarkAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  // Submit OS to server
  const handleOpenOSModalPreconfigured = (pontoEt: string, endereco: string, bairro: string) => {
    setFormPonto(pontoEt);
    setFormEnd(endereco);
    setFormBairro(bairro);
    setOsModalOpen(true);
  };

  const handleCreateOSSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formEnd.trim() || !formBairro.trim()) return;

    try {
      const response = await fetch("/api/ordens-servico", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tipo: formTipo,
          ponto: formPonto,
          end: formEnd.trim(),
          bairro: formBairro,
          tec: formTec,
          prioridade: formPriority,
          descricao: formDesc.trim(),
          origem: "Gabinete"
        })
      });

      if (response.ok) {
        // Reload points states
        loadSystemData();
        setOsModalOpen(false);

        // Append custom notifications
        const currentOSId = `OS-${2340 + osList.length + 1}`;
        setNotifications(prev => [
          {
            id: `sys-${Date.now()}`,
            type: "os",
            title: "Ordem de Serviço Aberta",
            desc: `Ocorrência de ${formTipo} aberta com sucesso!`,
            time: "Instantes atrás",
            unread: true
          },
          ...prev
        ]);

        // Reset OS form bindings
        setFormPonto("");
        setFormEnd("");
        setFormDesc("");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Submit Point IPCadastro to server
  const handleCreateIPPointSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ipEt.trim() || !ipEnd.trim() || !ipBairro.trim()) return;

    try {
      const response = await fetch("/api/pontos-ilp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          et: ipEt.trim(),
          end: ipEnd.trim(),
          bairro: ipBairro,
          poste: ipPoste,
          alt: ipAlt,
          lum: ipLum,
          braco: ipBraco,
          lamp: ipLamp,
          pot: ipPot,
          lat: Number(ipLat),
          lng: Number(ipLng),
          status: "cadastrado"
        })
      });

      if (response.ok) {
        loadSystemData();
        setIpModalOpen(false);

        setNotifications(prev => [
          {
            id: `sys-${Date.now()}`,
            type: "concluida",
            title: "Novo Ativo Cadastrado",
            desc: `Ponto de rede ${ipEt} georreferenciado e salvo no IPCadastro.`,
            time: "Agora",
            unread: true
          },
          ...prev
        ]);

        // Reset point bindings
        setIpEt("");
        setIpEnd("");
        setIpLat("0.038");
        setIpLng("-51.06");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Update OS status on server
  const handleUpdateOSStatusOnServer = async (id: string, status: 'aberta' | 'andamento' | 'concluida' | 'cancelada') => {
    try {
      const response = await fetch(`/api/ordens-servico/${id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });

      if (response.ok) {
        loadSystemData();
        setNotifications(prev => [
          {
            id: `sys-${Date.now()}`,
            type: "concluida",
            title: "Status Atualizado",
            desc: `O status da fita OS ${id} foi alterado para: ${status.toUpperCase()}.`,
            time: "Agora",
            unread: true
          },
          ...prev
        ]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Register user Admin action
  const handleAddUserAdmin = async (u: any) => {
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(u)
      });
      if (response.ok) {
        loadSystemData();
        setNotifications(prev => [
          {
            id: `sys-${Date.now()}`,
            type: "garantia",
            title: "Usuário Cadastrado",
            desc: `O operador ${u.nome} foi adicionado à escala operacional de faturamento.`,
            time: "Módulos",
            unread: true
          },
          ...prev
        ]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Import simulated KMZ list callback
  const handleImportKMZListSimulated = async (file: File) => {
    try {
      const response = await fetch("/api/import/file", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          content_base64: "MOCK_BASE_64_GEO_COORDINATES_KML_SHAPEFILE_LUMINARY",
          import_type: "kmz"
        })
      });
      if (response.ok) {
        loadSystemData();
        setNotifications(prev => [
          {
            id: `sys-${Date.now()}`,
            type: "concluida",
            title: "KMZ Importado OK",
            desc: `Foram carregadas e geolocalizadas novas luminárias na nuvem da CIPEMAC.`,
            time: "Instante",
            unread: true
          },
          ...prev
        ]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Resolve complaint app mobile
  const handleResolveComplaintApp = async (os: string) => {
    try {
      const res = await fetch(`/api/app-cidadao/${os}/resolver`, {
        method: "POST"
      });
      if (res.ok) {
        await loadSystemData();
        // Also trigger sound/refresh hint
      }
    } catch (err) {
      console.error("Error resolving mobile complaint: ", err);
    }
  };

  if (!user) {
    return (
      <AuthView 
        onLoginSuccess={(loggedInUser, token) => {
          localStorage.setItem("cipemac_token", token);
          localStorage.setItem("cipemac_user", JSON.stringify(loggedInUser));
          setUser(loggedInUser);
          
          // Redirect técnico of field to "ordens" view as default, others to "dashboard"
          if (loggedInUser.perfil === "tecnico") {
            setCurrentView("ordens");
          } else {
            setCurrentView("dashboard");
          }
          
          // Reload all authenticated system data immediately
          setTimeout(() => {
            loadSystemData();
          }, 100);
        }}
      />
    );
  }

  return (
    <div id="main-applet-shell" className="flex h-screen bg-slate-100 overflow-hidden text-slate-800">
      {/* 1. Sidebar Section */}
      <Sidebar 
        currentView={currentView}
        onNavigate={(v) => setCurrentView(v)}
        user={user}
        onLogout={() => {
          localStorage.removeItem("cipemac_token");
          localStorage.removeItem("cipemac_user");
          setUser(null);
        }}
      />

      {/* 2. Primary layout body pane */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <TopBar 
          currentView={currentView}
          user={user}
          unreadCount={notifications.filter(n => n.unread).length}
          onToggleNotifications={handleToggleNotifications}
          onNavigate={(v) => setCurrentView(v)}
        />

        {/* Notif overlays */}
        <NotificationPanel 
          isOpen={notifOpen}
          onClose={() => setNotifOpen(false)}
          notifications={notifications}
          onMarkAllAsRead={handleMarkAllAsRead}
        />

        {/* 3. Main core view switch content panel */}
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {currentView === "dashboard" && (
            <DashboardView 
              stats={{
                total_pontos: pontos.length,
                pontos_ativos: pontos.filter(p => p.status === "cadastrado").length,
                pontos_manutencao: pontos.filter(p => p.status === "manutencao").length,
                os_abertas: osList.filter(o => o.status === "aberta" || o.status === "andamento").length
              }}
              osList={osList}
              onNavigate={(v) => setCurrentView(v)}
              onOpenAiBot={() => setAiChatOpen(true)}
            />
          )}

          {currentView === "mapa" && (
            <MapPointsView 
              pontos={pontos}
              onOpenOSModal={handleOpenOSModalPreconfigured}
            />
          )}

          {currentView === "ordens" && (
            <OrdensServicoView 
              osList={osList}
              onOpenOSModal={() => setOsModalOpen(true)}
              onUpdateStatus={handleUpdateOSStatusOnServer}
            />
          )}

          {currentView === "medicao" && (
            <MedicaoView />
          )}

          {currentView === "materiais" && (
            <MateriaisView />
          )}

          {currentView === "ipcadastro" && (
            <IPCadastroView 
              pontos={pontos}
              onOpenCadastroModal={() => setIpModalOpen(true)}
              onImportKMZ={handleImportKMZListSimulated}
            />
          )}

          {currentView === "consultas" && (
            <ConsultasAvançadasView 
              pontos={pontos}
              osList={osList}
            />
          )}

          {currentView === "consumo" && (
            <ConsumoView pontos={pontos} />
          )}

          {currentView === "relatorios" && (
            <RelatoriosView 
              osList={osList} 
              pontos={pontos}
              user={user}
              relatoriosList={relatoriosList}
              onSaveReport={async (reportPayload) => {
                try {
                  const response = await fetch("/api/relatorios", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(reportPayload)
                  });
                  if (response.ok) {
                    await loadSystemData();
                  }
                } catch (err) {
                  console.error("Error committing report state: ", err);
                }
              }}
              onDeleteReport={async (id) => {
                try {
                  const response = await fetch(`/api/relatorios/${id}`, {
                    method: "DELETE"
                  });
                  if (response.ok) {
                    await loadSystemData();
                  }
                } catch (err) {
                  console.error("Error removing report from database: ", err);
                }
              }}
            />
          )}

          {currentView === "admin" && (
            <AdminView 
              usersList={usersList}
              logsList={logsList}
              complaintsList={complaintsList}
              onAddUser={handleAddUserAdmin}
              onResolveComplaint={handleResolveComplaintApp}
              onOpenOSModal={handleOpenOSModalPreconfigured}
              onRefreshData={loadSystemData}
            />
          )}
        </main>
      </div>

      {/* 4. Conversational floating chat bot widget overlays */}
      <button
        onClick={() => setAiChatOpen(!aiChatOpen)}
        id="btn-trigger-floating-ai"
        className="fixed right-6 bottom-6 z-40 bg-gradient-to-r from-indigo-600 to-teal-500 hover:from-indigo-700 hover:to-teal-600 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-xl shadow-indigo-600/20 cursor-pointer select-none transition-all duration-300 hover:scale-105 active:scale-95"
        title="Falar com Assistente de Campo"
      >
        <Sparkles className="w-6 h-6 animate-pulse" />
      </button>

      <AIChatBot 
        isOpen={aiChatOpen}
        onClose={() => setAiChatOpen(false)}
      />

      {/* MODAL: CREATE ORDER OF SERVICE (+ Abrir OS) */}
      {osModalOpen && (
        <div className="fixed inset-0 bg-slate-950/65 flex items-center justify-center z-50 p-4 font-sans text-left animate-fade-in select-none">
          <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest font-mono">Abrir Ocorrência de Reparo</h3>
              <button onClick={() => setOsModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer text-lg font-bold">×</button>
            </div>

            <form onSubmit={handleCreateOSSubmit} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">ID do Ponto IPCadastro</span>
                  <input 
                    type="text" 
                    placeholder="Ex: ILP-MAC-02156" 
                    value={formPonto}
                    onChange={(e) => setFormPonto(e.target.value)}
                    className="p-2.5 rounded-lg border border-slate-200 text-xs bg-slate-50 focus:bg-white text-slate-700 outline-none font-mono"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">Tipo do Evento</span>
                  <select 
                    value={formTipo}
                    onChange={(e) => setFormTipo(e.target.value)}
                    className="p-2.5 rounded-lg border border-slate-200 text-xs bg-slate-50 font-medium text-slate-600 cursor-pointer outline-none focus:bg-white"
                  >
                    <option>Lâmpada Apagada</option>
                    <option>Ponto Piscando</option>
                    <option>Braço Danificado</option>
                    <option>Poste Danificado</option>
                    <option>Falta de Energia</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">Logradouro / Endereço Completo</span>
                <input 
                  type="text" 
                  required
                  placeholder="Avenida FAB, 1202" 
                  value={formEnd}
                  onChange={(e) => setFormEnd(e.target.value)}
                  className="p-2.5 rounded-lg border border-slate-200 text-xs bg-slate-50 focus:bg-white text-slate-700 outline-none font-semibold focus:ring-1 focus:ring-teal-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">Bairro</span>
                  <select 
                    value={formBairro}
                    onChange={(e) => setFormBairro(e.target.value)}
                    className="p-2.5 rounded-lg border border-slate-200 text-xs bg-slate-50 font-medium text-slate-600 cursor-pointer outline-none focus:bg-white"
                  >
                    <option>Centro</option>
                    <option>Buritizal</option>
                    <option>Jardim Equatorial</option>
                    <option>Perpétuo Socorro</option>
                    <option>Brasil Novo</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">Técnico Encarregado</span>
                  <select 
                    value={formTec}
                    onChange={(e) => setFormTec(e.target.value)}
                    className="p-2.5 rounded-lg border border-slate-200 text-xs bg-slate-50 font-medium text-slate-600 cursor-pointer outline-none"
                  >
                    <option>João Silva</option>
                    <option>Ana Lima</option>
                    <option>Carlos Mendes</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">Prioridade Operacional</span>
                <div className="flex gap-2">
                  {(["Normal", "Alta", "Urgente"] as const).map(prio => (
                    <button
                      key={prio}
                      type="button"
                      onClick={() => setFormPriority(prio)}
                      className={`flex-1 text-xs py-1.5 rounded font-black border transition cursor-pointer ${
                        formPriority === prio 
                          ? prio === "Urgente" 
                            ? "bg-red-50 text-red-650 border-red-200" 
                            : prio === "Alta"
                              ? "bg-orange-50 text-orange-650 border-orange-200"
                              : "bg-teal-50 text-teal-650 border-teal-200"
                          : "bg-slate-50 text-slate-400 border-slate-100"
                      }`}
                    >
                      {prio}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">Detalhamento Técnico Ocorrência</span>
                <textarea 
                  placeholder="Informações adicionais para frentes de campo..." 
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  className="p-2.5 rounded-lg border border-slate-200 text-xs bg-slate-50 focus:bg-white text-slate-700 outline-none h-18 resize-none"
                />
              </div>

              <button 
                type="submit" 
                id="btn-submeter-os-form"
                className="w-full bg-slate-800 hover:bg-slate-950 text-white rounded-xl py-2.5 text-xs font-bold transition cursor-pointer shadow-md"
              >
                Registrar Ordem de Serviço
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD POINT IPCADASTRO (+ Novo Ponto) */}
      {ipModalOpen && (
        <div className="fixed inset-0 bg-slate-950/65 flex items-center justify-center z-50 p-4 font-sans text-left animate-fade-in select-none">
          <div className="bg-white rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest font-mono">Cadastrar Ponto no IPCadastro</h3>
              <button onClick={() => setIpModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer text-lg font-bold">×</button>
            </div>

            <form onSubmit={handleCreateIPPointSubmit} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">Etiqueta ID (Ativo Municipal)</span>
                  <input 
                    type="text" 
                    required
                    placeholder="ILP-MAC-05124" 
                    value={ipEt}
                    onChange={(e) => setIpEt(e.target.value)}
                    className="p-2.5 rounded-lg border border-slate-200 text-xs bg-slate-50 focus:bg-white text-slate-700 outline-none font-mono font-bold"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">Lâmpada / Tecnologia</span>
                  <select 
                    value={ipLamp}
                    onChange={(e) => setIpLamp(e.target.value as any)}
                    className="p-2.5 rounded-lg border border-slate-200 text-xs bg-slate-50 font-medium text-slate-600 cursor-pointer outline-none focus:bg-white"
                  >
                    <option>LED</option>
                    <option>Vapor de Sódio</option>
                    <option>Vapor Metálico</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">Bairro / Setor</span>
                  <select 
                    value={ipBairro}
                    onChange={(e) => setIpBairro(e.target.value)}
                    className="p-2.5 rounded-lg border border-slate-200 text-xs bg-slate-50 font-medium text-slate-600 cursor-pointer outline-none"
                  >
                    <option>Centro</option>
                    <option>Buritizal</option>
                    <option>Jardim Equatorial</option>
                    <option>Perpétuo Socorro</option>
                    <option>Brasil Novo</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">Potência (Watts)</span>
                  <select 
                    value={ipPot}
                    onChange={(e) => setIpPot(e.target.value)}
                    className="p-2.5 rounded-lg border border-slate-200 text-xs bg-slate-50 font-medium text-slate-600 cursor-pointer outline-none"
                  >
                    <option>70W</option>
                    <option>100W</option>
                    <option>150W</option>
                    <option>250W</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">Altura do Poste</span>
                  <select 
                    value={ipAlt}
                    onChange={(e) => setIpAlt(e.target.value)}
                    className="p-2.5 rounded-lg border border-slate-200 text-xs bg-slate-50 font-medium text-slate-600 cursor-pointer outline-none"
                  >
                    <option>7m</option>
                    <option>9m</option>
                    <option>11m</option>
                    <option>12m</option>
                    <option>14m</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">Endereço Confirmatório Apoio</span>
                <input 
                  type="text" 
                  required
                  placeholder="Rua Jovino Dinoá, 1420" 
                  value={ipEnd}
                  onChange={(e) => setIpEnd(e.target.value)}
                  className="p-2.5 rounded-lg border border-slate-200 text-xs bg-slate-50 focus:bg-white text-slate-700 outline-none font-semibold focus:ring-1 focus:ring-teal-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">Poste Tipo</span>
                  <select 
                    value={ipPoste}
                    onChange={(e) => setIpPoste(e.target.value)}
                    className="p-2.5 rounded-lg border border-slate-200 text-xs bg-slate-50 font-medium text-slate-600 cursor-pointer outline-none"
                  >
                    <option>Concreto / Duplo T</option>
                    <option>Concreto / circular</option>
                    <option>Metálico</option>
                    <option>Madeira</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">Suporte Braço</span>
                  <select 
                    value={ipBraco}
                    onChange={(e) => setIpBraco(e.target.value)}
                    className="p-2.5 rounded-lg border border-slate-200 text-xs bg-slate-50 font-medium text-slate-600 cursor-pointer outline-none"
                  >
                    <option>Simples</option>
                    <option>Duplo</option>
                    <option>Ornamental</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">Latitude (Google decimal)</span>
                  <input 
                    type="text" 
                    required
                    value={ipLat}
                    onChange={(e) => setIpLat(e.target.value)}
                    className="p-2.5 rounded-lg border border-slate-200 text-xs bg-slate-50 font-mono text-slate-700 outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">Longitude (Google decimal)</span>
                  <input 
                    type="text" 
                    required
                    value={ipLng}
                    onChange={(e) => setIpLng(e.target.value)}
                    className="p-2.5 rounded-lg border border-slate-200 text-xs bg-slate-50 font-mono text-slate-700 outline-none"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                id="btn-submeter-ponto-form"
                className="w-full bg-slate-800 hover:bg-slate-950 text-white rounded-xl py-2.5 text-xs font-bold transition cursor-pointer shadow-md"
              >
                Salvar Novo Ativo no Cadastro
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

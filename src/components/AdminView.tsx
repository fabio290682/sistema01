import React, { useState } from "react";
import { Sliders, Users, FileClock, Smartphone, Settings, Plus, CheckCircle, ShieldAlert, Trash2, Terminal, Copy, Check, Wifi, Signal, RefreshCw } from "lucide-react";
import { User, LogAuditoria, AppCidadaoSolicitacao } from "../types";

interface AdminViewProps {
  usersList: User[];
  logsList: LogAuditoria[];
  complaintsList: AppCidadaoSolicitacao[];
  onAddUser: (user: Omit<User, "id"> & { senha?: string }) => void;
  onResolveComplaint: (os: string) => void;
  onOpenOSModal: (pontoEt: string, endereco: string, bairro: string) => void;
  onRefreshData?: () => Promise<void>;
}

export default function AdminView({ 
  usersList, 
  logsList, 
  complaintsList, 
  onAddUser, 
  onResolveComplaint,
  onOpenOSModal,
  onRefreshData
}: AdminViewProps) {
  const [activeTab, setActiveTab] = useState<"usuarios" | "logs" | "app" | "config">("usuarios");

  // Mobile Telemetry Simulator States
  const [copied, setCopied] = useState(false);
  const [simPonto, setSimPonto] = useState("ILP-MAC-02156");
  const [simAnomalia, setSimAnomalia] = useState("Lâmpada Apagada");
  const [simLoc, setSimLoc] = useState("0.021562, -51.082561");
  const [simFoto, setSimFoto] = useState("📸");
  const [simIsSending, setSimIsSending] = useState(false);
  const [simStatusText, setSimStatusText] = useState(
    "[SYSTEM] Inicializando Telemetria CIPEMAC...\n[SYSTEM] Aguardando acionamento..."
  );

  const [availablePoints, setAvailablePoints] = useState<any[]>([]);

  React.useEffect(() => {
    fetch("/api/pontos-ilp")
      .then((res) => res.json())
      .then((data) => {
        if (data && data.items) {
          setAvailablePoints(data.items);
          if (data.items.length > 0) {
            setSimPonto(data.items[0].et);
            setSimLoc(`${data.items[0].lat}, ${data.items[0].lng}`);
          }
        }
      })
      .catch((err) => console.error("Erro ao carregar pontos", err));
  }, []);

  const handlePointChange = (et: string) => {
    setSimPonto(et);
    const found = availablePoints.find((p) => p.et === et);
    if (found) {
      setSimLoc(`${found.lat}, ${found.lng}`);
    }
  };

  const handleSimulateSend = async () => {
    setSimIsSending(true);
    setSimStatusText((prev) => prev + `\n[HTTPS POST] Conectando a ${window.location.origin}/api/app-cidadao...`);
    
    try {
      const response = await fetch("/api/app-cidadao", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer cipemac_android_token_2026"
        },
        body: JSON.stringify({
          ponto: simPonto,
          loc: simLoc,
          foto: simFoto,
          status: "aberta"
        })
      });

      if (response.ok) {
        const resData = await response.json();
        setSimStatusText(
          (prev) => prev + `\n[SUCCESS] Status 201 Created!\n[SERVER] ${resData.message}\n` + `[PAYLOAD] ${JSON.stringify(resData.item)}`
        );
        if (onRefreshData) {
          await onRefreshData();
        }
      } else {
        setSimStatusText((prev) => prev + `\n[ERROR] Falha de comunicação. Erro HTTP: ${response.status}`);
      }
    } catch (err) {
      setSimStatusText((prev) => prev + `\n[ERROR] Exceção na rede: ${String(err)}`);
    } finally {
      setSimIsSending(false);
    }
  };

  // Add User State Form
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [perfil, setPerfil] = useState<User["perfil"]>("operador");
  const [senha, setSenha] = useState("");

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim() || !email.trim() || !senha.trim()) return;

    onAddUser({
      nome: nome.trim(),
      email: email.trim(),
      perfil,
      ativo: true,
      ultimo_acesso: undefined,
      senha
    } as any);

    // reset fields
    setNome("");
    setEmail("");
    setSenha("");
  };

  const getPerfilBadgeColor = (perfil: string) => {
    switch (perfil) {
      case "admin": return "bg-red-50 text-red-600 border-red-200";
      case "gestor": return "bg-purple-50 text-purple-600 border-purple-200";
      case "operador": return "bg-sky-50 text-sky-600 border-sky-200";
      default: return "bg-amber-50 text-amber-600 border-amber-200";
    }
  };

  return (
    <div id="page-admin-view" className="space-y-6 font-sans text-left">
      {/* Header Panel info details */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-slate-700 text-white p-5 rounded-2xl flex items-center justify-between shadow-sm select-none">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-slate-100/10 flex items-center justify-center shrink-0">
            <Sliders className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-display font-medium tracking-tight text-white flex items-center gap-1.5">
              <span>Painel Administrativo do Sistema</span>
              <span className="text-[9px] uppercase font-mono bg-red-500/20 text-red-400 font-bold px-1.5 py-0.5 rounded border border-red-500/20">CONFIG CORE</span>
            </h3>
            <p className="text-xs text-slate-300 leading-normal mt-0.5">
              Controle de perfis, auditoria sistêmica de ocorrências diárias, cadastro de equipes e frentes tecnológicas de campo.
            </p>
          </div>
        </div>
      </div>

      {/* Tabs Selectors */}
      <div className="flex items-center gap-1.5 border-b border-slate-200 select-none">
        <button
          onClick={() => setActiveTab("usuarios")}
          className={`px-4 py-2 border-b-2 text-xs font-semibold tracking-wide transition cursor-pointer ${
            activeTab === "usuarios" ? "border-teal-500 text-slate-900" : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          👥 Usuários & Perfis
        </button>
        <button
          onClick={() => setActiveTab("app")}
          className={`px-4 py-2 border-b-2 text-xs font-semibold tracking-wide transition cursor-pointer ${
            activeTab === "app" ? "border-teal-500 text-slate-900" : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          📱 Solicitações App Cidadão
        </button>
        <button
          onClick={() => setActiveTab("logs")}
          className={`px-4 py-2 border-b-2 text-xs font-semibold tracking-wide transition cursor-pointer ${
            activeTab === "logs" ? "border-teal-500 text-slate-900" : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          📜 Log de Auditoria
        </button>
        <button
          onClick={() => setActiveTab("config")}
          className={`px-4 py-2 border-b-2 text-xs font-semibold tracking-wide transition cursor-pointer ${
            activeTab === "config" ? "border-teal-500 text-slate-900" : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          ⚙️ Parâmetros do Core
        </button>
      </div>

      {/* Tab: Users & Roles registry */}
      {activeTab === "usuarios" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Create user form */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1">
              <Plus className="w-4 h-4 text-teal-500" />
              <span>Cadastrar Novo Usuário</span>
            </h4>

            <form onSubmit={handleCreateUser} className="space-y-3">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Nome Completo</label>
                <input
                  type="text"
                  required
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Ex: João Souza de Almeida"
                  className="text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white text-slate-700 outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">E-mail Corporativo</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nome@macapaluz.ap.gov.br"
                  className="text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white text-slate-700 outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Senha Provisória</label>
                <input
                  type="password"
                  required
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="Minimo 6 caracteres"
                  className="text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white text-slate-700 outline-none"
                />
              </div>

              <div className="flex flex-col gap-1 pb-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Perfil de Acesso</label>
                <select
                  value={perfil}
                  onChange={(e) => setPerfil(e.target.value as any)}
                  className="text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50 font-medium text-slate-600 cursor-pointer outline-none focus:bg-white"
                >
                  <option value="admin">Administrador</option>
                  <option value="gestor">Gestor</option>
                  <option value="operador">Operador de Bilhetagem</option>
                  <option value="tecnico">Técnico de Campo</option>
                </select>
              </div>

              <button
                type="submit"
                id="btn-salvar-usuario"
                className="w-full bg-slate-800 hover:bg-slate-900 text-white rounded-lg py-2.5 text-xs font-bold transition cursor-pointer"
              >
                Cadastrar Usuário
              </button>
            </form>
          </div>

          {/* Users grid table */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50/50 text-slate-400 font-mono text-[9px] uppercase tracking-widest border-b border-slate-100">
                    <th className="px-5 py-3 font-bold text-left">Nome Funcionário</th>
                    <th className="px-3 py-3 font-bold text-left">E-mail Corporativo</th>
                    <th className="px-3 py-3 font-bold text-left">Perfil</th>
                    <th className="px-3 py-3 font-bold text-left">Último Acesso</th>
                    <th className="px-4 py-3 font-bold text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {usersList.map((user) => (
                    <tr key={user.id} className="hover:bg-slate-50/10 select-none">
                      <td className="px-5 py-3.5 font-bold text-slate-700">{user.nome}</td>
                      <td className="px-3 py-3.5 text-slate-500 font-medium">{user.email}</td>
                      <td className="px-3 py-3.5">
                        <span className={`text-[10px] px-2 py-0.5 rounded font-bold border ${getPerfilBadgeColor(user.perfil)}`}>
                          {user.perfil === "admin" ? "ADMIN" : user.perfil.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 text-slate-400 font-mono text-[10px]">
                        {user.ultimo_acesso ? new Date(user.ultimo_acesso).toLocaleString("pt-BR") : "Nunca acessou"}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                          user.ativo ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
                        }`}>
                          {user.ativo ? "Ativo" : "Inativo"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab: App citizen requests complains */}
      {activeTab === "app" && (
        <div className="space-y-6">
          <div className="bg-purple-50/50 border border-purple-100 p-4 rounded-xl flex gap-3 text-xs text-left items-center select-none leading-relaxed">
            <div className="w-10 h-10 rounded-full bg-purple-100 shrink-0 flex items-center justify-center text-purple-600">
              <Smartphone className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <h5 className="font-black text-purple-900 tracking-tight text-sm">Integração com Aplicativo Móvel Android</h5>
              <p className="text-slate-600 mt-0.5">
                Os cidadãos avisam sinistros de postes/lâmpadas apagadas pelo aplicativo Android. O sistema recebe as informações via Webhook seguro no formato JSON e renderiza na plataforma CIPEMAC para despacho de equipes de vistoria.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
            {/* Left Side: Documentation & Active Webhook URL */}
            <div className="xl:col-span-2 space-y-6">
              {/* Webhook credentials panel */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 text-left">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Terminal className="text-teal-500 w-4.5 h-4.5" />
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Configuração do Webhook Receptor Android</h4>
                  </div>
                  <span className="text-[9px] uppercase tracking-wider font-mono bg-emerald-50 text-emerald-600 border border-emerald-200 font-bold px-1.5 py-0.5 rounded">
                    Ativo (HTTPS)
                  </span>
                </div>

                <div className="space-y-3.5 text-xs">
                  <p className="text-slate-500 leading-normal">
                    Associe o endpoint receptor de telemetria abaixo no painel administrativo do seu aplicativo Android para receber solicitações instantâneas:
                  </p>

                  <div className="flex items-center gap-2">
                    <div className="flex-1 font-mono text-[11px] bg-slate-50 border border-slate-200 p-2.5 rounded-lg text-slate-605 select-all font-semibold break-all text-slate-705">
                      {window.location.origin}/api/app-cidadao
                    </div>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(`${window.location.origin}/api/app-cidadao`);
                        setCopied(true);
                        setTimeout(() => setCopied(false), 2000);
                      }}
                      className="p-2.5 bg-slate-105 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-200 transition rounded-lg cursor-pointer flex items-center justify-center shrink-0"
                      title="Copiar URL"
                    >
                      {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                    <div className="bg-slate-50 border border-slate-100 p-3 rounded-lg space-y-1.5 leading-relaxed">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider font-mono">Headers de Autenticação</span>
                      <p className="text-[11px] font-mono text-slate-600 font-medium">
                        Content-Type: <span className="text-teal-600 font-bold">application/json</span>
                        <br />
                        Authorization: <span className="text-teal-600 font-bold font-mono">Bearer cipemac_android_token_2026</span>
                      </p>
                    </div>

                    <div className="bg-slate-50 border border-slate-100 p-3 rounded-lg space-y-1.5 leading-relaxed">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider font-mono">Dispositivos Vinculados</span>
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                        <span className="flex items-center gap-1"><Wifi className="w-3 h-3 text-teal-500 animate-pulse" /> Motorola Edge 40</span>
                        <span className="text-emerald-600 font-bold">Online</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                        <span className="flex items-center gap-1"><Wifi className="w-3 h-3 text-teal-500 animate-pulse" /> Samsung Galaxy S24</span>
                        <span className="text-emerald-600 font-bold">Online</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider font-mono">Esquema da Payload (JSON POST Body)</span>
                    <pre className="font-mono text-[10px] leading-relaxed text-slate-300 p-4 rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto text-left py-2.5">
{`{
  "ponto": "ILP-MAC-02156",
  "loc": "0.021562, -51.082561",
  "foto": "📸",
  "status": "aberta"
}`}
                    </pre>
                  </div>
                </div>
              </div>

              {/* Citizen complaints list */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm space-y-2 text-left">
                <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Pedidos de Socorro Recebidos em Tempo Real</h4>
                  <span className="text-[10px] text-slate-450 font-mono font-bold bg-slate-50 px-2.5 py-0.5 rounded border border-slate-100 text-slate-500">
                    Total: {complaintsList.length}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-slate-50/50 text-slate-400 font-mono text-[9px] uppercase tracking-widest border-b border-slate-105">
                        <th className="px-5 py-3 font-bold text-left">OS Gerada</th>
                        <th className="px-3 py-3 font-bold text-left">Data de Envio</th>
                        <th className="px-3 py-3 font-bold text-left font-mono">Localização GPS</th>
                        <th className="px-3 py-3 font-bold text-left">Etiqueta de IP</th>
                        <th className="px-3 py-3 font-bold text-center">Foto Anexo</th>
                        <th className="px-3 py-3 font-bold text-left">Status</th>
                        <th className="px-5 py-3 font-bold text-center">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {complaintsList.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-5 py-8 text-center text-slate-400 font-medium">
                            Nenhuma solicitação recebida da API Android até o momento.
                          </td>
                        </tr>
                      ) : (
                        complaintsList.map((c) => (
                          <tr key={c.os} className="hover:bg-slate-50/10">
                            <td className="px-5 py-3.5 font-bold font-mono text-indigo-600">{c.os}</td>
                            <td className="px-3 py-3.5 text-slate-500 font-semibold">{c.dt}</td>
                            <td className="px-3 py-3.5 font-mono text-slate-650 font-medium">{c.loc}</td>
                            <td className="px-3 py-3.5 font-mono font-bold text-slate-700">
                              <span className="bg-indigo-50/50 border border-indigo-120 text-indigo-700 px-1.5 py-0.5 rounded text-[11px] font-mono">
                                {c.ponto}
                              </span>
                            </td>
                            <td className="px-3 py-3.5 text-center text-lg">{c.foto}</td>
                            <td className="px-3 py-3.5">
                              <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wide border ${
                                c.status === "concluida" 
                                  ? "bg-emerald-50 text-emerald-600 border-emerald-100" 
                                  : c.status === "andamento"
                                    ? "bg-sky-50 text-sky-600 border-sky-100"
                                    : "bg-purple-50 text-purple-600 border-purple-100 animate-pulse"
                              }`}>
                                {c.status}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-center">
                              {c.status === "aberta" ? (
                                <div className="flex items-center justify-center gap-2">
                                  <button
                                    onClick={() => {
                                      onResolveComplaint(c.os);
                                      onOpenOSModal(c.ponto, `Localização GPS Estimada: ${c.loc}`, "Buritizal");
                                    }}
                                    className="text-[10px] bg-purple-600 hover:bg-purple-700 text-white font-bold px-3 py-1.5 rounded transition cursor-pointer shadow-sm"
                                  >
                                    🔑 Gerar OS
                                  </button>
                                  <button
                                    onClick={() => onResolveComplaint(c.os)}
                                    className="text-[10px] text-slate-400 hover:text-slate-600 font-semibold px-2 py-1 cursor-pointer"
                                  >
                                    Glosar
                                  </button>
                                </div>
                              ) : (
                                <span className="text-[11px] text-slate-400 font-medium">Resolvido ✔</span>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Right Side: Sleek Interactive Simulated Android Smartphone Receiver */}
            <div className="xl:col-span-1">
              <div className="bg-slate-900 text-white border border-slate-800 rounded-3xl p-5 shadow-xl relative overflow-hidden select-none">
                {/* Speaker & Camera top notch */}
                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-32 h-4 bg-slate-950 rounded-full flex items-center justify-between px-4">
                  <div className="w-1.5 h-1.5 bg-slate-800 rounded-full"></div>
                  <div className="w-14 h-1 bg-slate-800 rounded-full"></div>
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping"></div>
                </div>

                <div className="mt-4 border-b border-slate-800 pb-3 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-slate-400 text-[10px] tracking-wide font-mono">
                    <Signal className="w-3 h-3 text-indigo-400" />
                    <span>CIPEMAC MOBILE</span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-bold bg-slate-800/80 px-2 py-0.5 rounded font-mono">
                    v2.4.1 (Android)
                  </div>
                </div>

                <div className="pt-4 space-y-4 text-left">
                  <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800 text-left">
                    <h5 className="text-[11px] font-bold text-slate-300 uppercase tracking-wide">Testar Receptor Móvel</h5>
                    <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                      Preencha os campos abaixo para simular um envio real partindo do App Android do Cidadão e veja a plataforma processar o chamado!
                    </p>
                  </div>

                  <div className="space-y-3.5 text-left text-xs font-semibold">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Ponto Luminoso Identificado</span>
                      <select
                        value={simPonto}
                        onChange={(e) => handlePointChange(e.target.value)}
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-800 bg-slate-950 text-slate-200 outline-none cursor-pointer focus:border-indigo-500"
                      >
                        {availablePoints.map((item) => (
                          <option key={item.et} value={item.et} className="bg-slate-900 text-slate-200">
                            {item.et} — {item.bairro} ({item.end})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Tipo do Defeito</span>
                      <select
                        value={simAnomalia}
                        onChange={(e) => setSimAnomalia(e.target.value)}
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-800 bg-slate-950 text-slate-200 outline-none cursor-pointer focus:border-indigo-500"
                      >
                        <option>Lâmpada Apagada</option>
                        <option>Lâmpada Piscando (Curto)</option>
                        <option>Poste Danificado / Quebrado</option>
                        <option>Fiação Exposta de Alta Tensão</option>
                        <option>Vandalismo / Braço Torto</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Coordenadas de Envio (GPS)</span>
                      <input
                        type="text"
                        value={simLoc}
                        onChange={(e) => setSimLoc(e.target.value)}
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-800 bg-slate-950 text-slate-200 font-mono outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Evidência Fotográfica</span>
                      <div className="grid grid-cols-4 gap-2">
                        {[
                          { emoji: "📸", label: "Geral" },
                          { emoji: "💡", label: "Apagada" },
                          { emoji: "🌩️", label: "Poste" },
                          { emoji: "🔌", label: "Curto" },
                        ].map((v) => (
                          <button
                            key={v.emoji}
                            onClick={() => setSimFoto(v.emoji)}
                            className={`p-2 rounded-lg border text-base flex flex-col items-center justify-center transition cursor-pointer ${
                              simFoto === v.emoji 
                                ? "bg-indigo-500/20 border-indigo-500 text-white" 
                                : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                            }`}
                          >
                            <span>{v.emoji}</span>
                            <span className="text-[8px] mt-1 text-slate-400 uppercase font-mono font-semibold tracking-tight">{v.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleSimulateSend}
                    disabled={simIsSending}
                    className="w-full mt-4 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-sans text-xs font-bold py-3 rounded-xl transition cursor-pointer select-none flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/10 uppercase"
                  >
                    {simIsSending ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Espere, transmitindo HTTPS...</span>
                      </>
                    ) : (
                      <>
                        <Smartphone className="w-4 h-4" />
                        <span>Disparar Chamado Android (POST)</span>
                      </>
                    )}
                  </button>

                  <div className="pt-2 text-left">
                    <span className="text-[9px] uppercase font-bold text-slate-500 block tracking-wider font-mono">
                      Console Logs Telemetria (Android OS)
                    </span>
                    <div className="mt-1 bg-black rounded-lg p-2.5 text-[10px] font-mono leading-normal text-teal-400 select-all whitespace-pre-wrap max-h-[140px] overflow-y-auto">
                      {simStatusText}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: System audit logs */}
      {activeTab === "logs" && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between select-none">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Trilhas de Auditoria Sistêmica (Registro de Atividades)</h4>
            <span className="text-[10px] text-slate-400 font-bold bg-slate-50 px-2 py-0.5 rounded font-mono">
              CIPEMAC ATIVIDADES
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs font-sans">
              <thead>
                <tr className="bg-slate-50/50 text-slate-400 font-mono text-[9px] uppercase tracking-widest border-b border-slate-100">
                  <th className="px-5 py-3 font-bold text-left">Data / Hora</th>
                  <th className="px-3 py-3 font-bold text-left">Operador</th>
                  <th className="px-3 py-3 font-bold text-left">Perfil</th>
                  <th className="px-3 py-3 font-bold text-left">Ação Executada</th>
                  <th className="px-3 py-3 font-bold text-left">Módulo</th>
                  <th className="px-5 py-3 font-bold text-left">Detalhamento Técnico</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium select-none">
                {logsList.map((log, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/20">
                    <td className="px-5 py-3.5 font-mono text-slate-400 text-[10px]">{log.dt}</td>
                    <td className="px-3 py-3.5 text-slate-700 font-bold">{log.user}</td>
                    <td className="px-3 py-3.5 font-mono text-slate-400">{log.perfil.toUpperCase()}</td>
                    <td className="px-3 py-3.5 text-slate-800 font-semibold">{log.acao}</td>
                    <td className="px-3 py-3.5">
                      <span className="text-[10px] font-bold text-teal-600 font-mono bg-teal-50 px-2 py-0.5 rounded">
                        {log.modulo}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 leading-normal font-medium text-[11px] max-w-sm truncate" title={log.det}>
                      {log.det}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: System configuration */}
      {activeTab === "config" && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4 max-w-2xl text-left select-none">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2">
            Parâmetros de Integração de Sistemas
          </h4>

          <div className="grid grid-cols-2 gap-4 text-xs font-medium">
            <div className="flex flex-col gap-1">
              <span className="text-slate-400">UF do Estado</span>
              <input className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 max-w-xs font-bold" value="AP" disabled />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-slate-400">Responsável de Engenharia</span>
              <input className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 max-w-xs font-bold" value="Carlos Alberto Reis Mendes" disabled />
            </div>
          </div>
          <div className="bg-slate-50 rounded-lg p-3 text-xs leading-relaxed text-slate-400">
            · Conexões do Amapá configuradas na porta padrão IP <strong>:3000</strong>.
            <br />
            · Integrações de KML estruturadas em georreferenciamento de dupla aproximação decimal.
          </div>
        </div>
      )}
    </div>
  );
}

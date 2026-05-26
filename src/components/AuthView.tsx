import React, { useState } from "react";
import { ShieldAlert, Key, Mail, User, UserCheck, Eye, EyeOff, Sparkles, Smartphone, ArrowRight, ShieldCheck } from "lucide-react";
import { User as UserType } from "../types";

interface AuthViewProps {
  onLoginSuccess: (user: UserType, token: string) => void;
}

export default function AuthView({ onLoginSuccess }: AuthViewProps) {
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");
  
  // Login fields
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  
  // Register fields
  const [regNome, setRegNome] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regPerfil, setRegPerfil] = useState<"admin" | "operador" | "tecnico">("operador");
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Interface flags
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword.trim()) {
      setErrorMsg("Por favor, preencha todos os campos obrigatórios.");
      return;
    }

    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginEmail.trim(),
          senha: loginPassword
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMsg(data.message || "E-mail ou senha incorretos.");
      } else {
        setSuccessMsg(`Bem-vindo de volta, ${data.user.nome}!`);
        // Slight timeout for transition effect
        setTimeout(() => {
          onLoginSuccess(data.user, data.token);
        }, 800);
      }
    } catch (err) {
      setErrorMsg("Erro de comunicação com o servidor. Verifique sua conexão.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regNome.trim() || !regEmail.trim() || !regPassword.trim()) {
      setErrorMsg("Preencha todos os campos para cadastrar o novo usuário.");
      return;
    }

    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: regNome.trim(),
          email: regEmail.trim(),
          senha: regPassword,
          perfil: regPerfil,
          ativo: true
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMsg(data.message || "Ocorreu um erro ao registrar.");
      } else {
        setSuccessMsg("Usuário registrado com sucesso na base CIPEMAC!");
        
        // Auto-login registered user for smooth experience
        try {
          const loginRes = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: regEmail.trim(),
              senha: regPassword
            })
          });
          
          if (loginRes.ok) {
            const loginData = await loginRes.json();
            setTimeout(() => {
              onLoginSuccess(loginData.user, loginData.token);
            }, 1050);
          } else {
            // Revert back block to login tab
            setActiveTab("login");
            setLoginEmail(regEmail);
            setLoginPassword("");
          }
        } catch {
          // Fallback to login state
          setActiveTab("login");
          setLoginEmail(regEmail);
        }
      }
    } catch (err) {
      setErrorMsg("Erro de comunicação ao se cadastrar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  // Pre-fill helper credentials
  const handleUseDemo = (email: string, pass: string) => {
    setLoginEmail(email);
    setLoginPassword(pass);
    setActiveTab("login");
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 relative overflow-hidden font-sans select-none">
      {/* Abstract Tech-Radar Rings Canvas Graphic decoration */}
      <div className="absolute inset-x-0 top-0 h-full w-full opacity-10 pointer-events-none z-0">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" className="stroke-slate-100 stroke-[1]">
          <circle cx="50%" cy="50%" r="200" fill="none" strokeDasharray="5 5" />
          <circle cx="50%" cy="50%" r="350" fill="none" strokeDasharray="3 3" />
          <circle cx="50%" cy="50%" r="500" fill="none" strokeDasharray="2 2" />
          <line x1="0" y1="50%" x2="100%" y2="50%" />
          <line x1="50%" y1="0" x2="50%" y2="100%" />
        </svg>
      </div>

      <div className="absolute top-10 flex items-center gap-2 z-10">
        <div className="w-10 h-10 rounded-xl bg-teal-500 flex items-center justify-center font-display font-black text-slate-950 text-xl tracking-tight shadow-lg shadow-teal-500/20">
          C
        </div>
        <div className="text-left">
          <h1 className="text-base font-bold tracking-wider text-white">CIPEMAC</h1>
          <span className="text-[10px] text-slate-400 font-mono tracking-tight font-medium uppercase">Governo do Amapa</span>
        </div>
      </div>

      <div className="w-full max-w-md bg-slate-900/90 border border-slate-800/80 rounded-2xl p-6 md:p-8 shadow-2xl relative z-10 backdrop-blur-md">
        {/* Card Title */}
        <div className="text-center space-y-2 mb-6">
          <h2 className="text-xl font-black text-white tracking-tight">
            {activeTab === "login" ? "Acesso ao Sistema" : "Cadastro Operacional"}
          </h2>
          <p className="text-xs text-slate-400 leading-normal max-w-xs mx-auto">
            {activeTab === "login" 
              ? "Autentique-se com sua credencial administrativa para acessar a malha urbana de Macapá." 
              : "Cadastre-se na rede para receber ordens de serviço, inspecionar pontos e faturar medições."}
          </p>
        </div>

        {/* Tab Selector buttons */}
        <div className="grid grid-cols-2 bg-slate-950 p-1 rounded-xl border border-slate-800 mb-6">
          <button
            onClick={() => {
              setActiveTab("login");
              setErrorMsg("");
              setSuccessMsg("");
            }}
            className={`py-2 text-[11px] font-bold rounded-lg uppercase tracking-wider transition ${
              activeTab === "login" 
                ? "bg-slate-800 text-teal-400 font-extrabold shadow-sm" 
                : "text-slate-400 hover:text-slate-200 cursor-pointer"
            }`}
          >
            Entrar
          </button>
          <button
            onClick={() => {
              setActiveTab("register");
              setErrorMsg("");
              setSuccessMsg("");
            }}
            className={`py-2 text-[11px] font-bold rounded-lg uppercase tracking-wider transition ${
              activeTab === "register" 
                ? "bg-slate-800 text-teal-400 font-extrabold shadow-sm" 
                : "text-slate-400 hover:text-slate-200 cursor-pointer"
            }`}
          >
            Cadastrar
          </button>
        </div>

        {/* Dynamic Alerts */}
        {errorMsg && (
          <div className="mb-5 bg-red-500/10 border border-red-500/30 p-3 rounded-lg flex gap-2.5 items-start text-left text-[11px] text-red-400">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="font-medium leading-relaxed">{errorMsg}</div>
          </div>
        )}

        {successMsg && (
          <div className="mb-5 bg-emerald-500/10 border border-emerald-500/30 p-3 rounded-lg flex gap-2.5 items-start text-left text-[11px] text-emerald-400">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 animate-bounce" />
            <div className="font-semibold leading-relaxed">{successMsg}</div>
          </div>
        )}

        {/* LOGIN FORM */}
        {activeTab === "login" ? (
          <form onSubmit={handleLogin} className="space-y-4 text-left">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">E-mail Corporativo</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center text-slate-500">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="exemplo@macapaluz.local"
                  className="w-full text-xs pl-9 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 outline-none focus:border-teal-500 transition font-medium"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Senha de Segurança</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center text-slate-500">
                  <Key className="w-4 h-4" />
                </span>
                <input
                  type={showLoginPassword ? "text" : "password"}
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full text-xs pl-9 pr-10 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 outline-none focus:border-teal-500 transition font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                  className="absolute inset-y-0 right-3 flex items-center text-slate-500 hover:text-slate-300"
                >
                  {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 bg-teal-500 hover:bg-teal-400 active:bg-teal-600 text-slate-950 font-bold text-xs py-3 rounded-xl transition cursor-pointer select-none flex items-center justify-center gap-2 uppercase tracking-wider"
            >
              {loading ? (
                <span>Autenticando...</span>
              ) : (
                <>
                  <span>Entrar no CIPEMAC</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        ) : (
          /* REGISTRATION FORM */
          <form onSubmit={handleRegister} className="space-y-4 text-left">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Nome Completo</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center text-slate-500">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  value={regNome}
                  onChange={(e) => setRegNome(e.target.value)}
                  placeholder="Carlos Alberto Ferreira"
                  className="w-full text-xs pl-9 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 outline-none focus:border-teal-500 transition font-medium"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">E-mail Corporativo</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center text-slate-500">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="colaborador@macapaluz.ap.gov.br"
                  className="w-full text-xs pl-9 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 outline-none focus:border-teal-500 transition font-medium"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Nível de Acesso (Restrições)</label>
                <select
                  value={regPerfil}
                  onChange={(e) => setRegPerfil(e.target.value as any)}
                  className="w-full text-xs p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 outline-none focus:border-teal-500 cursor-pointer text-left font-sans font-semibold"
                >
                  <option value="admin" className="text-slate-200 bg-slate-900">Administrador (Acesso Irrestrito)</option>
                  <option value="operador" className="text-slate-200 bg-slate-900">Operador (Restringe Gestão)</option>
                  <option value="tecnico" className="text-slate-200 bg-slate-900">Técnico de Campo (Restringe Inventário/Gestão)</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Senha de Acesso</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center text-slate-500">
                  <Key className="w-4 h-4" />
                </span>
                <input
                  type={showRegPassword ? "text" : "password"}
                  required
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Criar nova senha forte"
                  className="w-full text-xs pl-9 pr-10 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 outline-none focus:border-teal-500 transition font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowRegPassword(!showRegPassword)}
                  className="absolute inset-y-0 right-3 flex items-center text-slate-500 hover:text-slate-300"
                >
                  {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 bg-teal-500 hover:bg-teal-400 active:bg-teal-600 text-slate-950 font-bold text-xs py-3 rounded-xl transition cursor-pointer select-none flex items-center justify-center gap-2 uppercase tracking-wider"
            >
              {loading ? (
                <span>Salvando registro...</span>
              ) : (
                <>
                  <span>Registrar no Sistema</span>
                  <UserCheck className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Fast Account Switch Sandbox Assist */}
        <div className="mt-6 pt-5 border-t border-slate-800 text-left">
          <span className="text-[9px] font-bold text-slate-500 font-mono tracking-wider uppercase block mb-2 text-center">
            Acesso Rápido de Homologação (CIPEMAC)
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              onClick={() => handleUseDemo("admin@macapaluz.local", "Admin@123")}
              className="p-1 px-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-850 border-slate-800 text-[10px] text-slate-300 font-semibold rounded-lg truncate text-center cursor-pointer"
              title="Admin Carlos"
            >
              👑 Admin
            </button>
            <button
              onClick={() => handleUseDemo("ana.ferreira@macapaluz.ap.gov.br", "User@123")}
              className="p-1 px-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-850 border-slate-800 text-[10px] text-slate-300 font-semibold rounded-lg truncate text-center cursor-pointer"
              title="Operador Ana"
            >
              💻 Operador
            </button>
            <button
              onClick={() => handleUseDemo("joao.silva@macapaluz.ap.gov.br", "User@123")}
              className="p-1 px-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-850 border-slate-800 text-[10px] text-slate-300 font-semibold rounded-lg truncate text-center cursor-pointer"
              title="Técnico João"
            >
              🔧 Técnico
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 text-center text-[10px] text-slate-550 text-slate-600 max-w-xs leading-relaxed z-10">
        CIPEMAC AP v3.8 — Sistema de Gestão para Iluminação Pública de Macapá.
        <br />
        Suporte Operacional: <span className="text-teal-500">cipemac@macapa.ap.gov.br</span>
      </div>
    </div>
  );
}

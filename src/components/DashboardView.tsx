import React, { useState, useEffect } from "react";
import { AlertTriangle, Wrench, CheckCircle, Lightbulb, TrendingUp, Sparkles, MapPin, Smartphone, Navigation, Radio, Compass, Wifi, RefreshCw, Battery, Activity, ChevronRight } from "lucide-react";
import { OrdemServico } from "../types";

interface DashboardViewProps {
  stats: {
    total_pontos: number;
    pontos_ativos: number;
    pontos_manutencao: number;
    os_abertas: number;
  };
  osList: OrdemServico[];
  onNavigate: (view: string) => void;
  onOpenAiBot: () => void;
}

export default function DashboardView({ stats, osList, onNavigate, onOpenAiBot }: DashboardViewProps) {
  // Mobile dispatch teams tracking state
  const [selectedTeamId, setSelectedTeamId] = useState<string>("EQ-ALPHA");
  const [teams, setTeams] = useState([
    {
      id: "EQ-ALPHA",
      nome: "Equipe Alpha",
      device: "Motorola Edge 40 (FISCAL-01)",
      tecnico: "Marcelo Silveira",
      lat: 0.038488,
      lng: -51.069421,
      osId: "OS-2343",
      bateria: 84,
      sinal: "Excelente",
      status: "Em Atendimento",
      color: "text-emerald-500",
      bulletColor: "#10b981",
      posOffset: { x: 140, y: 70 }
    },
    {
      id: "EQ-BETA",
      nome: "Equipe Beta",
      device: "Samsung Galaxy S24 (FISCAL-02)",
      tecnico: "Robson Costa",
      lat: 0.021562,
      lng: -51.082561,
      osId: "OS-2346",
      bateria: 79,
      sinal: "Excelente",
      status: "Deslocando",
      color: "text-indigo-500",
      bulletColor: "#6366f1",
      posOffset: { x: 70, y: 130 }
    },
    {
      id: "EQ-GAMA",
      nome: "Equipe Gama",
      device: "Xiaomi Redmi 12 (FISCAL-03)",
      tecnico: "Juliana Neves",
      lat: 0.029812,
      lng: -51.075419,
      osId: "Nenhuma",
      bateria: 92,
      sinal: "Instável",
      status: "Disponível",
      color: "text-amber-500",
      bulletColor: "#f59e0b",
      posOffset: { x: 230, y: 100 }
    }
  ]);

  const [telemetryLogs, setTelemetryLogs] = useState<string[]>([
    "[GPS] Conexão estabelecida com Android API Receptor",
    "[EQ-ALPHA] Status atualizado para Em Atendimento na OS-2343",
    "[EQ-BETA] Dispositivo registrou bateria a 79% (Carregando em trânsito)",
    "[EQ-GAMA] Transmissão GPS estável - Buritizal / Macapá",
  ]);

  // Periodic simulated real-time movement (GPS walk)
  useEffect(() => {
    const interval = setInterval(() => {
      setTeams(prevTeams => 
        prevTeams.map(team => {
          if (team.status === "Disponível") {
            // Randomly fluctuate battery very rarely
            return {
              ...team,
              bateria: Math.max(10, Math.min(100, team.bateria + (Math.random() > 0.85 ? -1 : 0)))
            };
          }

          // Move coordinates by very small micro-step to simulate real movement
          const latDelta = (Math.random() - 0.5) * 0.00015;
          const lngDelta = (Math.random() - 0.5) * 0.00015;
          const nextLat = team.lat + latDelta;
          const nextLng = team.lng + lngDelta;

          // Also jitter the visualization pixel offsets slightly on the radar schematic map
          const xDelta = (Math.random() - 0.5) * 2;
          const yDelta = (Math.random() - 0.5) * 2;
          const nextX = Math.max(30, Math.min(310, team.posOffset.x + xDelta));
          const nextY = Math.max(30, Math.min(170, team.posOffset.y + yDelta));

          // Occasionally log telemetry
          if (Math.random() > 0.7) {
            const timeStr = new Date().toLocaleTimeString("pt-BR", { hour12: false });
            const actions = [
              `[${team.id}] Packet TX - Vel: ${(10 + Math.floor(Math.random() * 40))} km/h`,
              `[${team.id}] Ping GPS recebido lat: ${nextLat.toFixed(6)}, lng: ${nextLng.toFixed(6)}`,
              `[${team.id}] Sinal rede móvel: ${team.sinal} (${Math.floor(Math.random() * 20 + 30)}ms latency)`,
            ];
            const logMsg = `${timeStr} ${actions[Math.floor(Math.random() * actions.length)]}`;
            setTelemetryLogs(logs => [logMsg, ...logs.slice(0, 50)]);
          }

          return {
            ...team,
            lat: nextLat,
            lng: nextLng,
            posOffset: { x: nextX, y: nextY },
            bateria: Math.max(10, Math.min(100, team.bateria + (Math.random() > 0.9 ? -1 : 0)))
          };
        })
      );
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  // Monthly statistics data chart
  const monthlyData = [
    { label: "Jan", val: 19, bg: "bg-emerald-500" },
    { label: "Fev", val: 21, bg: "bg-teal-500" },
    { label: "Mar", val: 28, bg: "bg-amber-500" },
    { label: "Abr", val: 35, bg: "bg-red-500" },
    { label: "Mai", val: 22, bg: "bg-teal-500" },
    { label: "Jun", val: 40, bg: "bg-red-500" },
    { label: "Jul", val: 18, bg: "bg-teal-500" },
    { label: "Ago", val: 33, bg: "bg-amber-400" },
    { label: "Set", val: 27, bg: "bg-teal-500" },
    { label: "Out", val: 45, bg: "bg-red-500" },
    { label: "Nov", val: 31, bg: "bg-amber-500" },
    { label: "Dez", val: 24, bg: "bg-teal-500" }
  ];

  // District statistics data chart
  const bairroData = [
    { name: "Centro", val: 45, led: 72 },
    { name: "Buritizal", val: 38, led: 58 },
    { name: "Jardim Eq.", val: 52, led: 85 },
    { name: "P. Socorro", val: 29, led: 61 },
    { name: "S. Rita", val: 41, led: 45 },
    { name: "Congós", val: 33, led: 78 }
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "aberta": return <span className="bg-amber-50 text-amber-600 font-bold border border-amber-200/50 text-[10px] uppercase font-mono px-2 py-0.5 rounded-full">Aberta</span>;
      case "andamento": return <span className="bg-sky-50 text-sky-600 font-bold border border-sky-200/50 text-[10px] uppercase font-mono px-2 py-0.5 rounded-full">Em Andamento</span>;
      default: return <span className="bg-emerald-50 text-emerald-600 font-bold border border-emerald-200/50 text-[10px] uppercase font-mono px-2 py-0.5 rounded-full">Concluída</span>;
    }
  };

  const selectedTeamDetails = teams.find(t => t.id === selectedTeamId) || teams[0];

  return (
    <div id="page-dashboard-view" className="space-y-6 font-sans select-none">
      {/* AI Assistant Welcome Card Banner */}
      <div id="ai-banner" className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/20 text-white p-5 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-lg shadow-indigo-950/20">
        <div className="flex items-center gap-4 text-left">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-500 to-teal-400 flex items-center justify-center shrink-0 shadow-md shadow-indigo-500/10">
            <Sparkles className="w-6 h-6 text-white animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-display font-medium tracking-tight text-white flex items-center gap-2">
              <span>MacapáLuz AI Assistant</span>
              <span className="text-[9px] uppercase font-mono bg-indigo-500/30 text-indigo-300 font-black px-1.5 py-0.5 rounded border border-indigo-400/20 tracking-wider">COGNITIVO</span>
            </h3>
            <p className="text-xs text-indigo-200/80 leading-relaxed mt-0.5 max-w-xl">
              Consulte nossa Inteligência Artificial integrada para auditar perdas energéticas, solicitar diagnósticos de ordens de serviço ou calcular ROI de substituições LED em segundos.
            </p>
          </div>
        </div>
        <button
          onClick={onOpenAiBot}
          id="btn-open-ai-banner"
          className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-teal-500 hover:from-indigo-600 hover:to-teal-600 text-slate-950 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer shadow-md shadow-teal-500/10"
        >
          <span>Falar com Assistente</span>
        </button>
      </div>

      {/* KPI Stats Grid cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="bg-white border border-slate-200 p-4 rounded-xl flex items-center gap-4 hover:shadow-md transition shadow-sm text-left">
          <div className="w-11 h-11 rounded-lg bg-red-50 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5 text-red-500" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Falhas Registradas</span>
            <h4 className="text-xl font-display font-black text-slate-800 tracking-tight mt-0.5">
              {stats.os_abertas + 8}
            </h4>
            <span className="text-[10px] text-red-500 font-medium">↑ 12% vs mês anterior</span>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-white border border-slate-200 p-4 rounded-xl flex items-center gap-4 hover:shadow-md transition shadow-sm text-left">
          <div className="w-11 h-11 rounded-lg bg-amber-50 flex items-center justify-center shrink-0">
            <Wrench className="w-5 h-5 text-amber-500" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Em Manutenção</span>
            <h4 className="text-xl font-display font-black text-slate-800 tracking-tight mt-0.5">
              {stats.pontos_manutencao}
            </h4>
            <span className="text-[10px] text-amber-500 font-medium">{stats.os_abertas} Ordens em andamento</span>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-white border border-slate-200 p-4 rounded-xl flex items-center gap-4 hover:shadow-md transition shadow-sm text-left">
          <div className="w-11 h-11 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
            <CheckCircle className="w-5 h-5 text-emerald-500" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Pontos Operando</span>
            <h4 className="text-xl font-display font-black text-slate-800 tracking-tight mt-0.5">
              {stats.pontos_ativos}
            </h4>
            <span className="text-[10px] text-emerald-500 font-semibold">91.3% do parque operacional</span>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="bg-white border border-slate-200 p-4 rounded-xl flex items-center gap-4 hover:shadow-md transition shadow-sm text-left">
          <div className="w-11 h-11 rounded-lg bg-teal-50 flex items-center justify-center shrink-0">
            <Lightbulb className="w-5 h-5 text-teal-500" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Parque Total Mapeado</span>
            <h4 className="text-xl font-display font-black text-slate-800 tracking-tight mt-0.5">
              {stats.total_pontos}
            </h4>
            <span className="text-[10px] text-teal-600 font-semibold font-mono">Marabaixo I + III + Brasil Novo</span>
          </div>
        </div>
      </div>

      {/* NEW WIDGET: Live Field Team Android GPS Telemetry Tracker */}
      <div id="team-android-live-tracking" className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm text-left flex flex-col xl:grid xl:grid-cols-3">
        {/* Side Controls & Selection list */}
        <div className="p-5 border-b xl:border-b-0 xl:border-r border-slate-200 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-550 bg-indigo-500 animate-ping"></span>
              <Smartphone className="w-4.5 h-4.5 text-slate-700" />
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Equipes Android em Campo</h4>
            </div>
            
            <p className="text-[11px] text-slate-500 leading-normal">
              Acompanhe a localização georreferenciada em tempo real transmitida pelos dispositivos Android dos técnicos durante as manutenções ativas.
            </p>

            <div className="space-y-2">
              {teams.map(team => (
                <button
                  key={team.id}
                  onClick={() => setSelectedTeamId(team.id)}
                  className={`w-full p-3 rounded-xl border text-left transition duration-150 flex items-center justify-between cursor-pointer ${
                    selectedTeamId === team.id 
                      ? "bg-slate-50 border-slate-350 border-slate-300 shadow-sm"
                      : "bg-white hover:bg-slate-50/50 border-slate-200"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span 
                      className={`w-2.5 h-2.5 rounded-full shrink-0`} 
                      style={{ backgroundColor: team.bulletColor }}
                    ></span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-800 flex items-center gap-1">
                        <span>{team.nome}</span>
                        <span className="text-[9px] text-slate-400 font-normal">({team.tecnico.split(' ')[0]})</span>
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">{team.device}</div>
                    </div>
                  </div>

                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0 border ${
                    team.status === "Em Atendimento"
                      ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                      : team.status === "Deslocando"
                        ? "bg-indigo-50 text-indigo-600 border-indigo-200"
                        : "bg-slate-50 text-slate-500 border-slate-200"
                  }`}>
                    {team.status}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Connected state indicators */}
          <div className="pt-4 border-t border-slate-105 border-slate-100 flex items-center justify-between text-[11px] font-semibold text-slate-500">
            <span className="flex items-center gap-1">
              <Activity className="w-3.5 h-3.5 text-teal-500" /> Telemetria: Ativa
            </span>
            <span className="text-[10px] text-slate-400 font-mono font-bold">
              Frequência: 4.0s
            </span>
          </div>
        </div>

        {/* Live Vector Map Viewport */}
        <div className="relative p-5 bg-slate-900 border-b xl:border-b-0 xl:border-r border-slate-800 flex flex-col justify-between h-[280px] xl:h-full min-h-[250px] overflow-hidden select-none">
          {/* Schematic SVG Blueprint Map background */}
          <div className="absolute inset-0 opacity-45 mix-blend-screen pointer-events-none">
            <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" className="stroke-slate-750 stroke-slate-800 stroke-[1.25]">
              {/* Radiating Grid Rings */}
              <circle cx="180" cy="110" r="45" fill="none" strokeDasharray="3 3" />
              <circle cx="180" cy="110" r="95" fill="none" strokeDasharray="4 4" />
              <circle cx="180" cy="110" r="145" fill="none" strokeDasharray="5 5" />
              
              {/* Crossed Streets (Macapá schematic grid) */}
              <line x1="0" y1="40" x2="400" y2="40" strokeWidth="1" />
              <line x1="0" y1="110" x2="400" y2="110" strokeWidth="1" />
              <line x1="0" y1="170" x2="400" y2="170" strokeWidth="1" />
              
              <line x1="50" y1="0" x2="50" y2="240" strokeWidth="1" />
              <line x1="120" y1="0" x2="120" y2="240" strokeWidth="1" />
              <line x1="200" y1="0" x2="200" y2="240" strokeWidth="1" />
              <line x1="280" y1="0" x2="280" y2="240" strokeWidth="2" strokeDasharray="2 2" className="stroke-slate-700" />
              
              {/* Text labels on SVG */}
              <text x="13" y="25" fill="#475569" fontSize="8" fontFamily="monospace" stroke="none">DUCA SERRA</text>
              <text x="210" y="30" fill="#475569" fontSize="8" fontFamily="monospace" stroke="none">AV. FAB</text>
              <text x="215" y="150" fill="#475569" fontSize="8" fontFamily="monospace" stroke="none">REDE RIO</text>
            </svg>
          </div>

          {/* Heading info overlay */}
          <div className="flex justify-between items-start z-10">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-slate-400 font-mono tracking-wider uppercase">Vetor Radar CIPEMAC</span>
              <span className="text-[9px] text-teal-400 font-semibold font-mono flex items-center gap-1">
                <Compass className="w-3 h-3 animate-spin" /> ESTÁVEL (GPS WEBHOOK)
              </span>
            </div>
            <span className="text-[9px] font-mono text-slate-500 bg-slate-950/80 border border-slate-800 px-2 py-0.5 rounded">
              Amapá Região Urbana
            </span>
          </div>

          {/* Visualizing pins for all connected teams */}
          {teams.map(team => {
            const isSelected = selectedTeamId === team.id;
            return (
              <div
                key={team.id}
                className="absolute transition-all duration-1000 ease-out cursor-pointer z-20 group"
                style={{ top: `${team.posOffset.y}px`, left: `${team.posOffset.x}px` }}
                onClick={() => setSelectedTeamId(team.id)}
              >
                {/* Ping ring animation */}
                <span 
                  className={`absolute -top-3.5 -left-3.5 w-[42px] h-[42px] rounded-full animate-ping opacity-25 pointer-events-none`}
                  style={{ backgroundColor: team.bulletColor }}
                ></span>
                
                {/* Outer concentric selection ring */}
                <div 
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                    isSelected 
                      ? "bg-slate-950 border-2 scale-125 shadow-lg shadow-black/85 border-slate-100" 
                      : "bg-slate-950/90 border border-slate-700 hover:scale-110"
                  }`}
                  style={{ borderColor: isSelected ? team.bulletColor : "#475569" }}
                >
                  <Navigation 
                    className="w-3.5 h-3.5" 
                    style={{ 
                      color: team.bulletColor, 
                      transform: isSelected ? "rotate(45deg) scale(1.15)" : "rotate(90deg)"
                    }} 
                  />
                </div>

                {/* Micro popup team badge on hover */}
                <div className="absolute top-8 left-1/2 -translate-x-1/2 scale-0 group-hover:scale-100 bg-slate-950 border border-slate-800 text-white rounded text-[10px] px-2 py-1 pointer-events-none whitespace-nowrap shadow-xl font-bold font-mono z-30">
                  {team.nome} (Sinal: {team.sinal})
                </div>
              </div>
            );
          })}

          {/* Floating diagnostic bottom info coordinates */}
          <div className="bg-slate-950/95 border border-slate-800/80 rounded-xl p-2.5 z-10 flex items-center justify-between text-[10px] font-mono tracking-normal leading-normal select-text">
            <div>
              <span className="text-slate-500 block text-[9px] uppercase font-bold">DISPOSITIVO ATIVO</span>
              <span className="text-white font-bold">{selectedTeamDetails.nome} ({selectedTeamDetails.tecnico.split(' ')[0]})</span>
            </div>
            <div className="text-right">
              <span className="text-slate-400 font-bold block text-[9px]">DIRETRIZ TELEMETRIA</span>
              <span className="text-teal-400 font-medium">GPS: {selectedTeamDetails.lat.toFixed(6)}, {selectedTeamDetails.lng.toFixed(6)}</span>
            </div>
          </div>
        </div>

        {/* Selected Device Telemetry Details Sheet & Log Console ticker */}
        <div className="p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide font-sans">Cadastral & Telemetria</h4>
              <span className="text-[10px] font-bold text-indigo-600 bg-indigo-100/10 border border-indigo-200 px-2 py-0.5 rounded font-mono">
                {selectedTeamDetails.id}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs leading-relaxed text-left">
              <div>
                <span className="text-slate-400 text-[10px] block font-semibold font-sans">TÉCNICO OPERADOR</span>
                <span className="text-slate-700 font-bold font-sans">{selectedTeamDetails.tecnico}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block font-semibold font-sans">OS SOB VISTORIA</span>
                {selectedTeamDetails.osId !== "Nenhuma" ? (
                  <span className="text-indigo-600 font-bold font-mono">{selectedTeamDetails.osId}</span>
                ) : (
                  <span className="text-slate-500 font-semibold font-sans">Disponível</span>
                )}
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block font-semibold font-sans">CARGA DA BATERIA</span>
                <span className="text-slate-700 font-bold flex items-center gap-1 font-mono">
                  <Battery className="w-3.5 h-3.5 text-emerald-500 inline" /> {selectedTeamDetails.bateria}%
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block font-semibold font-sans">REDES DE DISPOSITIVOS</span>
                <span className="text-slate-700 font-bold flex items-center gap-1">
                  <Wifi className="w-3.5 h-3.5 text-teal-500 inline" /> {selectedTeamDetails.sinal}
                </span>
              </div>
            </div>
          </div>

          {/* Log telemetry console stream ticker */}
          <div className="space-y-1.5 text-left">
            <span className="text-[9px] font-bold text-slate-400 font-mono uppercase tracking-wider block">LOG STREAMING (RECEPTOR WEBHOOK)</span>
            <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl font-mono text-[10px] text-teal-400 leading-normal max-h-[105px] overflow-y-auto space-y-1 select-text scrollbar-thin">
              {telemetryLogs.slice(0, 4).map((log, idx) => (
                <div key={idx} className="truncate" title={log}>{log}</div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Graphs/Charts Section Grid */}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Bar layout */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Ordens de Serviço — Histórico Anual</h4>
            <span className="text-[10px] text-slate-400 font-medium">Médias operacionais de campo</span>
          </div>
          <div className="h-44 flex items-end justify-between gap-1 pt-6 px-2 border-b border-slate-100">
            {monthlyData.map((data, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center group relative cursor-pointer">
                {/* Tooltip on hover */}
                <div className="absolute -top-10 scale-0 group-hover:scale-100 transition-all duration-150 bg-slate-800 text-white rounded text-[10px] py-1 px-2 pointer-events-none whitespace-nowrap font-semibold">
                  {data.val} OS em {data.label}
                </div>
                <div 
                  className={`w-full max-w-[14px] rounded-t-sm transition-all duration-300 md:max-w-[20px] ${data.bg} hover:brightness-95`}
                  style={{ height: `${(data.val / 50) * 100}%` }}
                ></div>
                <span className="text-[9px] font-semibold text-slate-400 font-mono mt-2">{data.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Chart 2: Donut Status percentage */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide text-left mb-2">Composição Operacional</h4>
          <div className="flex flex-col items-center gap-4 py-2">
            {/* SVG circle donut layout */}
            <div className="relative w-28 h-28 shrink-0 select-none">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f1f5f9" strokeWidth="3.5" />
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#10b981" strokeWidth="3.5" strokeDasharray="91.3 8.7" strokeDashoffset="0" />
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f59e0b" strokeWidth="3.5" strokeDasharray="6 94" strokeDashoffset="-91.3" />
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#ef4444" strokeWidth="3.5" strokeDasharray="2.7 97.3" strokeDashoffset="-97.3" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center font-display leading-tight">
                <span className="text-lg font-black text-slate-800">{stats.total_pontos}</span>
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">ATIVOS</span>
              </div>
            </div>

            {/* Legend indicators */}
            <div className="w-full grid grid-cols-2 gap-2 text-left text-[11px] mt-2 font-medium">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span className="text-slate-600">Ativos (91.3%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                <span className="text-slate-600">Reparo (6.0%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-500"></span>
                <span className="text-slate-600">Falha (2.7%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-slate-300"></span>
                <span className="text-slate-600">Desligado</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Neighborhood and Hardware stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Neighborhood ratings */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 text-left">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Ocorrências Atendidas por Bairro</h4>
          <div className="space-y-3">
            {bairroData.map((b) => (
              <div key={b.name} className="space-y-1">
                <div className="flex justify-between items-center text-xs font-medium">
                  <span className="text-slate-700 font-bold">{b.name}</span>
                  <div className="flex gap-2 font-mono">
                    <span className="text-red-500">{b.val} Falhas</span>
                    <span className="text-slate-300">|</span>
                    <span className="text-emerald-500">{b.led}% LED</span>
                  </div>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden flex">
                  <div className="h-full bg-teal-500" style={{ width: `${b.led}%` }}></div>
                  <div className="h-full bg-slate-200" style={{ width: `${100 - b.led}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Lamp technology distribution */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 text-left flex flex-col justify-between">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Distribuição Tecnológica de Iluminância</h4>
          <div className="space-y-3.5">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="flex items-center gap-1.5">💚 Luminária LED</span>
                <span className="font-mono text-slate-600">(60.3%)</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-teal-500" style={{ width: "60.3%" }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="flex items-center gap-1.5">🟡 Vapor de Sódio</span>
                <span className="font-mono text-slate-600">(28.6%)</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500" style={{ width: "28.6%" }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="flex items-center gap-1.5">🔴 Vapor Metálico</span>
                <span className="font-mono text-slate-600">(8.0%)</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-red-500" style={{ width: "8%" }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="flex items-center gap-1.5">🟣 Mista / Outros</span>
                <span className="font-mono text-slate-600">(3.1%)</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-purple-500" style={{ width: "3.1%" }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent work orders short board */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm text-left">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Últimas Ocorrências Registradas</h4>
          <button 
            onClick={() => onNavigate("ordens")}
            className="text-xs font-semibold text-teal-600 hover:text-teal-700 cursor-pointer"
          >
            Ver Todas
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-slate-400 font-mono uppercase text-[9px] tracking-widest border-b border-slate-100">
                <th className="py-2.5 font-bold text-left">OS Nº</th>
                <th className="py-2.5 font-bold text-left">Endereço / Referência</th>
                <th className="py-2.5 font-bold text-left">Tipo Ocorrência</th>
                <th className="py-2.5 font-bold text-left">Técnico Atribuído</th>
                <th className="py-2.5 font-bold text-left">Abertura</th>
                <th className="py-2.5 font-bold text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {osList.slice(0, 3).map((os) => (
                <tr key={os.id} className="hover:bg-slate-50/40 select-none">
                  <td className="py-3 font-semibold text-teal-600 font-mono">{os.id}</td>
                  <td className="py-3">
                    <div className="flex items-center gap-1.5 text-slate-700">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      <span className="truncate max-w-[240px]">{os.end}</span>
                    </div>
                  </td>
                  <td className="py-3 font-medium text-slate-700">{os.tipo}</td>
                  <td className="py-3 text-slate-600">{os.tec}</td>
                  <td className="py-3 text-slate-500 font-mono text-[10px]">{os.data}</td>
                  <td className="py-3">{getStatusBadge(os.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

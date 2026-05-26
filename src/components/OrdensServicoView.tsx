import React, { useState } from "react";
import { Search, SlidersHorizontal, Plus, MapPin, Calendar, Clock, HelpCircle } from "lucide-react";
import { OrdemServico } from "../types";

interface OrdensServicoViewProps {
  osList: OrdemServico[];
  onOpenOSModal: () => void;
  onUpdateStatus: (id: string, status: 'aberta' | 'andamento' | 'concluida' | 'cancelada') => void;
}

export default function OrdensServicoView({ osList, onOpenOSModal, onUpdateStatus }: OrdensServicoViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("Todos");
  const [tipoFilter, setTipoFilter] = useState("Todos");

  // Filter conditions
  const filteredOS = osList.filter((os) => {
    const matchesSearch = 
      os.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
      os.end.toLowerCase().includes(searchTerm.toLowerCase()) || 
      os.tipo.toLowerCase().includes(searchTerm.toLowerCase()) || 
      os.ponto.toLowerCase().includes(searchTerm.toLowerCase()) || 
      os.tec.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === "Todos" || os.status === statusFilter.toLowerCase();
    const matchesTipo = tipoFilter === "Todos" || os.tipo === tipoFilter;

    return matchesSearch && matchesStatus && matchesTipo;
  });

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "aberta": 
        return "bg-amber-50 text-amber-700 border-amber-200/60";
      case "andamento": 
        return "bg-sky-50 text-sky-700 border-sky-200/60";
      case "concluida": 
        return "bg-emerald-50 text-emerald-700 border-emerald-200/60";
      default: 
        return "bg-red-50 text-red-700 border-red-200/60";
    }
  };

  const getPriorityStyle = (prio?: string) => {
    switch (prio) {
      case "Urgente": return "bg-red-100 text-red-700 font-bold";
      case "Alta": return "bg-orange-100 text-orange-700 font-bold";
      default: return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <div id="page-ordens-view" className="space-y-6 font-sans text-left">
      {/* Mini KPIs bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: "Ocorrências Abertas", val: osList.filter(o => o.status === "aberta").length + 24, color: "text-amber-500", bg: "bg-amber-50" },
          { label: "Em Andamento", val: osList.filter(o => o.status === "andamento").length + 12, color: "text-sky-500", bg: "bg-sky-50" },
          { label: "Concluídas (Mês)", val: osList.filter(o => o.status === "concluida").length + 184, color: "text-emerald-500", bg: "bg-emerald-50" },
          { label: "Canceladas / Glosadas", val: 3, color: "text-red-500", bg: "bg-red-50" },
          { label: "Solicitações Cidadão", val: 8, color: "text-purple-500", bg: "bg-purple-50" },
        ].map((kpi, idx) => (
          <div key={idx} className="bg-white p-3 border border-slate-200 rounded-xl shadow-sm text-center select-none">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono block truncate">
              {kpi.label}
            </span>
            <h4 className={`text-xl font-display font-black tracking-tight ${kpi.color} mt-1`}>
              {kpi.val}
            </h4>
          </div>
        ))}
      </div>

      {/* Grid search controls */}
      <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm flex flex-col md:flex-row items-stretch md:items-center gap-3 select-none">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por lote, nº de OS, endereço, técnico, ou ID do IPCadastro"
            className="w-full text-xs pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-teal-500 bg-slate-50 focus:bg-white text-slate-700"
          />
        </div>

        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:outline-none cursor-pointer font-medium text-slate-600 focus:bg-white"
          >
            <option>Todos os Status</option>
            <option>Aberta</option>
            <option>Andamento</option>
            <option>Concluida</option>
            <option>Cancelada</option>
          </select>

          <select
            value={tipoFilter}
            onChange={(e) => setTipoFilter(e.target.value)}
            className="text-xs px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:outline-none cursor-pointer font-medium text-slate-600 focus:bg-white"
          >
            <option>Todos os Tipos</option>
            <option>Lâmpada Apagada</option>
            <option>Ponto Piscando</option>
            <option>Braço Danificado</option>
            <option>Poste Danificado</option>
            <option>Falta de Energia</option>
          </select>

          <button
            onClick={onOpenOSModal}
            id="btn-abrir-os-grid"
            className="flex items-center gap-1.5 bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold px-4 py-2.5 rounded-lg text-xs tracking-wide cursor-pointer shadow-md shadow-teal-500/10 transition shrink-0"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Abrir OS</span>
          </button>
        </div>
      </div>

      {/* Main OS table board */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Frentes Operacionais de OS</h4>
          <span className="font-mono text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded">
            {filteredOS.length} Encontradas
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50/50 text-slate-400 font-mono text-[9px] uppercase tracking-widest border-b border-slate-100">
                <th className="px-5 py-3 font-bold text-left">OS Nº</th>
                <th className="px-3 py-3 font-bold text-left">Problema / Tipo</th>
                <th className="px-3 py-3 font-bold text-left">ID Ponto</th>
                <th className="px-3 py-3 font-bold text-left">Endereço Confirmado</th>
                <th className="px-3 py-3 font-bold text-left">Técnico</th>
                <th className="px-3 py-3 font-bold text-left">Abertura</th>
                <th className="px-3 py-3 font-bold text-left">Origem</th>
                <th className="px-3 py-3 font-bold text-left">Prioridade</th>
                <th className="px-3 py-3 font-bold text-left">Status</th>
                <th className="px-5 py-3 font-bold text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOS.length === 0 ? (
                <tr>
                  <td colspan="10" className="p-8 text-center text-slate-400">
                    Nenhuma Ordem de Serviço corresponde aos filtros aplicados.
                  </td>
                </tr>
              ) : (
                filteredOS.map((os) => (
                  <tr key={os.id} className="hover:bg-slate-50/20 select-none">
                    <td className="px-5 py-3.5 font-bold font-mono text-teal-600">{os.id}</td>
                    <td className="px-3 py-3.5 font-semibold text-slate-700">{os.tipo}</td>
                    <td className="px-3 py-3.5 font-mono text-slate-500 font-semibold">{os.ponto}</td>
                    <td className="px-3 py-3.5">
                      <div className="flex items-center gap-1.5 text-slate-700">
                        <MapPin className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                        <span className="truncate max-w-[200px]" title={`${os.end} - ${os.bairro}`}>
                          {os.end} <b className="text-slate-400">({os.bairro})</b>
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-slate-600">{os.tec}</td>
                    <td className="px-3 py-3.5 text-slate-500 font-mono text-[10px]">{os.data}</td>
                    <td className="px-3 py-3.5">
                      <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                        os.origem === "App Cidadão" 
                          ? "bg-purple-50 text-purple-600 border border-purple-100" 
                          : "bg-slate-50 text-slate-500 border border-slate-100"
                      }`}>
                        {os.origem}
                      </span>
                    </td>
                    <td className="px-3 py-3.5">
                      <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${getPriorityStyle(os.prioridade)}`}>
                        {os.prioridade || "Normal"}
                      </span>
                    </td>
                    <td className="px-3 py-3.5">
                      <span className={`text-[10px] px-2.5 py-0.5 border rounded-full font-bold uppercase tracking-wide ${getStatusStyle(os.status)}`}>
                        {os.status === "concluida" ? "Concluída" : os.status === "andamento" ? "Em Curso" : os.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        {os.status === "aberta" && (
                          <button
                            onClick={() => onUpdateStatus(os.id, "andamento")}
                            className="text-[10px] bg-sky-500 hover:bg-sky-600 text-slate-950 font-bold px-2 py-1 rounded transition cursor-pointer"
                          >
                            Iniciar
                          </button>
                        )}
                        {os.status === "andamento" && (
                          <button
                            onClick={() => onUpdateStatus(os.id, "concluida")}
                            className="text-[10px] bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-2 py-1 rounded transition cursor-pointer"
                          >
                            Resolver
                          </button>
                        )}
                        {os.status !== "concluida" && os.status !== "cancelada" && (
                          <button
                            onClick={() => onUpdateStatus(os.id, "cancelada")}
                            className="text-[10px] text-red-500 hover:bg-red-50 border border-transparent hover:border-red-100 px-2 py-1 rounded transition cursor-pointer"
                          >
                            Cancelar
                          </button>
                        )}
                        {(os.status === "concluida" || os.status === "cancelada") && (
                          <span className="text-[11px] text-slate-400 font-medium">Sem ações</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from "react";
import { Search, SlidersHorizontal, FileSpreadsheet, Eye, ChevronRight, MapPin, Wrench, Shield, Calendar } from "lucide-react";
import { PontoILP, OrdemServico } from "../types";

interface ConsultasProps {
  pontos: PontoILP[];
  osList: OrdemServico[];
}

export default function ConsultasAvançadasView({ pontos, osList }: ConsultasProps) {
  const [modulo, setModulo] = useState<"pontos" | "os">("pontos");
  const [bairro, setBairro] = useState("Todos");
  const [lamp, setLamp] = useState("Todas");
  const [selectedStatus, setSelectedStatus] = useState("Todos");
  const [searched, setSearched] = useState(false);

  const [results, setResults] = useState<any[]>([]);

  const handleConsultar = () => {
    setSearched(true);
    if (modulo === "pontos") {
      let matches = [...pontos];
      if (bairro !== "Todos") matches = matches.filter(p => p.bairro === bairro);
      if (lamp !== "Todas") matches = matches.filter(p => p.lamp === lamp);
      if (selectedStatus !== "Todos") matches = matches.filter(p => p.status === selectedStatus.toLowerCase());
      setResults(matches);
    } else {
      let matches = [...osList];
      if (bairro !== "Todos") matches = matches.filter(o => o.bairro === bairro);
      if (selectedStatus !== "Todos") matches = matches.filter(o => o.status === selectedStatus.toLowerCase());
      setResults(matches);
    }
  };

  const handleExportCSV = () => {
    if (results.length === 0) return;
    let header = "";
    let rows = "";

    if (modulo === "pontos") {
      header = "Etiqueta;Endereço;Bairro;Lâmpada;Potência;Status\n";
      rows = results.map(r => `${r.et};${r.end};${r.bairro};${r.lamp};${r.pot};${r.status}`).join("\n");
    } else {
      header = "OS ID;Tipo;Etiqueta Ponto;Endereço;Técnico;Status\n";
      rows = results.map(r => `${r.id};${r.tipo};${r.ponto};${r.end};${r.tec};${r.status}`).join("\n");
    }

    const content = header + rows;
    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `consulta_cipemac_${modulo}_customizado.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="page-consultas-view" className="space-y-6 font-sans text-left">
      {/* Search Header Config Box Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
          <SlidersHorizontal className="w-4 h-4 text-teal-500" />
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Filtros de Pesquisa Multivariáveis</h4>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 select-none">
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Módulo de Consulta</label>
            <select
              value={modulo}
              onChange={(e) => {
                setModulo(e.target.value as "pontos" | "os");
                setSearched(false);
                setResults([]);
              }}
              className="text-xs px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 font-medium text-slate-700 outline-none cursor-pointer focus:bg-white"
            >
              <option value="pontos">Pontos de Iluminação (IPCadastro)</option>
              <option value="os">Ordens de Serviço (Operação)</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Bairro / Região</label>
            <select
              value={bairro}
              onChange={(e) => setBairro(e.target.value)}
              className="text-xs px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 font-medium text-slate-700 outline-none cursor-pointer focus:bg-white"
            >
              <option>Todos</option>
              <option>Centro</option>
              <option>Buritizal</option>
              <option>Jardim Equatorial</option>
              <option>Perpétuo Socorro</option>
              <option>Brasil Novo</option>
              <option>Marabaixo I</option>
              <option>Marabaixo III</option>
            </select>
          </div>

          {modulo === "pontos" ? (
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Tecnologia da Lâmpada</label>
              <select
                value={lamp}
                onChange={(e) => setLamp(e.target.value)}
                className="text-xs px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 font-medium text-slate-700 outline-none cursor-pointer focus:bg-white"
              >
                <option>Todas</option>
                <option>LED</option>
                <option>Vapor de Sódio</option>
                <option>Vapor Metálico</option>
              </select>
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Período de Execução</label>
              <select
                className="text-xs px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 font-medium text-slate-700 outline-none cursor-pointer focus:bg-white"
                disabled
              >
                <option>Últimos 30 dias (Corrente)</option>
                <option>Últimos 90 dias</option>
              </select>
            </div>
          )}

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Status Mapeado</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="text-xs px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 font-medium text-slate-700 outline-none cursor-pointer focus:bg-white"
            >
              <option>Todos</option>
              {modulo === "pontos" ? (
                <>
                  <option>Cadastrado</option>
                  <option>Manutencao</option>
                  <option>Desligado</option>
                </>
              ) : (
                <>
                  <option>Aberta</option>
                  <option>Andamento</option>
                  <option>Concluida</option>
                  <option>Cancelada</option>
                </>
              )}
            </select>
          </div>
        </div>

        {/* Form controls actions */}
        <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          {results.length > 0 && (
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg px-4 py-2.5 text-xs font-bold transition cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              <span>Exportar XLS / CSV</span>
            </button>
          )}
          <button
            onClick={handleConsultar}
            id="btn-submeter-consulta"
            className="bg-slate-800 hover:bg-slate-900 text-white rounded-lg px-5 py-2.5 text-xs font-bold transition cursor-pointer shadow-sm shadow-slate-800/15"
          >
            Pesquisar Base de Dados
          </button>
        </div>
      </div>

      {/* Results panel list */}
      {searched && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between select-none">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Resultados Encontrados na Consulta</h4>
            <span className="text-[10px] text-slate-400 font-bold bg-slate-50 px-2 py-0.5 rounded font-mono">
              {results.length} Registros Correspondentes
            </span>
          </div>

          <div className="overflow-x-auto">
            {results.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                Nenhum resultado corresponde à combinação de filtros selecionada.
              </div>
            ) : modulo === "pontos" ? (
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50/50 text-slate-400 font-mono text-[9px] uppercase tracking-widest border-b border-slate-100">
                    <th className="px-5 py-3 font-bold text-left">Etiqueta</th>
                    <th className="px-3 py-3 font-bold text-left">Endereço de Apoio</th>
                    <th className="px-3 py-3 font-bold text-left">Bairro</th>
                    <th className="px-3 py-3 font-bold text-left">Lâmpada</th>
                    <th className="px-3 py-3 font-bold text-center">Potência</th>
                    <th className="px-5 py-3 font-bold text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {results.map((p) => (
                    <tr key={p.et} className="hover:bg-slate-50/10">
                      <td className="px-5 py-3.5 font-bold font-mono text-teal-600">{p.et}</td>
                      <td className="px-3 py-3.5 font-semibold text-slate-700">{p.end}</td>
                      <td className="px-3 py-3.5 font-bold text-slate-600">{p.bairro}</td>
                      <td className="px-3 py-3.5 text-slate-700 font-semibold">{p.lamp}</td>
                      <td className="px-3 py-3.5 font-mono text-slate-600 font-semibold text-center">{p.pot}</td>
                      <td className="px-5 py-3.5 text-center">
                        <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          p.status === "cadastrado" ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
                        }`}>
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50/50 text-slate-400 font-mono text-[9px] uppercase tracking-widest border-b border-slate-100">
                    <th className="px-5 py-3 font-bold text-left">OS ID</th>
                    <th className="px-3 py-3 font-bold text-left">Problema / Tipo</th>
                    <th className="px-3 py-3 font-bold text-left">Etiqueta Ponto</th>
                    <th className="px-3 py-3 font-bold text-left">Endereço</th>
                    <th className="px-3 py-3 font-bold text-left">Técnico</th>
                    <th className="px-5 py-3 font-bold text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {results.map((os) => (
                    <tr key={os.id} className="hover:bg-slate-50/10">
                      <td className="px-5 py-3.5 font-bold font-mono text-teal-600">{os.id}</td>
                      <td className="px-3 py-3.5 font-semibold text-slate-700">{os.tipo}</td>
                      <td className="px-3 py-3.5 font-mono text-slate-500">{os.ponto}</td>
                      <td className="px-3 py-3.5 text-slate-600">{os.end} <b className="text-slate-400">({os.bairro})</b></td>
                      <td className="px-3 py-3.5 text-slate-600">{os.tec}</td>
                      <td className="px-5 py-3.5 text-center">
                        <span className={`text-[9px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                          os.status === "concluida" ? "bg-emerald-50 text-emerald-600" : "bg-sky-50 text-sky-600"
                        }`}>
                          {os.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

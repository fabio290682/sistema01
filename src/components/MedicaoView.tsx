import React, { useState } from "react";
import { DollarSign, FileText, CheckCircle2, ChevronRight, TrendingUp } from "lucide-react";

interface MedicaoItem {
  item: string;
  desc: string;
  un: string;
  prev: number;
  real: number;
  unit: number;
}

export default function MedicaoView() {
  const [items, setItems] = useState<MedicaoItem[]>([
    { item: "01", desc: "Substituição de lâmpada LED 100W IP66", un: "un", prev: 500, real: 524, unit: 180 },
    { item: "02", desc: "Substituição de lâmpada Vapor de Sódio 150W", un: "un", prev: 200, real: 187, unit: 210 },
    { item: "03", desc: "Substituição de braço simples galvanizado 1,5m", un: "un", prev: 80, real: 72, unit: 320 },
    { item: "04", desc: "Reparo de circuito elétrico / relé fotoelétrico", un: "serv", prev: 50, real: 48, unit: 150 },
    { item: "05", desc: "Lançamento de Cabo Multiplexado Al 1x16mm²", un: "m", prev: 3000, real: 3240, unit: 14.50 },
    { item: "06", desc: "Instalação de Poste novo concreto DT 9m", un: "un", prev: 20, real: 18, unit: 1800 },
    { item: "07", desc: "Limpeza e ajuste de contatos de luminária", un: "un", prev: 300, real: 322, unit: 85 }
  ]);

  const totalApurado = items.reduce((sum, item) => sum + item.real * item.unit, 0);

  const formatBRL = (val: number) => {
    return val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  };

  const handleEmitirBoletim = () => {
    // Generate text/csv data in browser representing the measurement report
    const header = "Item;Descrição;Unidade;Quantidade Planejada;Quantidade Realizada;Preço Unitário;Total\n";
    const rows = items.map(i => `${i.item};${i.desc};${i.un};${i.prev};${i.real};${i.unit};${i.real * i.unit}`).join("\n");
    const content = header + rows;
    
    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `boletim_medicao_cipemac_marco2026.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="page-medicao-view" className="space-y-6 font-sans text-left">
      {/* Overview Block Card Banner Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-slate-700/60 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-white shadow-sm select-none">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-tight text-slate-400 uppercase">
            <span>CONTRATO Nº 2024/IL-001</span>
            <span>·</span>
            <span>EMPREITEIRO: Construtora Luz Amazônia Ltda</span>
          </div>
          <h3 className="text-lg font-display font-medium tracking-tight text-white mt-1.5">
            Boletim de Medição de Serviços Urbana — Macapá/AP
          </h3>
          <p className="text-xs text-slate-300 leading-normal mt-0.5">
            Faturamento acumulado das frentes de manutenção, substituições LED executadas e reparos de iluminação pública.
          </p>
        </div>
        <div className="text-left md:text-right shrink-0">
          <label className="text-[10px] font-bold text-slate-400 tracking-wider block uppercase">Valor Total Apurado (Período)</label>
          <span className="text-2xl font-display font-black text-teal-400 mt-1 block">
            {formatBRL(totalApurado)}
          </span>
          <button
            onClick={handleEmitirBoletim}
            id="btn-emitir-boletim"
            className="mt-3 inline-flex items-center gap-1.5 bg-white hover:bg-slate-100 text-slate-900 text-[11px] font-bold px-3 py-1.5 rounded-lg border border-slate-300 transition cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Emitir Boletim (.CSV)</span>
          </button>
        </div>
      </div>

      {/* Grid boxes totals */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 select-none">
        {[
          { label: "OS Concluídas", val: "213 itens", sub: "Garantia atestada", color: "text-slate-800" },
          { label: "Lâmpadas Trocadas", val: items.find(i=>i.item==="01")?.real || 524, sub: "Lote LED homologado", color: "text-teal-600" },
          { label: "Braços Substituídos", val: items.find(i=>i.item==="03")?.real || 72, sub: "Material galvanizado", color: "text-sky-600" },
          { label: "Postes Novos Instalados", val: items.find(i=>i.item==="06")?.real || 18, sub: "Padrão concreto circular", color: "text-slate-700" },
        ].map((box, idx) => (
          <div key={idx} className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm text-left">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono block">
              {box.label}
            </span>
            <h4 className={`text-lg font-display font-black tracking-tight mt-1 ${box.color}`}>
              {box.val}
            </h4>
            <span className="text-[9px] font-mono text-slate-400 mt-0.5 block">
              {box.sub}
            </span>
          </div>
        ))}
      </div>

      {/* Itemized tables */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Tabela de Medição — Planilha de Quantidades</h4>
          <span className="text-[10px] text-slate-400 font-bold bg-slate-50 px-2 py-0.5 rounded font-mono">
            COMPACTAÇÃO CONTRATUAL
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50/50 text-slate-400 font-mono text-[9px] uppercase tracking-widest border-b border-slate-100">
                <th className="px-5 py-3 font-bold text-left">Item</th>
                <th className="px-3 py-3 font-bold text-left">Especificação Geral</th>
                <th className="px-3 py-3 font-bold text-center">Unid.</th>
                <th className="px-3 py-3 font-bold text-right">Qtd Prevista</th>
                <th className="px-3 py-3 font-bold text-right">Qtd Realizada</th>
                <th className="px-3 py-3 font-bold text-right">Preço Unitário</th>
                <th className="px-3 py-3 font-bold text-right">Total Acumulado</th>
                <th className="px-5 py-3 font-bold text-center">Auditoria</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((i) => (
                <tr key={i.item} className="hover:bg-slate-50/10">
                  <td className="px-5 py-3.5 font-bold font-mono text-slate-700">{i.item}</td>
                  <td className="px-3 py-3.5 font-semibold text-slate-700">{i.desc}</td>
                  <td className="px-3 py-3.5 font-mono text-slate-400 font-bold text-center">{i.un}</td>
                  <td className="px-3 py-3.5 font-mono text-right text-slate-500">{i.prev.toLocaleString("pt-BR")}</td>
                  <td className="px-3 py-3.5 font-mono text-right font-black text-slate-700">{i.real.toLocaleString("pt-BR")}</td>
                  <td className="px-3 py-3.5 font-mono text-right text-slate-600">{formatBRL(i.unit)}</td>
                  <td className="px-3 py-3.5 font-mono text-right font-bold text-slate-800">{formatBRL(i.real * i.unit)}</td>
                  <td className="px-5 py-3.5 text-center">
                    <span className={`inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      i.real >= i.prev 
                        ? "bg-amber-50 text-amber-600 border border-amber-100" 
                        : "bg-emerald-50 text-emerald-600 border border-emerald-100"
                    }`}>
                      {i.real >= i.prev ? "Excedente" : "Destaque OK"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

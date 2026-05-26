import React, { useState } from "react";
import { Package, ShieldCheck, AlertCircle, RefreshCw, Layers, Lock, ShieldAlert } from "lucide-react";

interface Estocavel {
  cod: string;
  desc: string;
  tipo: string;
  pot: string;
  qtd: number;
  min: number;
  sit: "ok" | "baixo";
}

interface EquipamentoGarantia {
  equip: string;
  serie: string;
  ponto: string;
  inst: string;
  fim: string;
  forn: string;
  status: "ativa" | "expirando" | "expirada";
}

export default function MateriaisView() {
  const [activeTab, setActiveTab] = useState<"estoque" | "garantias">("estoque");
  const [checkedSerial, setCheckedSerial] = useState("");
  const [warrantyStatusMsg, setWarrantyStatusMsg] = useState<{ type: "warn" | "neutral" | "ok"; text: string } | null>(null);

  const [estoque, setEstoque] = useState<Estocavel[]>([
    { cod: "MAT-LED-100W", desc: "Luminária LED 100W IP66", tipo: "Luminária", pot: "100W", qtd: 842, min: 200, sit: "ok" },
    { cod: "MAT-LED-70W", desc: "Luminária LED 70W IP66", tipo: "Luminária", pot: "70W", qtd: 124, min: 150, sit: "baixo" },
    { cod: "MAT-VS-150W", desc: "Lâmpada Vapor Sódio 150W", tipo: "Lâmpada", pot: "150W", qtd: 380, min: 100, sit: "ok" },
    { cod: "MAT-VS-250W", desc: "Lâmpada Vapor Sódio 250W", tipo: "Lâmpada", pot: "250W", qtd: 450, min: 100, sit: "ok" },
    { cod: "MAT-BRACO-S", desc: "Braço Simples Galvanizado 1,5m", tipo: "Braço", pot: "-", qtd: 218, min: 100, sit: "ok" },
    { cod: "MAT-RELE", desc: "Relé Fotoelétrico Eletrônico 1000W", tipo: "Componente", pot: "-", qtd: 45, min: 80, sit: "baixo" }
  ]);

  const [garantias, setGarantias] = useState<EquipamentoGarantia[]>([
    { equip: "Luminária LED 100W", serie: "LED-100-00142", ponto: "ILP-MAC-00142", inst: "15/03/2024", fim: "15/03/2029", forn: "Philips Iluminação", status: "ativa" },
    { equip: "Luminária LED 70W", serie: "LED-70-00890", ponto: "ILP-MAC-00890", inst: "10/06/2024", fim: "10/06/2029", forn: "Osram Brasil", status: "ativa" },
    { equip: "Luminária LED 100W", serie: "LED-100-01200", ponto: "ILP-MAC-01200", inst: "20/01/2025", fim: "20/01/2030", forn: "Philips Iluminação", status: "ativa" },
    { equip: "Braço Simples Galvanizado", serie: "BR-S-00344", ponto: "ILP-MAC-00344", inst: "01/08/2023", fim: "01/08/2025", forn: "Metalúrgica Amapá", status: "expirada" },
    { equip: "Relé Integrado Pro", serie: "MOD-COM-0512", ponto: "ILP-MAC-02164", inst: "15/11/2024", fim: "15/11/2026", forn: "TechNet Telecom", status: "expirando" }
  ]);

  const handleCheckWarranty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkedSerial.trim()) {
      setWarrantyStatusMsg(null);
      return;
    }

    // Match by Serial or Point ID
    const search = checkedSerial.trim().toUpperCase();
    const found = garantias.find(g => g.serie.toUpperCase() === search || g.ponto.toUpperCase() === search);

    if (found) {
      if (found.status === "ativa" || found.status === "expirando") {
        setWarrantyStatusMsg({
          type: "warn",
          text: `🚨 BLOQUEIO DE TROCA ATIVO! O item ${found.equip} (${found.serie}) associado ao ponto ${found.ponto} possui GARANTIA CONTRATUAL ATAL até ${found.fim} junto ao fornecedor ${found.forn}. Acione um sinistro de recall contratual do fabricante em vez de retirar novas peças do estoque geral!`
        });
      } else {
        setWarrantyStatusMsg({
          type: "neutral",
          text: `ℹ️ O equipamento associado à pesquisa teve sua garantia expirada em ${found.fim}. Troca padrão de estoque liberada no sistema.`
        });
      }
    } else {
      setWarrantyStatusMsg({
        type: "ok",
        text: `✅ ID / Número de Série não registrado em faturas com garantias ativas pendentes. Retirada de estoque padrão liberada.`
      });
    }
  };

  return (
    <div id="page-materiais-view" className="space-y-6 font-sans text-left">
      {/* Overview Block Banner */}
      <div className="bg-gradient-to-r from-teal-900 via-emerald-950 to-slate-900 text-white p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm select-none">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-teal-500/20 flex items-center justify-center shrink-0">
            <Package className="w-6 h-6 text-teal-400" />
          </div>
          <div>
            <h3 className="text-sm font-display font-medium tracking-tight text-white">Controle de Estoque & Rastreabilidade de Garantias</h3>
            <p className="text-xs text-teal-200/80 leading-normal mt-0.5">
              Evite desperdício operacional. O sistema CIPEMAC audita e trava trocas de equipamentos cobertos por garantias de fabricante.
            </p>
          </div>
        </div>
        <div className="text-right shrink-0">
          <span className="inline-flex items-center gap-1.5 bg-red-500/20 text-red-300 border border-red-500/20 px-3 py-1 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider">
            🚨 12 Itens Próximos do Fim de Garantia
          </span>
        </div>
      </div>

      {/* Interactive Anti-overengineering blocks tool: Check point/serial warranty constraint */}
      <div id="check-warranty-card" className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
          <ShieldCheck className="w-4 h-4 text-teal-500" />
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
            Consultar Bloqueio de Garantia (Verificador Inteligente)
          </h4>
        </div>

        <form onSubmit={handleCheckWarranty} className="flex flex-col sm:flex-row items-stretch gap-3">
          <input
            type="text"
            value={checkedSerial}
            onChange={(e) => setCheckedSerial(e.target.value)}
            placeholder="Digite o Nº de Série (Ex: LED-100-00142) ou ID do Ponto ILP (Ex: ILP-MAC-00142)"
            className="flex-1 text-xs px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white text-slate-700 outline-none"
          />
          <button
            type="submit"
            className="bg-slate-800 hover:bg-slate-950 text-white rounded-lg px-5 py-2 text-xs font-bold transition cursor-pointer shrink-0"
          >
            Verificar Cobertura
          </button>
        </form>

        {/* Display Status warning */}
        {warrantyStatusMsg && (
          <div id="warranty-verdict-banner" className={`p-4 rounded-xl border text-xs leading-relaxed flex gap-3 ${
            warrantyStatusMsg.type === "warn" 
              ? "bg-amber-50 text-amber-800 border-amber-200/60 shadow-sm shadow-amber-500/5" 
              : warrantyStatusMsg.type === "ok"
                ? "bg-slate-50 text-slate-800 border-slate-200"
                : "bg-slate-50 text-slate-700 border-slate-200"
          }`}>
            <div className="w-7 h-7 rounded-full shrink-0 flex items-center justify-center bg-white/60">
              {warrantyStatusMsg.type === "warn" ? (
                <ShieldAlert className="w-4 h-4 text-amber-600" />
              ) : (
                <Package className="w-4 h-4 text-slate-500" />
              )}
            </div>
            <div>
              <h5 className="font-bold uppercase text-[10px] tracking-widest font-mono text-slate-500 mb-1">Resultado da Cobertura de Sinistro</h5>
              {warrantyStatusMsg.text}
            </div>
          </div>
        )}
      </div>

      {/* View Tabs */}
      <div className="flex items-center gap-1.5 border-b border-slate-200 font-sans select-none">
        <button
          onClick={() => setActiveTab("estoque")}
          className={`px-4 py-2 border-b-2 text-xs font-semibold tracking-wide transition cursor-pointer ${
            activeTab === "estoque" 
              ? "border-teal-500 text-slate-900" 
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          📦 Estoque de Materiais
        </button>
        <button
          onClick={() => setActiveTab("garantias")}
          className={`px-4 py-2 border-b-2 text-xs font-semibold tracking-wide transition cursor-pointer ${
            activeTab === "garantias" 
              ? "border-teal-500 text-slate-900" 
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          🛡️ Rastreamento de Garantias
        </button>
      </div>

      {/* Tab: Inventory details */}
      {activeTab === "estoque" ? (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between select-none">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Estoque do Almoxarifado Central</h4>
            <span className="text-[10px] text-slate-400 font-bold bg-slate-50 px-2 py-0.5 rounded font-mono">
              CIPEMAC ESTOQUE
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50/50 text-slate-400 font-mono text-[9px] uppercase tracking-widest border-b border-slate-100">
                  <th className="px-5 py-3 font-bold text-left">Código Ativo</th>
                  <th className="px-3 py-3 font-bold text-left">Especificação do Equipamento</th>
                  <th className="px-3 py-3 font-bold text-left">Tipo</th>
                  <th className="px-3 py-3 font-bold text-center">Potência</th>
                  <th className="px-3 py-3 font-bold text-right font-mono">Disponível</th>
                  <th className="px-3 py-3 font-bold text-right font-mono">Estoque Mínimo</th>
                  <th className="px-5 py-3 font-bold text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {estoque.map((e) => (
                  <tr key={e.cod} className="hover:bg-slate-50/10">
                    <td className="px-5 py-3.5 font-bold font-mono text-slate-500">{e.cod}</td>
                    <td className="px-3 py-3.5 font-bold text-slate-700">{e.desc}</td>
                    <td className="px-3 py-3.5 text-slate-600">{e.tipo}</td>
                    <td className="px-3 py-3.5 font-mono text-slate-600 font-semibold text-center">{e.pot}</td>
                    <td className="px-3 py-3.5 font-mono text-right font-black text-slate-800">{e.qtd.toLocaleString("pt-BR")}</td>
                    <td className="px-3 py-3.5 font-mono text-right text-slate-400">{e.min.toLocaleString("pt-BR")}</td>
                    <td className="px-5 py-3.5 text-center">
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        e.qtd < e.min 
                          ? "bg-red-50 text-red-600 border border-red-100" 
                          : "bg-emerald-50 text-emerald-600 border border-emerald-100"
                      }`}>
                        {e.qtd < e.min ? "Nível Crítico" : "Seguro"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        // Tab: Warranties tracking information
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between select-none">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Faturas Cobertas por Garantia de Fornecedor</h4>
            <span className="text-[10px] text-slate-400 font-bold bg-slate-50 px-2 py-0.5 rounded font-mono">
              RETIRADA BLOQUEADA
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50/50 text-slate-400 font-mono text-[9px] uppercase tracking-widest border-b border-slate-100">
                  <th className="px-5 py-3 font-bold text-left">Especificação</th>
                  <th className="px-3 py-3 font-bold text-left">Nº Série Fornecedor</th>
                  <th className="px-3 py-3 font-bold text-left">Ponto IPCadastro</th>
                  <th className="px-3 py-3 font-bold text-left">Data Instalação</th>
                  <th className="px-3 py-3 font-bold text-left">Fim da Garantia</th>
                  <th className="px-3 py-3 font-bold text-left">Fabricante / Fornecedor</th>
                  <th className="px-5 py-3 font-bold text-center">Estado de Cobertura</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {garantias.map((g) => (
                  <tr key={g.serie} className="hover:bg-slate-50/10">
                    <td className="px-5 py-3.5 font-bold text-slate-700">{g.equip}</td>
                    <td className="px-3 py-3.5 font-mono text-slate-500 font-semibold">{g.serie}</td>
                    <td className="px-3 py-3.5 font-bold text-teal-600 font-mono">{g.ponto}</td>
                    <td className="px-3 py-3.5 text-slate-500">{g.inst}</td>
                    <td className="px-3 py-3.5 font-bold text-slate-700">{g.fim}</td>
                    <td className="px-3 py-3.5 text-slate-600">{g.forn}</td>
                    <td className="px-5 py-3.5 text-center">
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        g.status === "ativa" 
                          ? "bg-teal-50 text-teal-600 border border-teal-100" 
                          : g.status === "expirando"
                            ? "bg-amber-50 text-amber-600 border border-amber-100"
                            : "bg-slate-100 text-slate-400 border border-slate-200"
                      }`}>
                        {g.status === "ativa" ? "Garantia Ativa" : g.status === "expirando" ? "Expirando em Breve" : "Expirada"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

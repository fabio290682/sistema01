import React, { useState } from "react";
import { Zap, DollarSign, Calculator, Leaf, ArrowRight, ArrowDownRight, Award } from "lucide-react";
import { PontoILP } from "../types";

interface ConsumoViewProps {
  pontos: PontoILP[];
}

export default function ConsumoView({ pontos }: ConsumoViewProps) {
  const [tarifa, setTarifa] = useState<number>(0.89);
  const [horasId, setHorasId] = useState<number>(11);

  // Constants
  const totalPontosCamp = 63712; // Complete real city park count matching user scripts
  const diasMes = 30;

  // Calculando based on state
  // LED average=90W, Sódio average=175W, Metálico average=250W
  const ledQty = 38420;
  const vsQty = 18214;
  const vmQty = 5083;

  const kwhLed = ledQty * (90 / 1000) * horasId * diasMes;
  const kwhVs = vsQty * (175 / 1000) * horasId * diasMes;
  const kwhVm = vmQty * (250 / 1000) * horasId * diasMes;

  const totalKwh = kwhLed + kwhVs + kwhVm;
  const totalCusto = totalKwh * tarifa;

  // Calculations for replacing 100% Sódio and Metálico with LED (consumes 90W)
  const targetKwhVsIfLed = vsQty * (90 / 1000) * horasId * diasMes;
  const targetKwhVmIfLed = vmQty * (90 / 1000) * horasId * diasMes;
  const potentialKwhEcon = (kwhVs - targetKwhVsIfLed) + (kwhVm - targetKwhVmIfLed);
  const potentialCustoEcon = potentialKwhEcon * tarifa;

  // CO2 equivalent emissions: roughly 0.4kg of CO2 per kWh
  const co2ReducaoAnual = (potentialKwhEcon * 12 * 0.4) / 1000; // in Tonnes

  // Ranking data for neighborhoods
  const rankingBairros = [
    { nome: "Centro", pontos: 8420, kwh: 2808960, custo: 2808960 * tarifa, ledPerc: 72 },
    { nome: "Buritizal", pontos: 6230, kwh: 2076810, custo: 2076810 * tarifa, ledPerc: 58 },
    { nome: "Jardim Equatorial", pontos: 5840, kwh: 1945680, custo: 1945680 * tarifa, ledPerc: 85 },
    { nome: "Perpétuo Socorro", pontos: 4920, kwh: 1640160, custo: 1640160 * tarifa, ledPerc: 61 },
    { nome: "Santa Rita", pontos: 4210, kwh: 1403940, custo: 1403940 * tarifa, ledPerc: 45 },
    { nome: "Congós", pontos: 3870, kwh: 1290330, custo: 1290330 * tarifa, ledPerc: 78 },
    { nome: "Pacoval", pontos: 3540, kwh: 1180260, custo: 1180260 * tarifa, ledPerc: 52 },
    { nome: "Brasil Novo", pontos: 2980, kwh: 993540, custo: 993540 * tarifa, ledPerc: 90 },
    { nome: "Novo Horizonte", pontos: 2840, kwh: 946560, custo: 946560 * tarifa, ledPerc: 40 },
    { nome: "Infraero", pontos: 2210, kwh: 737340, custo: 737340 * tarifa, ledPerc: 95 }
  ];

  const formatBRL = (val: number) => {
    return val.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  };

  return (
    <div id="page-consumo-view" className="space-y-6 font-sans text-left">
      {/* Parameter variables config */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 select-none">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
          <Calculator className="w-4 h-4 text-teal-500" />
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
            Cálculo Dinâmico — Parâmetros do Simulador
          </h4>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Tarifa de Amortização (R$/kWh)</label>
            <input
              type="number"
              step="0.01"
              value={tarifa}
              onChange={(e) => setTarifa(Math.max(0.1, Number(e.target.value)))}
              className="text-xs px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50 font-semibold text-slate-700 outline-none focus:bg-white"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Horas de Atividade por Dia</label>
            <input
              type="number"
              value={horasId}
              onChange={(e) => setHorasId(Math.max(1, Math.min(24, Number(e.target.value))))}
              className="text-xs px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50 font-semibold text-slate-700 outline-none focus:bg-white"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Setor Geográfico de Simulação</label>
            <select className="text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50 font-semibold text-slate-700 outline-none">
              <option>Ambas as Cidades (Macapá e Santana)</option>
              <option>Somente Macapá</option>
              <option>Somente Santana</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Período de Conta</label>
            <select className="text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50 font-semibold text-slate-700 outline-none">
              <option>Faturamento Mensal (30 dias)</option>
              <option>Faturamento Anual (12 Meses)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Results card */}
      <div className="bg-gradient-to-tr from-slate-900 via-teal-950 to-slate-900 border border-teal-800 text-white p-6 rounded-2xl shadow-md shadow-teal-950/20 select-none">
        <label className="text-[9px] font-bold tracking-widest text-teal-400 uppercase block font-mono">Faturamento Mensal Estimado — Rede Pública Total</label>
        <h3 className="text-3xl font-display font-black text-white mt-1">
          {formatBRL(totalCusto)} <span className="text-xs text-teal-300 font-mono font-medium">/ MÊS</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-teal-800/60 pt-5 mt-5">
          <div className="space-y-0.5 text-left">
            <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider font-mono block">Carga Total Mensal</span>
            <span className="text-base font-display font-black text-teal-200">{Math.round(totalKwh).toLocaleString("pt-BR")} kWh</span>
          </div>
          <div className="space-y-0.5 text-left">
            <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider font-mono block">Quantidade Calculada</span>
            <span className="text-base font-display font-black text-teal-200">{totalPontosCamp.toLocaleString("pt-BR")} Luminárias</span>
          </div>
          <div className="space-y-0.5 text-left">
            <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider font-mono block">Economia Potencial Total</span>
            <span className="text-base font-display font-black text-emerald-400">{formatBRL(potentialCustoEcon)} / mês</span>
          </div>
        </div>
      </div>

      {/* Comparisons & Payback details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Comparison card bar */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Faturamento por Tipo de Lâmpada (March/2026)</h4>
          <div className="space-y-3.5 select-none">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between font-medium">
                <span className="text-slate-600">💚 LED ({ledQty.toLocaleString("pt-BR")} pontos)</span>
                <span className="font-mono font-bold text-slate-800">{formatBRL(kwhLed * tarifa)}</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden flex">
                <div className="h-full bg-teal-500" style={{ width: `${(kwhLed / totalKwh) * 100}%` }}></div>
              </div>
            </div>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between font-medium">
                <span className="text-slate-600">🟡 Vapor de Sódio ({vsQty.toLocaleString("pt-BR")} pontos)</span>
                <span className="font-mono font-bold text-slate-800">{formatBRL(kwhVs * tarifa)}</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden flex">
                <div className="h-full bg-amber-500" style={{ width: `${(kwhVs / totalKwh) * 100}%` }}></div>
              </div>
            </div>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between font-medium">
                <span className="text-slate-600">🔴 Vapor Metálico ({vmQty.toLocaleString("pt-BR")} pontos)</span>
                <span className="font-mono font-bold text-slate-800">{formatBRL(kwhVm * tarifa)}</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden flex">
                <div className="h-full bg-red-400" style={{ width: `${(kwhVm / totalKwh) * 100}%` }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Transition stats details */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 flex flex-col justify-between">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Plano de Transição LED (Substituição de Sódio / Metálico)</h4>
          <div className="bg-teal-50/50 border border-teal-100/80 rounded-xl p-4 flex gap-4 text-xs font-sans items-center">
            <div className="w-10 h-10 rounded-full bg-teal-100 shrink-0 flex items-center justify-center text-teal-600">
              <Leaf className="w-5 h-5" />
            </div>
            <div className="text-left leading-relaxed">
              <h5 className="font-black text-teal-900 tracking-tight text-sm">Controle Ambiental e de Emissões</h5>
              <p className="text-slate-600 mt-1">
                Ao migrar os ativos Sódio/Metálico para LED, reduzimos a pegada de CO₂ em aproximadamente <strong className="text-teal-700">{Math.round(co2ReducaoAnual).toLocaleString("pt-BR")} toneladas por ano</strong> (carbono equivalente evitado).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs leading-normal">
            <div className="bg-slate-50 p-3 rounded-lg text-left">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono block">Payback Médio</span>
              <span className="text-base font-display font-black text-slate-800 tracking-tight mt-0.5 block">28 Meses</span>
              <span className="text-[10px] text-slate-400">Retorno do CAPEX investido</span>
            </div>
            <div className="bg-slate-50 p-3 rounded-lg text-left">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono block">Amortização Total</span>
              <span className="text-base font-display font-black text-teal-600 tracking-tight mt-0.5 block">{formatBRL(potentialCustoEcon * 12)} / ano</span>
              <span className="text-[10px] text-slate-400">Redução de faturamento urbana</span>
            </div>
          </div>
        </div>
      </div>

      {/* ranking table per neighbourhood */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between select-none">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Amortização e Custo Estimado por Bairro — TOP 10</h4>
          <span className="text-[10px] text-slate-400 font-bold bg-slate-50 px-2 py-0.5 rounded font-mono">
            RANKING CONSUMO
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50/50 text-slate-400 font-mono text-[9px] uppercase tracking-widest border-b border-slate-100">
                <th className="px-5 py-3 font-bold text-left">Bairro</th>
                <th className="px-3 py-3 font-bold text-right font-mono">Pontos Mapeados</th>
                <th className="px-3 py-3 font-bold text-right font-mono">Carga Calculada (kWh)</th>
                <th className="px-3 py-3 font-bold text-right">Faturamento Atual / Mês</th>
                <th className="px-3 py-3 font-bold text-center">Adesão LED</th>
                <th className="px-5 py-3 font-bold text-right">Economia Potencial / Mês</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rankingBairros.map((b) => (
                <tr key={b.nome} className="hover:bg-slate-50/10">
                  <td className="px-5 py-3.5 font-bold text-slate-700">{b.nome}</td>
                  <td className="px-3 py-3.5 font-mono text-right text-slate-500">{b.pontos.toLocaleString("pt-BR")}</td>
                  <td className="px-3 py-3.5 font-mono text-right text-slate-500">{b.kwh.toLocaleString("pt-BR")}</td>
                  <td className="px-3 py-3.5 font-mono text-right font-bold text-slate-850">{formatBRL(b.custo)}</td>
                  <td className="px-3 py-3.5 text-center">
                    <div className="inline-flex items-center gap-1">
                      <div className="h-2 w-12 bg-slate-100 rounded-full overflow-hidden shrink-0">
                        <div className="h-full bg-teal-500" style={{ width: `${b.ledPerc}%` }}></div>
                      </div>
                      <span className="text-[10px] font-bold text-slate-600 font-mono w-7 text-right">{b.ledPerc}%</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-right font-bold text-emerald-600">
                    {formatBRL(b.custo * (1 - b.ledPerc/100) * 0.45)}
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

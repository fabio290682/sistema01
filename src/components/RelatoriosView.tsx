import React, { useState } from "react";
import { FileText, SlidersHorizontal, Library, Eye, Printer, FileDown, Layers, Trash2, CloudUpload, CheckCircle2, History } from "lucide-react";
import { OrdemServico, PontoILP, User, Relatorio } from "../types";

interface RelatoriosViewProps {
  osList: OrdemServico[];
  pontos: PontoILP[];
  user: User | null;
  relatoriosList: Relatorio[];
  onSaveReport: (report: any) => Promise<void>;
  onDeleteReport: (id: string) => Promise<void>;
}

export default function RelatoriosView({ 
  osList, 
  pontos, 
  user, 
  relatoriosList, 
  onSaveReport, 
  onDeleteReport 
}: RelatoriosViewProps) {
  const [reportType, setReportType] = useState("Ordens de Serviço por Período");
  const [dateDe, setDateDe] = useState("2026-05-01");
  const [dateAte, setDateAte] = useState("2026-05-25");
  const [selectedBairro, setSelectedBairro] = useState("Todos");
  
  const [displayedReport, setDisplayedReport] = useState<Relatorio | null>(null);
  const [saving, setSaving] = useState(false);

  const getReportSummary = () => {
    switch (reportType) {
      case "Medição de Empreiteiro":
        return {
          title: "Boletim de Medição de Reparo e Expansão",
          headers: ["Frente Operacional", "Quantidade Planejada", "Realizada", "Gabinete Auditor"],
          rows: [
            ["Substituição de Lâmpada LED 100W", "500 un", "524 un", "Consolidado OK"],
            ["Substituição de Lâmpada Vapor Sódio 150W", "200 un", "187 un", "Consolidado OK"],
            ["Troca de Braço Simples Galvanizado", "80 un", "72 un", "Consolidado OK"],
            ["Reparo de circuito elétrico / Relés", "50 un", "48 un", "Consolidado OK"]
          ]
        };
      case "Consumo Energético":
        return {
          title: "Balanço Geral de Emissão e Amortização Energética",
          headers: ["Indicador de Demanda", "Valor Mensal Estimado", "Previsão Consumo Acumulado", "Amortização LED"],
          rows: [
            ["Consumo Total Estimado", "9.730.000 kWh", "116.760.000 kWh / ano", "Redução de 34%"],
            ["Faturamento da Conta Urbana", "R$ 8.659.700", "R$ 103.916.400 / ano", "Economia Projetada"],
            ["Compensação Estimada de CO2", "270 t / mês", "3.240 t / ano", "Certificação Verde"]
          ]
        };
      case "Inventário de Ativos (IPCadastro)":
        return {
          title: "Auditoria Descritiva de Ativos CADASTRO IP",
          headers: ["Bairro / Setor", "Equipamentos Totais", "Adesão LED (%)", "Vapor de Sódio/Metal (%)"],
          rows: [
            ["Centro", "8.420", "72%", "28%"],
            ["Buritizal", "6.230", "58%", "42%"],
            ["Jardim Equatorial", "5.840", "85%", "15%"],
            ["Perpétuo Socorro", "4.920", "61%", "39%"],
            ["Santa Rita", "4.210", "45%", "55%"]
          ]
        };
      default:
        return {
          title: "Balanço de Atividades de Ordens de Serviço",
          headers: ["Status de Ocorrência", "Contagem de Chamados", "Lead Time Médio", "Qualificação"],
          rows: [
            ["Abertas de Campo", `${osList.filter(o => o.status === "aberta").length} chamados`, "12h", "Dentro do SLA"],
            ["Em Manutenção Local", `${osList.filter(o => o.status === "andamento").length} chamados`, "24h", "Dentro do SLA"],
            ["Concluídas com Sucesso", `${osList.filter(o => o.status === "concluida").length + 184} chamados`, "8h", "Alta Resolução"],
            ["Total de Ocorrências", `${osList.length + 184} chamados`, "14h Médio", "Parque Operacional"]
          ]
        };
    }
  };

  const handleGerar = () => {
    const spec = getReportSummary();
    const generatedReport: Relatorio = {
      id: `TEMP-${Date.now()}`,
      titulo: `Relatório de ${reportType} — ${selectedBairro}`,
      tipo: reportType,
      dataGeracao: new Date().toLocaleDateString("pt-BR") + " " + new Date().toLocaleTimeString("pt-BR"),
      periodoDe: dateDe,
      periodoAte: dateAte,
      bairro: selectedBairro,
      geradoPor: user?.nome || "Carlos Alberto",
      dados: spec
    };
    setDisplayedReport(generatedReport);
  };

  const handleSalvarNoBanco = async () => {
    if (!displayedReport) return;
    setSaving(true);
    try {
      await onSaveReport({
        titulo: displayedReport.titulo,
        tipo: displayedReport.tipo,
        periodoDe: displayedReport.periodoDe,
        periodoAte: displayedReport.periodoAte,
        bairro: displayedReport.bairro,
        geradoPor: displayedReport.geradoPor,
        dados: displayedReport.dados
      });
      setDisplayedReport(null);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleExportPDF = () => {
    window.print();
  };

  return (
    <div id="page-relatorios-view" className="space-y-6 font-sans text-left">
      {/* Banner */}
      <div className="bg-gradient-to-r from-teal-900 to-emerald-950 text-white p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm select-none">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-teal-500/20 flex items-center justify-center shrink-0">
            <FileText className="w-6 h-6 text-teal-400" />
          </div>
          <div>
            <h3 className="text-sm font-display font-medium tracking-tight text-white">Relatórios Gerenciais e de Auditoria</h3>
            <p className="text-xs text-teal-200/80 leading-normal mt-0.5">
              Consolide relatórios dinâmicos diretamente em bancos de dados regulamentares da CIPEMAC. Salve, carregue e gerencie o histórico.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Controls & Database history */}
        <div className="lg:col-span-1 space-y-6">
          {/* New Report Parameters form */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 select-none">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
              <SlidersHorizontal className="w-4 h-4 text-teal-500" />
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Gerador de Parâmetros</h4>
            </div>

            <div className="space-y-3">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Tipo de Relatório</label>
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                  className="text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50 font-medium text-slate-700 outline-none cursor-pointer focus:bg-white"
                >
                  <option>Ordens de Serviço por Período</option>
                  <option>Medição de Empreiteiro</option>
                  <option>Inventário de Ativos (IPCadastro)</option>
                  <option>Consumo Energético</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Período De</label>
                <input
                  type="date"
                  value={dateDe}
                  onChange={(e) => setDateDe(e.target.value)}
                  className="text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50 font-medium text-slate-700 outline-none focus:bg-white"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Período Até</label>
                <input
                  type="date"
                  value={dateAte}
                  onChange={(e) => setDateAte(e.target.value)}
                  className="text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50 font-medium text-slate-700 outline-none focus:bg-white"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Bairro / Setor</label>
                <select
                  value={selectedBairro}
                  onChange={(e) => setSelectedBairro(e.target.value)}
                  className="text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50 font-medium text-slate-700 outline-none cursor-pointer focus:bg-white"
                >
                  <option>Todos</option>
                  <option>Centro</option>
                  <option>Buritizal</option>
                  <option>Jardim Equatorial</option>
                  <option>Perpétuo Socorro</option>
                  <option>Brasil Novo</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleGerar}
              id="btn-submeter-relatorio"
              className="w-full bg-slate-800 hover:bg-slate-900 text-white rounded-lg py-2.5 text-xs font-bold font-sans tracking-wide cursor-pointer transition shadow-sm uppercase mt-2"
            >
              Visualizar Prévia
            </button>
          </div>

          {/* Database History component */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
              <History className="w-4 h-4 text-indigo-500" />
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Banco de Relatórios</h4>
            </div>

            {relatoriosList.length === 0 ? (
              <div className="text-center py-6 text-slate-400 text-xs">
                Nenhum relatório salvo no banco de dados.
              </div>
            ) : (
              <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                {relatoriosList.map((rep) => (
                  <div 
                    key={rep.id} 
                    className={`p-3 rounded-lg border text-left transition-all ${
                      displayedReport?.id === rep.id 
                        ? 'bg-teal-50/50 border-teal-200 shadow-sm'
                        : 'bg-slate-50 hover:bg-slate-100/70 border-slate-100'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <span className="inline-block text-[9px] font-mono font-bold bg-slate-200 text-slate-700 rounded px-1.5 py-0.5 mb-1">
                          {rep.id}
                        </span>
                        <h5 className="text-xs font-bold text-slate-900 truncate" title={rep.titulo}>
                          {rep.titulo}
                        </h5>
                        <p className="text-[10px] text-slate-500 mt-1">
                          Bairro: <span className="font-bold">{rep.bairro}</span> · {rep.periodoDe} até {rep.periodoAte}
                        </p>
                        <p className="text-[9px] text-slate-400 mt-0.5">
                          Gerador: <span className="font-medium text-slate-600">{rep.geradoPor}</span> · {rep.dataGeracao}
                        </p>
                      </div>
                      <div className="flex flex-col gap-1.5 shrink-0 justify-end h-full">
                        <button
                          onClick={() => setDisplayedReport(rep)}
                          className="p-1.5 rounded-md hover:bg-teal-100/80 text-teal-600 hover:text-teal-800 transition-all cursor-pointer"
                          title="Visualizar Relatório"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={async () => {
                            if (confirm(`Tem certeza que deseja excluir o relatório ${rep.id}?`)) {
                              await onDeleteReport(rep.id);
                              if (displayedReport?.id === rep.id) {
                                setDisplayedReport(null);
                              }
                            }
                          }}
                          className="p-1.5 rounded-md hover:bg-red-100/80 text-red-500 hover:text-red-700 transition-all cursor-pointer"
                          title="Excluir do Banco de Dados"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Printable Report Preview Stamp */}
        <div className="lg:col-span-2">
          {displayedReport ? (
            <div className="space-y-4">
              {/* Toolbar */}
              <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-sm flex items-center justify-between gap-4 select-none">
                <div className="flex items-center gap-2">
                  {displayedReport.id.startsWith("TEMP-") ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 rounded-full px-2.5 py-0.5 animate-pulse">
                      Prévia Temporária (Não Salva)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-teal-50 text-teal-700 border border-teal-250 rounded-full px-2.5 py-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" /> No Banco: {displayedReport.id}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {displayedReport.id.startsWith("TEMP-") && (
                    <button
                      onClick={handleSalvarNoBanco}
                      disabled={saving}
                      className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer disabled:opacity-50 shadow-sm"
                    >
                      <CloudUpload className="w-3.5 h-3.5" />
                      <span>{saving ? "Salvando..." : "Salvar no Banco"}</span>
                    </button>
                  )}
                  <button
                    onClick={handleExportPDF}
                    className="flex items-center gap-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5 text-slate-500" />
                    <span>Imprimir (PDF)</span>
                  </button>
                </div>
              </div>

              {/* Physical Report Page */}
              <div id="report-printout-card" className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6 text-slate-800">
                {/* Document Header Stamp */}
                <div className="flex flex-col pb-4 border-b border-slate-200/80 leading-normal select-none">
                  <div className="flex justify-between items-start gap-4">
                    <div className="text-left font-display">
                      <h1 className="text-sm font-black text-slate-900 tracking-tight">CIPEMAC — RELATÓRIO OFICIAL</h1>
                      <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-slate-400">MUNICÍPIO DE MACAPÁ · AMAPÁ</span>
                    </div>
                    <div className="text-right text-[10px] text-slate-400 font-mono">
                      <div>ID: {displayedReport.id}</div>
                      <div>Gerado: {displayedReport.dataGeracao}</div>
                      <div>Parâmetro de SLA: Conforto Urbano</div>
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-500 border-t border-slate-100 pt-3 mt-3">
                    Tipo do Documento: <strong>{displayedReport.dados.title || displayedReport.tipo}</strong> · Período selecionado: de <u>{displayedReport.periodoDe}</u> até <u>{displayedReport.periodoAte}</u> · Bairro: <u>{displayedReport.bairro}</u>
                  </div>
                </div>

                {/* Document Table Preview */}
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-slate-50 text-slate-500 font-mono text-[9px] uppercase tracking-widest border-b border-slate-200">
                        {displayedReport.dados.headers.map((h, i) => (
                          <th key={i} className={`py-2 px-3 font-bold ${i === 0 ? "text-left" : i === displayedReport.dados.headers.length - 1 ? "text-right" : "text-center"}`}>
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {displayedReport.dados.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-slate-50/20 select-none">
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className={`py-3.5 px-3 text-slate-700 ${cIdx === 0 ? "text-left font-black" : cIdx === row.length - 1 ? "text-right font-bold text-slate-900" : "text-center"}`}>
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Document Footer Signature */}
                <div className="grid grid-cols-2 gap-6 pt-12 border-t border-slate-200/50 mt-6 select-none leading-relaxed text-[11px] text-slate-400">
                  <div className="text-left">
                    <p>Equipe fiscalizadora homologada CIPEMAC.</p>
                    <div className="w-40 border-b border-slate-200 mt-8 mb-1"></div>
                    <span>Eng. Carlos Mendes — Responsável Técnico</span>
                  </div>
                  <div className="text-right">
                    <p>Este documento representa extrato de banco de dados fidedigno obtido da nuvem integrada municipal.</p>
                    <div className="inline-block w-40 border-b border-slate-200 mt-8 mb-1"></div>
                    <span className="block">Diretoria Geral — {displayedReport.geradoPor}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-16 text-center select-none flex flex-col items-center justify-center h-full min-h-[400px]">
              <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
                <FileText className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-slate-700">Selecione ou Gere um Relatório</h4>
              <p className="text-xs text-slate-400 max-w-sm mt-1 leading-normal">
                Preencha os filtros à esquerda para gerar uma prévia temporária ou selecione um relatório oficial já cadastrado no banco de dados.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

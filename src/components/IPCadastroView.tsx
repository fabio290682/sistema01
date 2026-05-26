import React, { useState } from "react";
import { Tag, MapPin, UploadCloud, Plus, Eye, CheckCircle2, ChevronRight, HardHat, FileDown, Layers } from "lucide-react";
import { PontoILP, PontoPendente } from "../types";

interface IPCadastroViewProps {
  pontos: PontoILP[];
  onOpenCadastroModal: () => void;
  onImportKMZ: (file: File) => void;
}

export default function IPCadastroView({ pontos, onOpenCadastroModal, onImportKMZ }: IPCadastroViewProps) {
  const [activeTab, setActiveTab] = useState<"pontos" | "pendentes" | "catalogo" | "kmz">("pontos");
  const [search, setSearch] = useState("");
  const [selectedBairro, setSelectedBairro] = useState("Todos");
  
  // Catalogs
  const [bairros, setBairros] = useState([
    { b: "Centro", cidade: "Macapá", pontos: 8420 },
    { b: "Buritizal", cidade: "Macapá", pontos: 6230 },
    { b: "Jardim Equatorial", cidade: "Macapá", pontos: 5840 },
    { b: "Perpétuo Socorro", cidade: "Macapá", pontos: 4920 },
    { b: "Santa Rita", cidade: "Macapá", pontos: 4210 },
  ]);

  const [pendentes] = useState<PontoPendente[]>([
    { id: 1, cidade: "Macapá", bairro: "Santa Rita", rua: "Rua Coelho da Rocha, 450", ref: "Atrás do Supermercado", data: "24/05/2026", origem: "App Cidadão" },
    { id: 2, cidade: "Macapá", bairro: "Novo Horizonte", rua: "Avenida Miracema, 185", ref: "Frente à igreja", data: "23/05/2026", origem: "Fiscalização" },
    { id: 3, cidade: "Santana", bairro: "Centro", rua: "Avenida Santana, 1202", ref: "Cruzamento semáforo", data: "22/05/2026", origem: "Sistema" }
  ]);

  const [importStatus, setImportStatus] = useState<string | null>(null);

  const filteredPoints = pontos.filter(p => {
    const matchesSearch = p.et.toLowerCase().includes(search.toLowerCase()) || p.end.toLowerCase().includes(search.toLowerCase());
    const matchesBairro = selectedBairro === "Todos" || p.bairro === selectedBairro;
    return matchesSearch && matchesBairro;
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImportStatus("Processando arquivo georreferenciado e cadastrando pontos no sistema...");
      setTimeout(() => {
        onImportKMZ(file);
        setImportStatus(`✅ Importação concluída com sucesso! Processados e georreferenciados novos ativos operacionais.`);
      }, 1500);
    }
  };

  return (
    <div id="page-ipcadastro-view" className="space-y-6 font-sans text-left">
      {/* Banner */}
      <div className="bg-gradient-to-r from-teal-900 to-slate-900 text-white p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-sm select-none">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-teal-500/25 flex items-center justify-center shrink-0">
            <Tag className="w-6 h-6 text-teal-400" />
          </div>
          <div>
            <h3 className="text-sm font-display font-medium tracking-tight text-white flex items-center gap-1.5">
              <span>IPCadastro</span>
              <span className="text-[9px] uppercase font-mono bg-teal-500/30 text-teal-300 font-bold px-1.5 py-0.5 rounded border border-teal-400/10">SISTEMA ATIVOS</span>
            </h3>
            <p className="text-xs text-teal-200/80 leading-normal mt-0.5">
              Inventário completo de ativos de iluminação urbana, georreferenciados por tecnologia de lâmpada e poste.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab("kmz")}
            className="bg-white/10 hover:bg-white/15 text-white rounded-lg px-4 py-2.5 text-xs font-semibold border border-white/10 cursor-pointer shadow-sm"
          >
            📂 Importar KMZ
          </button>
          <button
            onClick={onOpenCadastroModal}
            id="btn-novo-ponto-ip"
            className="bg-teal-500 hover:bg-teal-600 text-slate-950 rounded-lg px-4 py-2.5 text-xs font-bold whitespace-nowrap cursor-pointer shadow-md shadow-teal-500/10"
          >
            + Novo Ponto
          </button>
        </div>
      </div>

      {/* Grid counters */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 select-none">
        {[
          { label: "Ativos Totais", val: pontos.length, sub: "Marabaixo/Brasil Novo", border: "border-l-teal-500" },
          { label: "Pontos Ativos", val: pontos.filter(p=>p.status==="cadastrado").length, sub: "Em operação local", border: "border-l-emerald-500" },
          { label: "Aguardando Vistoria", val: pendentes.length, sub: "Sinistros abertos", border: "border-l-amber-500" },
          { label: "Cidades no Banco", val: "2 Municípios", sub: "Macapá e Santana", border: "border-l-purple-500" }
        ].map((box, idx) => (
          <div key={idx} className={`bg-white border border-slate-200 border-l-[4px] p-4 rounded-xl shadow-sm ${box.border}`}>
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono block">
              {box.label}
            </span>
            <h4 className="text-xl font-display font-black text-slate-800 tracking-tight mt-1">
              {box.val}
            </h4>
            <span className="text-[9px] font-mono text-slate-400 mt-0.5 block">
              {box.sub}
            </span>
          </div>
        ))}
      </div>

      {/* Tab Selectors */}
      <div className="flex items-center gap-1.5 border-b border-slate-200 select-none">
        <button
          onClick={() => setActiveTab("pontos")}
          className={`px-4 py-2 border-b-2 text-xs font-semibold tracking-wide transition cursor-pointer ${
            activeTab === "pontos" ? "border-teal-500 text-slate-900" : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          📋 Lista de Ativos
        </button>
        <button
          onClick={() => setActiveTab("pendentes")}
          className={`px-4 py-2 border-b-2 text-xs font-semibold tracking-wide transition cursor-pointer ${
            activeTab === "pendentes" ? "border-teal-500 text-slate-900" : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          ⏳ Solicitados (Aguardando Cadastro)
        </button>
        <button
          onClick={() => setActiveTab("catalogo")}
          className={`px-4 py-2 border-b-2 text-xs font-semibold tracking-wide transition cursor-pointer ${
            activeTab === "catalogo" ? "border-teal-500 text-slate-900" : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          🏢 Cidades, Bairros e Ruas
        </button>
        <button
          onClick={() => setActiveTab("kmz")}
          className={`px-4 py-2 border-b-2 text-xs font-semibold tracking-wide transition cursor-pointer ${
            activeTab === "kmz" ? "border-teal-500 text-slate-900" : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          📂 Upload de Arquivo KMZ
        </button>
      </div>

      {/* Tab: Points list */}
      {activeTab === "pontos" && (
        <div className="space-y-4">
          {/* Quick search */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 border border-slate-200 rounded-xl shadow-sm select-none">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="🔍 Pesquisar por Etiqueta, Endereço ou Referência..."
              className="flex-1 text-xs px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white text-slate-700 outline-none"
            />
            <select
              value={selectedBairro}
              onChange={(e) => setSelectedBairro(e.target.value)}
              className="text-xs px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 font-medium text-slate-600 cursor-pointer outline-none focus:bg-white"
            >
              <option>Todos os Bairros</option>
              <option>Centro</option>
              <option>Buritizal</option>
              <option>Jardim Equatorial</option>
              <option>Perpétuo Socorro</option>
              <option>Brasil Novo</option>
              <option>Marabaixo I</option>
              <option>Marabaixo III</option>
            </select>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50/50 text-slate-400 font-mono text-[9px] uppercase tracking-widest border-b border-slate-100">
                    <th className="px-5 py-3 font-bold text-left">Etiqueta</th>
                    <th className="px-3 py-3 font-bold text-left">Endereço de Apoio</th>
                    <th className="px-3 py-3 font-bold text-left">Bairro</th>
                    <th className="px-3 py-3 font-bold text-left">Poste DT</th>
                    <th className="px-3 py-3 font-bold text-center">Altura</th>
                    <th className="px-3 py-3 font-bold text-left">Lâmpada</th>
                    <th className="px-3 py-3 font-bold text-center">Potência</th>
                    <th className="px-3 py-3 font-bold text-left">Coordenadas</th>
                    <th className="px-5 py-3 font-bold text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPoints.length === 0 ? (
                    <tr>
                      <td colspan="9" className="p-8 text-center text-slate-400">
                        Nenhum ativo georreferenciado encontrado no cadastro.
                      </td>
                    </tr>
                  ) : (
                    filteredPoints.map((p) => (
                      <tr key={p.et} className="hover:bg-slate-50/10">
                        <td className="px-5 py-3.5 font-bold font-mono text-teal-600">{p.et}</td>
                        <td className="px-3 py-3.5 font-semibold text-slate-700">{p.end}</td>
                        <td className="px-3 py-3.5 font-bold text-slate-600">{p.bairro}</td>
                        <td className="px-3 py-3.5 text-slate-500">{p.poste}</td>
                        <td className="px-3 py-3.5 text-slate-600 text-center font-semibold">{p.alt}</td>
                        <td className="px-3 py-3.5">
                          <span className={`font-bold ${p.lamp === "LED" ? "text-emerald-600" : "text-amber-500"}`}>
                            {p.lamp}
                          </span>
                        </td>
                        <td className="px-3 py-3.5 font-mono text-slate-700 font-semibold text-center">{p.pot}</td>
                        <td className="px-3 py-3.5 font-mono text-[10px] text-slate-400 font-medium">
                          {p.lat.toFixed(5)}, {p.lng.toFixed(5)}
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                            p.status === "cadastrado" 
                              ? "bg-emerald-50 text-emerald-600 border border-emerald-100" 
                              : p.status === "manutencao"
                                ? "bg-amber-50 text-amber-600 border border-amber-100"
                                : "bg-slate-100 text-slate-400 border border-slate-200"
                          }`}>
                            {p.status === "cadastrado" ? "Operando" : p.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Pending points */}
      {activeTab === "pendentes" && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50/50 text-slate-400 font-mono text-[9px] uppercase tracking-widest border-b border-slate-100">
                  <th className="px-5 py-3 font-bold text-left">#</th>
                  <th className="px-3 py-3 font-bold text-left">Cidade</th>
                  <th className="px-3 py-3 font-bold text-left">Bairro</th>
                  <th className="px-3 py-3 font-bold text-left">Logradouro / Ruas</th>
                  <th className="px-3 py-3 font-bold text-left">Referência Local</th>
                  <th className="px-3 py-3 font-bold text-left">Identificado em</th>
                  <th className="px-3 py-3 font-bold text-left">Origem</th>
                  <th className="px-5 py-3 font-bold text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pendentes.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/10">
                    <td className="px-5 py-3.5 font-bold font-mono text-slate-400">{p.id}</td>
                    <td className="px-3 py-3.5 font-semibold text-slate-700">{p.cidade}</td>
                    <td className="px-3 py-3.5 font-bold text-slate-600">{p.bairro}</td>
                    <td className="px-3 py-3.5 font-medium text-slate-700">{p.rua}</td>
                    <td className="px-3 py-3.5 text-slate-500 leading-normal max-w-[200px] truncate" title={p.ref}>{p.ref}</td>
                    <td className="px-3 py-3.5 font-mono text-[10px] text-slate-400">{p.data}</td>
                    <td className="px-3 py-3.5">
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                        p.origem === "App Cidadão" ? "bg-purple-50 text-purple-600" : "bg-slate-100 text-slate-600"
                      }`}>
                        {p.origem}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <button
                        onClick={onOpenCadastroModal}
                        className="text-[10px] bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold px-2.5 py-1.5 rounded transition cursor-pointer"
                      >
                        Vistoriar & Cadastrar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Catalog catalogues */}
      {activeTab === "catalogo" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
          {/* Bairros catalog */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1">
              <MapPin className="w-4 h-4 text-teal-500" />
              <span>Grades de Setores / Bairros</span>
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50/50 text-slate-400 font-mono text-[9px] uppercase tracking-widest border-b border-slate-100">
                    <th className="py-2 font-bold text-left">Bairro</th>
                    <th className="py-2 font-bold text-left">Cidade</th>
                    <th className="py-2 font-bold text-right">Cadastrados</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bairros.map((b) => (
                    <tr key={b.b}>
                      <td className="py-3 font-semibold text-slate-700">{b.b}</td>
                      <td className="py-3 text-slate-500">{b.cidade}</td>
                      <td className="py-3 font-mono font-bold text-right text-teal-600">{b.pontos.toLocaleString("pt-BR")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Cidades catalog */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1">
              <Layers className="w-4 h-4 text-emerald-500" />
              <span>Administrações de Cidades</span>
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50/50 text-slate-400 font-mono text-[9px] uppercase tracking-widest border-b border-slate-100">
                    <th className="py-2 font-bold text-left">Município</th>
                    <th className="py-2 font-bold text-left">UF</th>
                    <th className="py-2 font-bold text-right">Status operacional</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    { nome: "Macapá", uf: "AP", active: "Totalmente Ativo" },
                    { nome: "Santana", uf: "AP", active: "Parcialmente Integrado" }
                  ].map((city) => (
                    <tr key={city.nome}>
                      <td className="py-3 font-semibold text-slate-700">{city.nome}</td>
                      <td className="py-3 font-mono text-slate-400 font-bold">{city.uf}</td>
                      <td className="py-3 text-right">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                          {city.active}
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

      {/* Tab: KMZ File uploader */}
      {activeTab === "kmz" && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5 text-left max-w-2xl">
          <div className="flex flex-col gap-1 border-b border-slate-100 pb-3 mb-2">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Importador KMZ Operacional (SEMIP)</h4>
            <p className="text-xs text-slate-400 leading-normal">
              Carregue planilhas ou arquivos georreferenciados KMZ/KML do mapeamento municipal amapaense. O sistema CIPEMAC mapeia os pinos e geolocaliza-os instantaneamente.
            </p>
          </div>

          <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center text-center gap-3 bg-slate-50/50 hover:bg-slate-50 transition relative">
            <UploadCloud className="w-10 h-10 text-slate-400" />
            <div className="flex flex-col gap-0.5 font-sans select-none">
              <span className="text-xs font-semibold text-slate-700">Arraste seu arquivo KMZ/CSV ou clique para procurar</span>
              <span className="text-[10px] text-slate-400">Limites de até 50MB por arquivo (formatos .kmz, .kml ou .csv)</span>
            </div>
            <input
              type="file"
              accept=".kmz,.kml,.csv"
              onChange={handleFileChange}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
          </div>

          {importStatus && (
            <div className={`p-4 rounded-xl text-xs font-medium leading-relaxed ${
              importStatus.includes("✅") 
                ? "bg-emerald-50 text-emerald-800 border border-emerald-100" 
                : "bg-slate-50 text-slate-600 border border-slate-200 animate-pulse"
            }`}>
              {importStatus}
            </div>
          )}

          <div className="bg-slate-50 rounded-lg p-4 space-y-2 text-xs leading-relaxed text-slate-500">
            <b className="text-slate-700 font-bold uppercase text-[9px] tracking-wider font-mono block">Diretrizes de Upload do Amapá:</b>
            <p>· A planilha deve conter as colunas: <strong>etiqueta, logradouro, bairro, latitude, longitude, potencia, tipo_lampada</strong>.</p>
            <p>· Eventuais coordenadas duplicadas do mapa de iluminação de Macapá serão unificadas por similaridade de 5 metros quadráticos (deduplicação).</p>
          </div>
        </div>
      )}
    </div>
  );
}

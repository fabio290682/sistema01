import React, { useEffect, useRef, useState } from "react";
import { MapPin, Info, Tag, Layers, Flame, Navigation, Wrench } from "lucide-react";
import { PontoILP } from "../types";

interface MapPointsViewProps {
  pontos: PontoILP[];
  onOpenOSModal: (pontoEt: string, endereco: string, bairro: string) => void;
}

export default function MapPointsView({ pontos, onOpenOSModal }: MapPointsViewProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [selectedPonto, setSelectedPonto] = useState<PontoILP | null>(null);
  const [filterType, setFilterType] = useState<string>("all");
  const [mapInstance, setMapInstance] = useState<any>(null);
  const markersRef = useRef<any[]>([]);

  // Lamp coloring
  const LAMP_PRESETS: Record<string, { color: string; label: string }> = {
    "LED": { color: "#10b981", label: "LED" },
    "Vapor de Sódio": { color: "#f59e0b", label: "Vapor de Sódio" },
    "Vapor Metálico": { color: "#ef4444", label: "Vapor Metálico" },
    "Mista": { color: "#8b5cf6", label: "Mista / Especial" }
  };

  const getLampPreset = (lamp: string) => {
    if (lamp.includes("Sódio")) return LAMP_PRESETS["Vapor de Sódio"];
    if (lamp.includes("LED")) return LAMP_PRESETS["LED"];
    if (lamp.includes("Metálico")) return LAMP_PRESETS["Vapor Metálico"];
    return LAMP_PRESETS["Mista"];
  };

  // Center coordinate calculating
  const getMapCenter = () => {
    if (pontos.length === 0) return [0.038, -51.069];
    const lats = pontos.map(p => p.lat).filter(v => !isNaN(v));
    const lngs = pontos.map(p => p.lng).filter(v => !isNaN(v));
    return [
      lats.reduce((a, b) => a + b, 0) / lats.length,
      lngs.reduce((a, b) => a + b, 0) / lngs.length
    ];
  };

  // Set default selection
  useEffect(() => {
    if (pontos.length > 0 && !selectedPonto) {
      setSelectedPonto(pontos[0]);
    }
  }, [pontos, selectedPonto]);

  // Leaflet initialization
  useEffect(() => {
    const L = (window as any).L;
    if (!L || !mapContainerRef.current) return;

    // Destroys previous mapping if existing to prevent concurrent maps glitching
    if (mapInstance) {
      mapInstance.remove();
    }

    const center = getMapCenter();
    const map = L.map(mapContainerRef.current, { preferCanvas: true }).setView(center, 13);
    
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OSM Contributors",
      maxZoom: 19
    }).addTo(map);

    setMapInstance(map);

    // Initial positioning cleanup on unmount
    return () => {
      map.remove();
    };
  }, [pontos.length]);

  // Handle marker updates when filters or points list change
  useEffect(() => {
    const L = (window as any).L;
    if (!L || !mapInstance) return;

    // Clear previous markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    // Filter points based on category
    const filtered = pontos.filter(p => {
      if (filterType === "all") return true;
      if (filterType === "led") return p.lamp.includes("LED");
      if (filterType === "vs") return p.lamp.includes("Sódio");
      if (filterType === "vm") return p.lamp.includes("Metálico");
      return true;
    });

    filtered.forEach(p => {
      const preset = getLampPreset(p.lamp);
      const m = L.circleMarker([p.lat, p.lng], {
        radius: 6.5,
        fillColor: preset.color,
        color: "#ffffff",
        weight: 1.5,
        fillOpacity: 1
      });

      // Simple popup
      const popupContent = `
        <div style="font-family: inherit; font-size: 11px; font-weight: 500;">
          <b style="color: #1e293b; font-size: 12px;">${p.et}</b><br>
          <span style="color: #64748b;">📍 ${p.bairro} - ${p.end}</span><br>
          <div style="margin-top: 6px; font-weight: 700; color: ${preset.color};">💡 Lâmpada: ${p.lamp} (${p.pot})</div>
        </div>
      `;

      m.bindPopup(popupContent);
      m.addTo(mapInstance);

      m.on("click", () => {
        setSelectedPonto(p);
      });

      markersRef.current.push(m);
    });

  }, [mapInstance, filterType, pontos]);

  const selectPonto = (p: PontoILP) => {
    setSelectedPonto(p);
    if (mapInstance) {
      mapInstance.setView([p.lat, p.lng], 15);
    }
  };

  return (
    <div id="page-mapa-view" className="space-y-4">
      {/* Informative Header Banner */}
      <div className="bg-gradient-to-r from-teal-900 to-emerald-800 text-white p-4 rounded-xl flex items-center justify-between shadow-sm font-sans select-none">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-teal-500/20 flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5 text-teal-400" />
          </div>
          <div className="text-left">
            <h4 className="text-sm font-display font-medium tracking-tight text-white">Georreferenciamento de Ativos Operacionais</h4>
            <p className="text-[11px] text-teal-200/90 leading-normal mt-0.5">
              Visualização integrada e controle remoto de {pontos.length} pontos mapeados — Marabaixo I, Marabaixo III e Brasil Novo.
            </p>
          </div>
        </div>
        <div className="text-right hidden sm:block shrink-0">
          <span className="inline-flex items-center gap-1 bg-white/10 px-2.5 py-1 rounded-full text-[10px] font-mono tracking-tight text-teal-200 font-bold uppercase">
            FONTE: SEMIP MACAPÁ 2022
          </span>
        </div>
      </div>

      {/* Map Control Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-sm font-sans">
        <div className="flex flex-wrap items-center gap-2 select-none">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mr-1">Filtrar Ativos:</span>
          {[
            { id: "all", label: "Ver Todos", color: "bg-slate-400" },
            { id: "led", label: "💚 LED", color: "bg-teal-500" },
            { id: "vs", label: "🟡 Vapor Sódio", color: "bg-amber-400" },
            { id: "vm", label: "🔴 Vapor Metálico", color: "bg-red-500" },
          ].map((type) => (
            <button
              key={type.id}
              onClick={() => setFilterType(type.id)}
              className={`px-3 py-1 text-xs rounded-full font-semibold transition-all cursor-pointer ${
                filterType === type.id 
                  ? "bg-slate-800 text-white" 
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>

        {/* Dynamic distribution counters */}
        <div className="flex items-center gap-1.5 self-end sm:self-auto select-none font-mono text-[10px] font-bold text-slate-500">
          <span className="px-2 py-0.5 rounded bg-teal-50 text-teal-600">LED: {pontos.filter(p => p.lamp.includes("LED")).length}</span>
          <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-600">VS: {pontos.filter(p => p.lamp.includes("Sódio")).length}</span>
          <span className="px-2 py-0.5 rounded bg-red-50 text-red-600">VM: {pontos.filter(p => p.lamp.includes("Metálico")).length}</span>
        </div>
      </div>

      {/* Map with side panel Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Leaflet Frame */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm h-[500px] relative">
          <div 
            ref={mapContainerRef} 
            id="leafletMap" 
            className="w-full h-full z-10"
          >
            {!(window as any).L && (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 font-sans gap-2">
                <div className="w-6 h-6 rounded-full border-2 border-slate-300 border-t-teal-500 animate-spin"></div>
                <span className="text-xs">Carregando mapas interativos Leaflet...</span>
              </div>
            )}
          </div>
        </div>

        {/* Side Panel: Point Details Inspector */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between font-sans text-left">
          {selectedPonto ? (
            <div className="space-y-4">
              {/* Point Title header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-teal-500" />
                  <h4 className="text-sm font-display font-black text-slate-800 tracking-tight" id="inspector-asset-id">
                    {selectedPonto.et}
                  </h4>
                </div>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold uppercase ${
                  selectedPonto.status === "cadastrado" 
                    ? "bg-emerald-50 text-emerald-600" 
                    : selectedPonto.status === "manutencao" 
                      ? "bg-amber-100 text-amber-600 animate-pulse" 
                      : "bg-slate-100 text-slate-500"
                }`}>
                  {selectedPonto.status === "cadastrado" ? "OPERANDO" : selectedPonto.status}
                </span>
              </div>

              {/* Geographical address info */}
              <div className="space-y-2.5">
                <div className="flex flex-col gap-0.5">
                  <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">Endereço Confirmado</label>
                  <span className="text-xs text-slate-700 font-medium" id="inspector-address">{selectedPonto.end}</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">Bairro / Setor</label>
                  <span className="text-xs text-slate-700 font-bold" id="inspector-neighborhood">{selectedPonto.bairro}</span>
                </div>
                <div className="grid grid-cols-2 gap-3 pb-3 border-b border-slate-100/60">
                  <div className="flex flex-col gap-0.5">
                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">Latitude</label>
                    <span className="text-xs font-mono font-medium text-slate-600">{Number(selectedPonto.lat).toFixed(6)}</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">Longitude</label>
                    <span className="text-xs font-mono font-medium text-slate-600">{Number(selectedPonto.lng).toFixed(6)}</span>
                  </div>
                </div>
              </div>

              {/* Hardware specifications */}
              <div className="bg-slate-50 rounded-lg p-3 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Lâmpada Instalada:</span>
                  <span className="font-bold text-slate-800">{selectedPonto.lamp}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Potência:</span>
                  <span className="font-bold text-slate-800">{selectedPonto.pot}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Poste / Apoio:</span>
                  <span className="font-bold text-slate-800">{selectedPonto.poste} ({selectedPonto.alt})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Braço / Suporte:</span>
                  <span className="font-bold text-slate-800">{selectedPonto.braco}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Luminária:</span>
                  <span className="font-bold text-slate-800">{selectedPonto.lum}</span>
                </div>
              </div>

              {/* Action Buttons inside inspector */}
              <div className="flex flex-col gap-2 pt-2">
                <a
                  href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${selectedPonto.lat},${selectedPonto.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 text-white rounded-lg py-2 text-xs font-bold transition shadow-sm cursor-pointer"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Navegar via Street View</span>
                </a>
                <button
                  onClick={() => onOpenOSModal(selectedPonto.et, selectedPonto.end, selectedPonto.bairro)}
                  className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-900 border border-slate-700 text-white rounded-lg py-2 text-xs font-bold transition shadow-sm cursor-pointer"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Abrir Ordem de Serviço</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 py-12 gap-2">
              <Info className="w-8 h-8 text-slate-300" />
              <span className="text-xs">Selecione um ponto no mapa para vê-lo no inspetor</span>
            </div>
          )}

          {/* Quick list index */}
          <div className="mt-4 pt-3 border-t border-slate-100">
            <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Acesso Rápido a Setores</h5>
            <div className="grid grid-cols-2 gap-1 text-[10px] font-mono">
              {["Centro", "Marabaixo I", "Marabaixo III", "Buritizal"].map(sector => (
                <button
                  key={sector}
                  onClick={() => {
                    const found = pontos.find(p => p.bairro === sector);
                    if (found) selectPonto(found);
                  }}
                  className="text-left bg-slate-50 hover:bg-slate-100 p-1.5 rounded text-slate-600 font-semibold truncate hover:text-slate-900 cursor-pointer"
                  title={`Centralizar em ${sector}`}
                >
                  📌 {sector} ({pontos.filter(p => p.bairro === sector).length})
                </button>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

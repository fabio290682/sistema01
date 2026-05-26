import React, { useState, useRef, useEffect } from "react";
import { Sparkles, Send, X, Bot, ShieldCheck, User } from "lucide-react";

interface Message {
  sender: "user" | "bot";
  text: string;
}

interface AIChatBotProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AIChatBot({ isOpen, onClose }: AIChatBotProps) {
  if (!isOpen) return null;

  const [messages, setMessages] = useState<Message[]>([
    { sender: "bot", text: "Olá! Sou o assistente de iluminação inteligente MacapáLuz AI Assistant. Posso analisar dados operacionais, calcular economia de transição LED e ROI do parque público instantaneamente. Como posso te auxiliar hoje?" }
  ]);
  const [inputMsg, setInputMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || inputMsg;
    if (!text.trim()) return;

    if (!textToSend) setInputMsg("");
    setMessages(prev => [...prev, { sender: "user", text }]);
    setLoading(true);

    try {
      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await response.json();
      setMessages(prev => [...prev, { sender: "bot", text: data.text || "Desculpe, ocorreu um erro inesperado ao formular a resposta." }]);
    } catch (e: any) {
      setMessages(prev => [...prev, { sender: "bot", text: `Erro de rede: ${e.message || e}. Por favor, verifique se o servidor Express está ativo.` }]);
    } finally {
      setLoading(false);
    }
  };

  const quickQuestions = [
    { label: "💡 Economia LED", text: "Qual a economia estimada se trocarmos todas as lâmpadas de Vapor de Sódio por LED em Macapá?" },
    { label: "🔧 Ordens de Serviço", text: "Quais as frentes operacionais prioritárias de OS no momento?" },
    { label: "🛡️ Garantia de Estoque", text: "Como o IPCadastro previne trocas desnecessárias de itens cobertos por garantia?" }
  ];

  return (
    <div id="ai-chat-dock" className="fixed right-6 bottom-6 w-96 h-[500px] bg-slate-900 text-slate-100 border border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col font-sans">
      {/* Bot Header bar with sparkles */}
      <div className="px-4 py-3 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
            <Sparkles className="w-4.5 h-4.5 text-indigo-400 animate-pulse" />
          </div>
          <div className="text-left leading-normal">
            <h4 className="text-xs font-display font-medium tracking-tight text-white flex items-center gap-1">
              <span>MacapáLuz AI Assistant</span>
              <span className="text-[8px] uppercase tracking-wide bg-indigo-500/20 text-indigo-300 font-bold px-1 rounded">GEMINI</span>
            </h4>
            <span className="text-[9px] text-slate-400 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-400 inline" />
              <span>Conexão Segura Full-Stack</span>
            </span>
          </div>
        </div>
        <button
          onClick={onClose}
          id="btn-close-ai-chat"
          className="text-slate-400 hover:text-white transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Bubble Message Dialog */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 select-text">
        {messages.map((m, idx) => {
          const isBot = m.sender === "bot";
          return (
            <div key={idx} className={`flex gap-2.5 ${isBot ? "justify-start text-left" : "justify-end text-right"}`}>
              {isBot && (
                <div className="w-6 h-6 rounded-full bg-indigo-500/15 shrink-0 flex items-center justify-center border border-indigo-500/20">
                  <Bot className="w-3.5 h-3.5 text-indigo-400" />
                </div>
              )}
              <div className={`text-xs max-w-[260px] p-3 rounded-2xl whitespace-pre-wrap leading-relaxed shadow-sm ${
                isBot 
                  ? "bg-slate-800 text-slate-200 rounded-tl-sm border border-slate-700/60" 
                  : "bg-indigo-600 text-white rounded-tr-sm"
              }`}>
                {m.text}
              </div>
              {!isBot && (
                <div className="w-6 h-6 rounded-full bg-slate-800 shrink-0 flex items-center justify-center border border-slate-700">
                  <User className="w-3.5 h-3.5 text-slate-300" />
                </div>
              )}
            </div>
          );
        })}

        {/* Loading loader */}
        {loading && (
          <div className="flex gap-2.5 justify-start text-left">
            <div className="w-6 h-6 rounded-full bg-indigo-500/15 shrink-0 flex items-center justify-center border border-indigo-500/20">
              <Bot className="w-3.5 h-3.5 text-indigo-400" />
            </div>
            <div className="bg-slate-800 text-slate-400 p-3 rounded-2xl rounded-tl-sm border border-slate-700/60 shadow-sm flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce delay-75"></span>
              <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce delay-150"></span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick sample Questions panel */}
      {messages.length === 1 && (
        <div className="p-3 border-t border-slate-800/50 bg-slate-950/20 flex flex-col gap-1.5 select-none text-left">
          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest font-mono">Dúvidas Frequentes do Painel:</span>
          <div className="flex flex-wrap gap-1">
            {quickQuestions.map((q, i) => (
              <button
                key={i}
                onClick={() => handleSend(q.text)}
                className="text-[10px] bg-slate-800/50 hover:bg-indigo-500 hover:text-slate-950 text-slate-300 font-semibold px-2 py-1.5 rounded-lg border border-slate-700/50 cursor-pointer transition truncate max-w-full"
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input keyboard controls */}
      <div className="p-3.5 bg-slate-950 border-t border-slate-800 flex gap-2">
        <input
          type="text"
          value={inputMsg}
          onChange={(e) => setInputMsg(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Perguntar ao MacapáLuz AI Assistant..."
          className="flex-1 text-xs bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:ring-1 focus:ring-indigo-500 placeholder-slate-500"
        />
        <button
          onClick={() => handleSend()}
          id="btn-send-ai-message"
          className="w-10 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-500 flex items-center justify-center shrink-0 cursor-pointer transition shadow-md shadow-indigo-600/10"
        >
          <Send className="w-4 h-4 text-white" />
        </button>
      </div>
    </div>
  );
}

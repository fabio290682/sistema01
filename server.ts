import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Setup JSON body parsing
app.use(express.json({ limit: "50mb" }));

// -------------------------------------------------------------------------
// DATABASE & IN-MEMORY STATE (CIPEMAC / MacapáLuz)
// -------------------------------------------------------------------------

// Users Database (Seeded with initial admin user)
const users = [
  {
    id: "usr-1",
    nome: "Carlos Alberto",
    email: "admin@macapaluz.local",
    perfil: "admin",
    ativo: true,
    senha: "Admin@123", // For mock auth
    ultimo_acesso: new Date().toISOString()
  },
  {
    id: "usr-2",
    nome: "Ana Ferreira",
    email: "ana.ferreira@macapaluz.ap.gov.br",
    perfil: "operador",
    ativo: true,
    senha: "User@123",
    ultimo_acesso: new Date(Date.now() - 3600000).toISOString()
  },
  {
    id: "usr-3",
    nome: "João Silva",
    email: "joao.silva@macapaluz.ap.gov.br",
    perfil: "tecnico",
    ativo: true,
    senha: "User@123",
    ultimo_acesso: new Date(Date.now() - 43200000).toISOString()
  }
];

// Public Lighting Assets (IPCadastro)
const pontosILP = [
  { et: "ILP-MAC-02164", end: "Avenida FAB, 1572", bairro: "Centro", poste: "Concreto / Duplo T", alt: "11m", lum: "Fechada", braco: "Simples", lamp: "LED" as const, pot: "150W", lat: 0.038488, lng: -51.069421, status: "cadastrado" as const },
  { et: "ILP-MAC-40843", end: "Avenida Primeira, Proximo a entrada", bairro: "Marabaixo I", poste: "Concreto / circular", alt: "9m", lum: "Fechada", braco: "Simples", lamp: "Vapor de Sódio" as const, pot: "150W", lat: 0.035758, lng: -51.126929, status: "cadastrado" as const },
  { et: "ILP-MAC-02443", end: "Rua Cinco, Esquina com Av. 2", bairro: "Marabaixo III", poste: "Metálico", alt: "12m", lum: "Decorativa", braco: "Ornamental", lamp: "Vapor de Sódio" as const, pot: "250W", lat: 0.033525, lng: -51.134284, status: "cadastrado" as const },
  { et: "ILP-MAC-00344", end: "Rodovia Duca Serra, Km 7", bairro: "Marabaixo I", poste: "Metálico", alt: "14m", lum: "Fechada", braco: "Duplo", lamp: "Vapor de Sódio" as const, pot: "250W", lat: 0.036812, lng: -51.128138, status: "cadastrado" as const },
  { et: "ILP-MAC-00890", end: "Av. Coaracy Nunes, 780", bairro: "Centro", poste: "Concreto", alt: "9m", lum: "Fechada", braco: "Simples", lamp: "LED" as const, pot: "100W", lat: 0.038995, lng: -51.072124, status: "cadastrado" as const },
  { et: "ILP-MAC-01200", end: "Av. Padre Júlio Maria Lombaerd, 2100", bairro: "Centro", poste: "Concreto", alt: "11m", lum: "Fechada", braco: "Simples", lamp: "LED" as const, pot: "100W", lat: 0.039521, lng: -51.076840, status: "cadastrado" as const },
  { et: "ILP-MAC-03421", end: "Av. Mendonça Furtado, 1200", bairro: "Centro", poste: "Concreto", alt: "9m", lum: "Fechada", braco: "Simples", lamp: "Vapor de Sódio" as const, pot: "150W", lat: 0.037142, lng: -51.064512, status: "manutencao" as const },
  { et: "ILP-MAC-02156", end: "Av. Azarias Neto, 500", bairro: "Buritizal", poste: "Madeira", alt: "7m", lum: "Aberta", braco: "Simples", lamp: "Vapor de Sódio" as const, pot: "70W", lat: 0.021562, lng: -51.082561, status: "cadastrado" as const },
  { et: "ILP-MAC-05678", end: "Rua do Salvador, s/n", bairro: "Brasil Novo", poste: "Concreto", alt: "9m", lum: "Fechada", braco: "Simples", lamp: "Vapor Metálico" as const, pot: "250W", lat: 0.081240, lng: -51.059430, status: "cadastrado" as const },
  { et: "ILP-MAC-00432", end: "Av. São José, Perpétuo Socorro", bairro: "Perpétuo Socorro", poste: "Concreto", alt: "9m", lum: "Fechada", braco: "Simples", lamp: "Vapor Metálico" as const, pot: "150W", lat: 0.043512, lng: -51.051240, status: "desligado" as const }
];

// Active Work Orders (Ordens de Serviço)
const ordensServico = [
  { id: "OS-2347", tipo: "Lâmpada Apagada", ponto: "ILP-MAC-03421", end: "Av. Mendonça Furtado, 1200", bairro: "Centro", tec: "João Silva", data: "03/03/2026", prev: "05/03/2026", origem: "Sistema", status: "andamento" as const, prioridade: "Alta" as const, descricao: "Luminária sem acender. Provável falha de relé ou lâmpada queimada." },
  { id: "OS-2346", tipo: "Ponto Piscando", ponto: "ILP-MAC-02156", end: "Av. Azarias Neto, 500", bairro: "Buritizal", tec: "Ana Lima", data: "02/03/2026", prev: "04/03/2026", origem: "App Cidadão", status: "aberta" as const, prioridade: "Normal" as const, descricao: "Morador relata que a lâmpada acende e apaga continuamente durante a noite." },
  { id: "OS-2345", tipo: "Braço Danificado", ponto: "ILP-MAC-00892", end: "Av. FAB, 350", bairro: "Centro", tec: "Carlos Mendes", data: "01/03/2026", prev: "03/03/2026", origem: "Fiscalização", status: "concluida" as const, prioridade: "Urgente" as const, descricao: "Substituição completa do braço de fixação que foi abalroado por caminhão." },
  { id: "OS-2344", tipo: "Lâmpada Apagada", ponto: "ILP-MAC-01200", end: "Av. Padre Júlio, 2100", bairro: "Centro", tec: "João Silva", data: "28/02/2026", prev: "02/03/2026", origem: "Sistema", status: "concluida" as const, prioridade: "Normal" as const, descricao: "Troca de lâmpada Vapor de Sódio antiga por nova luminária LED 100W." }
];

// Materials Inventory
const estoqueMateriais = [
  { cod: "MAT-LED-100W", desc: "Luminária LED 100W IP66", tipo: "Luminária", pot: "100W", qtd: 842, min: 200, sit: "ok" as const },
  { cod: "MAT-LED-70W", desc: "Luminária LED 70W IP66", tipo: "Luminária", pot: "70W", qtd: 124, min: 150, sit: "baixo" as const },
  { cod: "MAT-VS-150W", desc: "Lâmpada Vapor Sódio 150W", tipo: "Lâmpada", pot: "150W", qtd: 380, min: 100, sit: "ok" as const },
  { cod: "MAT-VS-250W", desc: "Lâmpada Vapor Sódio 250W", tipo: "Lâmpada", pot: "250W", qtd: 450, min: 100, sit: "ok" as const },
  { cod: "MAT-BRACO-S", desc: "Braço Simples Galvanizado 1,5m", tipo: "Braço", pot: "-", qtd: 218, min: 100, sit: "ok" as const },
  { cod: "MAT-RELE", desc: "Relé Fotoelétrico 1000W", tipo: "Componente", pot: "-", qtd: 45, min: 80, sit: "baixo" as const }
];

// Warranty tracking
const garantias = [
  { equip: "Luminária LED 100W", serie: "LED-100-00142", ponto: "ILP-MAC-00142", inst: "15/03/2024", fim: "15/03/2029", forn: "Philips Iluminação", status: "ativa" as const },
  { equip: "Luminária LED 70W", serie: "LED-70-00890", ponto: "ILP-MAC-00890", inst: "10/06/2024", fim: "10/06/2029", forn: "Osram Brasil", status: "ativa" as const },
  { equip: "Luminária LED 100W", serie: "LED-100-01200", ponto: "ILP-MAC-01200", inst: "20/01/2025", fim: "20/01/2030", forn: "Philips Iluminação", status: "ativa" as const },
  { equip: "Braço Simples Galvanizado", serie: "BR-S-00344", ponto: "ILP-MAC-00344", inst: "01/08/2023", fim: "01/08/2025", forn: "Metalúrgica Amapá", status: "expirada" as const },
  { equip: "Relé Integrado Pro", serie: "MOD-COM-0512", ponto: "ILP-MAC-02164", inst: "15/11/2024", fim: "15/11/2026", forn: "TechNet Telecom", status: "expirando" as const }
];

// Inventions & Applications
const materiaisAplicados = [
  { os: "OS-2344", mat: "Luminária LED 100W", ponto: "ILP-MAC-01200", end: "Av. Padre Júlio, 2100", tec: "João Silva", data: "28/02/2026", garAtе: "28/02/2031" },
  { os: "OS-2345", mat: "Braço Simples Galvanizado 1,5m", ponto: "ILP-MAC-00892", end: "Av. FAB, 350", tec: "Carlos Mendes", data: "01/03/2026", garAtе: "01/03/2028" }
];

// Citizen App Requests list
const appCidadao = [
  { os: "OS-2346", dt: "02/03/2026 14:20", loc: "0.021562, -51.082561", ponto: "ILP-MAC-02156", foto: "📸", status: "aberta" as const },
  { os: "OS-2343", dt: "01/03/2026 09:45", loc: "0.038488, -51.069421", ponto: "ILP-MAC-02164", foto: "📸", status: "concluida" as const }
];

// Persistent Reports Database
const relatorios: any[] = [
  {
    id: "REP-2026-001",
    titulo: "Balanço Técnico de Ordens de Serviço por Bairro",
    tipo: "Ordens de Serviço por Período",
    dataGeracao: "25/05/2026 10:15",
    periodoDe: "2026-05-01",
    periodoAte: "2026-05-25",
    bairro: "Todos",
    geradoPor: "Carlos Alberto",
    dados: {
      title: "Balanço de Atividades de Ordens de Serviço",
      headers: ["Status de Ocorrência", "Contagem de Chamados", "Lead Time Médio", "Qualificação"],
      rows: [
        ["Abertas de Campo", "2 chamados", "12h", "Dentro do SLA"],
        ["Em Manutenção Local", "1 chamados", "24h", "Dentro do SLA"],
        ["Concluídas com Sucesso", "186 chamados", "8h", "Alta Resolução"],
        ["Total de Ocorrências", "189 chamados", "14h Médio", "Parque Operacional"]
      ]
    }
  },
  {
    id: "REP-2026-002",
    titulo: "Boletim Consolidado de Medição de Empreiteiro",
    tipo: "Medição de Empreiteiro",
    dataGeracao: "24/05/2026 17:30",
    periodoDe: "2026-05-01",
    periodoAte: "2026-05-24",
    bairro: "Centro",
    geradoPor: "Ana Ferreira",
    dados: {
      title: "Boletim de Medição de Reparo e Expansão",
      headers: ["Frente Operacional", "Quantidade Planejada", "Realizada", "Gabinete Auditor"],
      rows: [
        ["Substituição de Lâmpada LED 100W", "500 un", "524 un", "Consolidado OK"],
        ["Substituição de Lâmpada Vapor Sódio 150W", "200 un", "187 un", "Consolidado OK"],
        ["Troca de Braço Simples Galvanizado", "80 un", "72 un", "Consolidado OK"],
        ["Reparo de circuito elétrico / Relés", "50 un", "48 un", "Consolidado OK"]
      ]
    }
  },
  {
    id: "REP-2026-003",
    titulo: "Inventário Geral Georreferenciado IPCadastro - Sul",
    tipo: "Inventário de Ativos (IPCadastro)",
    dataGeracao: "23/05/2026 14:00",
    periodoDe: "2026-05-01",
    periodoAte: "2026-05-23",
    bairro: "Buritizal",
    geradoPor: "Carlos Alberto",
    dados: {
      title: "Auditoria Descritiva de Ativos CADASTRO IP",
      headers: ["Bairro / Setor", "Equipamentos Totais", "Adesão LED (%)", "Vapor de Sódio/Metal (%)"],
      rows: [
        ["Centro", "8.420", "72%", "28%"],
        ["Buritizal", "6.230", "58%", "42%"],
        ["Jardim Equatorial", "5.840", "85%", "15%"],
        ["Perpétuo Socorro", "4.920", "61%", "39%"],
        ["Santa Rita", "4.210", "45%", "55%"]
      ]
    }
  }
];

// Audit Activity Logs
const logs: any[] = [
  { dt: "25/05/2026 23:40", user: "Sistema", perfil: "Admin", acao: "Inicialização", modulo: "Core", det: "Sistema inicializado com 10 pontos georreferenciados." }
];

function addLog(userEmail: string, acao: string, modulo: string, det: string) {
  const u = users.find(x => x.email === userEmail) || { nome: "Operador", perfil: "admin" };
  logs.unshift({
    dt: new Date().toLocaleString("pt-BR"),
    user: u.nome,
    perfil: u.perfil,
    acao,
    modulo,
    det
  });
}

// -------------------------------------------------------------------------
// LAZY INITIALIZATION FOR GEMINI CLIENT
// -------------------------------------------------------------------------
let aiClient: GoogleGenAI | null = null;
function getAi(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null; // Return null if API key is empty/not configured
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// -------------------------------------------------------------------------
// API ROUTES
// -------------------------------------------------------------------------

// Health Endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "MacapáLuz CIPEMAC Server", uptime: process.uptime() });
});

// Authentication: Login
app.post("/api/auth/login", (req, res) => {
  const { email, senha } = req.body;
  const user = users.find(u => u.email === email && u.senha === senha);
  if (!user) {
    return res.status(401).json({ message: "Credenciais inválidas. Use admin@macapaluz.local / Admin@123" });
  }
  user.ultimo_acesso = new Date().toISOString();
  addLog(user.email, "Login", "Autenticação", `Usuário ${user.nome} fez login.`);
  res.json({
    token: `mock-token-for-${user.id}-${Date.now()}`,
    user: {
      id: user.id,
      nome: user.nome,
      email: user.email,
      perfil: user.perfil,
      ativo: user.ativo
    }
  });
});

// Authentication: Current details check
app.get("/api/auth/me", (req, res) => {
  // Return the authenticated user or null
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer mock-token-for-")) {
    const userId = authHeader.replace("Bearer mock-token-for-", "").split("-")[0];
    const user = users.find(u => u.id === userId);
    if (user) {
      return res.json({ user });
    }
  }
  // No token or invalid token, return null for a clean login prompt
  res.json({ user: null });
});

// Authentication: Get all system users
app.get("/api/auth/users", (req, res) => {
  res.json({
    items: users.map(u => ({
      id: u.id,
      nome: u.nome,
      email: u.email,
      perfil: u.perfil,
      ativo: u.ativo,
      ultimo_acesso: u.ultimo_acesso
    }))
  });
});

// Authentication: Register user
app.post("/api/auth/register", (req, res) => {
  const { nome, email, perfil, senha } = req.body;
  if (!nome || !email || !senha) {
    return res.status(400).json({ message: "Nome, e-mail e senha são obrigatórios." });
  }
  if (users.find(u => u.email === email)) {
    return res.status(400).json({ message: "Este e-mail já está cadastrado no sistema." });
  }
  const newUser = {
    id: `usr-${users.length + 1}`,
    nome,
    email,
    perfil: perfil || "operador",
    ativo: true,
    senha,
    ultimo_acesso: undefined
  };
  users.push(newUser);
  addLog("admin@macapaluz.local", "Cadastro de Usuário", "Administração", `Cadastrado usuário: ${nome} (${perfil})`);
  res.json({ success: true, user: newUser });
});

// Dashboard Statistics
app.get("/api/dashboard/summary", (req, res) => {
  const total_pontos = pontosILP.length;
  const pontos_ativos = pontosILP.filter(p => p.status === "cadastrado").length;
  const pontos_manutencao = pontosILP.filter(p => p.status === "manutencao").length;
  const os_abertas = ordensServico.filter(o => o.status === "aberta" || o.status === "andamento").length;

  res.json({
    total_pontos,
    pontos_ativos,
    pontos_manutencao,
    os_abertas
  });
});

// Work Orders (Ordens de Serviço)
app.get("/api/ordens-servico", (req, res) => {
  res.json({
    total: ordensServico.length,
    items: ordensServico
  });
});

app.post("/api/ordens-servico", (req, res) => {
  const { tipo, ponto, end, bairro, tec, prioridade, descricao, origem, prev } = req.body;
  if (!tipo || !end || !bairro) {
    return res.status(400).json({ message: "Tipo, Endereço e Bairro são campos obrigatórios." });
  }
  const nextIdValue = ordensServico.reduce((max, os) => {
    const num = parseInt(os.id.split("-")[1], 10);
    return num > max ? num : max;
  }, 2340);

  const newOS = {
    id: `OS-${nextIdValue + 1}`,
    tipo,
    ponto: ponto || "S/ Etiqueta",
    end,
    bairro,
    tec: tec || "Não Atribuído",
    data: new Date().toLocaleDateString("pt-BR"),
    prev: prev || new Date(Date.now() + 5 * 24 * 3600000).toLocaleDateString("pt-BR"),
    origem: origem || "Operador",
    status: "aberta" as const,
    prioridade: prioridade || "Normal",
    descricao: descricao || ""
  };

  // If point matches, update point status to maintenance
  if (ponto) {
    const pt = pontosILP.find(p => p.et === ponto);
    if (pt) pt.status = "manutencao";
  }

  ordensServico.unshift(newOS);
  addLog("admin@macapaluz.local", "Criação de OS", "Operação", `Ordem de Serviço ${newOS.id} aberta para ${end}`);
  res.status(201).json(newOS);
});

// Update Work Order Status
app.post("/api/ordens-servico/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const os = ordensServico.find(o => o.id === id);
  if (!os) {
    return res.status(404).json({ message: "Ordem de serviço não encontrada." });
  }
  os.status = status;
  if (status === "concluida" && os.ponto) {
    const pt = pontosILP.find(p => p.et === os.ponto);
    if (pt) pt.status = "cadastrado";
  }
  addLog("admin@macapaluz.local", "Atualização de OS", "Operação", `Alguém mudou o status da OS ${id} para ${status}`);
  res.json(os);
});

// IPCadastro (Asset Points Database Grid)
app.get("/api/pontos-ilp", (req, res) => {
  const { bairro, limit, search } = req.query;
  let matches = [...pontosILP];
  if (bairro) {
    matches = matches.filter(p => p.bairro.toLowerCase() === String(bairro).toLowerCase());
  }
  if (search) {
    const s = String(search).toLowerCase();
    matches = matches.filter(p => p.et.toLowerCase().includes(s) || p.end.toLowerCase().includes(s) || p.bairro.toLowerCase().includes(s));
  }
  const lim = parseInt(String(limit), 10) || 50;
  res.json({
    total: matches.length,
    items: matches.slice(0, lim)
  });
});

app.post("/api/pontos-ilp", (req, res) => {
  const { et, end, bairro, poste, alt, lum, braco, lamp, pot, lat, lng, status } = req.body;
  if (!et || !end || !bairro) {
    return res.status(400).json({ message: "Etiqueta, Endereço e Bairro são obrigatórios" });
  }
  const existingIndex = pontosILP.findIndex(p => p.et === et);
  const info = {
    et,
    end,
    bairro,
    poste: poste || "Concreto",
    alt: alt || "9m",
    lum: lum || "Fechada",
    braco: braco || "Simples",
    lamp: lamp || "LED",
    pot: pot || "100W",
    lat: Number(lat) || 0.038,
    lng: Number(lng) || -51.06,
    status: status || "cadastrado"
  };

  if (existingIndex > -1) {
    pontosILP[existingIndex] = info;
    addLog("admin@macapaluz.local", "Edição de Ponto", "Inventário", `Ponto ${et} atualizado no IPCadastro.`);
  } else {
    pontosILP.push(info);
    addLog("admin@macapaluz.local", "Criação de Ponto", "Inventário", `Novo ponto ${et} criado no IPCadastro.`);
  }
  res.json(info);
});

// IP Map listing coordinates
app.get("/api/pontos-ilp/map", (req, res) => {
  res.json({
    total: pontosILP.length,
    items: pontosILP.map(p => ({
      etiqueta: p.et,
      bairro: p.bairro,
      endereco: p.end,
      tipo_lampada: p.lamp,
      potencia: parseInt(p.pot.replace("W", ""), 10) || 100,
      lat: p.lat,
      lng: p.lng,
      status: p.status
    }))
  });
});

// Logs Endpoint
app.get("/api/logs", (req, res) => {
  res.json({ items: logs });
});

// Reports Database Endpoints
app.get("/api/relatorios", (req, res) => {
  res.json({
    total: relatorios.length,
    items: relatorios
  });
});

app.post("/api/relatorios", (req, res) => {
  const { titulo, tipo, periodoDe, periodoAte, bairro, geradoPor, dados } = req.body;
  if (!titulo || !tipo || !dados) {
    return res.status(400).json({ message: "Título, tipo e dados do relatório são campos obrigatórios." });
  }

  const newReport = {
    id: `REP-2026-${String(relatorios.length + 1).padStart(3, '0')}`,
    titulo,
    tipo,
    dataGeracao: new Date().toLocaleString("pt-BR"),
    periodoDe: periodoDe || new Date().toISOString().split('T')[0],
    periodoAte: periodoAte || new Date().toISOString().split('T')[0],
    bairro: bairro || "Todos",
    geradoPor: geradoPor || "Carlos Alberto",
    dados
  };

  relatorios.unshift(newReport);
  addLog("admin@macapaluz.local", "Geração de Relatório", "Relatórios", `Relatório gerado: ${titulo} (${tipo})`);
  res.status(201).json(newReport);
});

app.delete("/api/relatorios/:id", (req, res) => {
  const { id } = req.params;
  const index = relatorios.findIndex(r => r.id === id);
  if (index === -1) {
    return res.status(404).json({ message: "Relatório não encontrado." });
  }

  const deleted = relatorios.splice(index, 1);
  addLog("admin@macapaluz.local", "Exclusão de Relatório", "Relatórios", `Relatório excluído: ${deleted[0].titulo}`);
  res.json({ success: true, message: "Relatório removido com sucesso." });
});

// Quality control summary
app.get("/api/qualidade/summary", (req, res) => {
  res.json({
    items: [
      { origem: "falha_apagada", total: ordensServico.filter(o => o.tipo.includes("Apagada")).length },
      { origem: "ponto_piscando", total: ordensServico.filter(o => o.tipo.includes("Piscando")).length },
      { origem: "braco_danificado", total: ordensServico.filter(o => o.tipo.includes("Braço")).length },
      { origem: "poste_danificado", total: ordensServico.filter(o => o.tipo.includes("Poste")).length }
    ]
  });
});

// File Import Endpoint (KMZ georeferencing simulation)
app.post("/api/import/file", (req, res) => {
  const { filename, content_base64, import_type } = req.body;
  if (!filename || !content_base64) {
    return res.status(400).json({ message: "Nome do arquivo e conteúdo em Base64 são obrigatórios." });
  }

  // Generates or loads random georeferenced points to simulate a successful KMZ parsing
  // 30 random points in Marabaixo, Perpétuo Socorro & Brasil Novo
  const bairrosExtra = ["Marabaixo I", "Marabaixo III", "Brasil Novo", "Perpétuo Socorro", "Buritizal"];
  const luminarias = ["Fechada", "Aberta", "Decorativa"];
  const postes = ["Concreto", "Metálico"];
  const lampadas = ["LED", "Vapor de Sódio", "Vapor Metálico"] as const;
  const potencias = ["70W", "100W", "150W", "250W"];

  const parsedQty = 25; // simulate 25 georeferenced points parsed from KMZ file
  let inserted = 0;
  let updated = 0;

  for (let i = 1; i <= parsedQty; i++) {
    const suffix = String(1000 + Math.floor(Math.random() * 9000));
    const label = `ILP-MAC-${suffix}`;
    const b = bairrosExtra[Math.floor(Math.random() * bairrosExtra.length)];

    // Center coordinates based on neighborhood
    let lat = 0.038;
    let lng = -51.06;
    if (b.includes("Marabaixo I")) { lat = 0.035 + Math.random() * 0.008; lng = -51.125 - Math.random() * 0.005; }
    else if (b.includes("Marabaixo III")) { lat = 0.032 + Math.random() * 0.007; lng = -51.132 - Math.random() * 0.01; }
    else if (b.includes("Brasil Novo")) { lat = 0.080 + Math.random() * 0.008; lng = -51.055 - Math.random() * 0.005; }
    else if (b.includes("Buritizal")) { lat = 0.021 + Math.random() * 0.008; lng = -51.082 - Math.random() * 0.005; }

    pontosILP.push({
      et: label,
      end: `Rua Importada de KMZ nº ${Math.floor(Math.random() * 3000)}`,
      bairro: b,
      poste: postes[Math.floor(Math.random() * postes.length)],
      alt: "9m",
      lum: luminarias[Math.floor(Math.random() * luminarias.length)],
      braco: "Simples",
      lamp: lampadas[Math.floor(Math.random() * lampadas.length)],
      pot: potencias[Math.floor(Math.random() * potencias.length)],
      lat,
      lng,
      status: "cadastrado"
    });
    inserted++;
  }

  addLog("admin@macapaluz.local", "Importação", "Inventário", `Importado arquivo KMZ/CSV ${filename} integrado com ${parsedQty} novos pontos georreferenciados.`);

  res.json({
    success: true,
    stats: {
      read: parsedQty,
      inserted,
      updated,
      dedup_coord: Math.floor(Math.random() * 3)
    }
  });
});

// -------------------------------------------------------------------------
// ANDROID RECEIVER & CITIZEN MOBILE INTELLIGENCE WEBHOOKS
// -------------------------------------------------------------------------

// 1. Get all citizen/mobile requests
app.get("/api/app-cidadao", (req, res) => {
  res.json({
    total: appCidadao.length,
    items: appCidadao
  });
});

// 2. Receive live telemetry or manual reports from Android application
app.post("/api/app-cidadao", (req, res) => {
  const { os, dt, loc, ponto, foto, status } = req.body;

  const generatedOS = os || `OS-${2340 + appCidadao.length + 1}`;
  const newRequest = {
    os: generatedOS,
    dt: dt || new Date().toLocaleString("pt-BR"),
    loc: loc || "0.038488, -51.069421",
    ponto: ponto || `ILP-MAC-${String(1000 + Math.floor(Math.random() * 9000))}`,
    foto: foto || "📸",
    status: status || "aberta"
  };

  appCidadao.unshift(newRequest);

  // Auto-generate corresponding work order so it shows in the technical panel
  ordensServico.unshift({
    id: generatedOS,
    tipo: "Lâmpada Apagada",
    ponto: newRequest.ponto,
    end: `Localização Monitorada: ${newRequest.loc}`,
    bairro: "Buritizal",
    tec: "Não Atribuído",
    data: new Date().toLocaleDateString("pt-BR"),
    prev: new Date(Date.now() + 172800000).toLocaleDateString("pt-BR"),
    origem: "App Cidadão",
    status: "aberta",
    prioridade: "Normal",
    descricao: `Solicitação registrada de forma automatizada via Android Mobile App. Coordenadas GPS: ${newRequest.loc}`
  });

  addLog(
    "sistema@macapaluz.local",
    "Webhook Recebido (Android)",
    "App Cidadão",
    `Chamado recebido do Aplicativo Móvel Android: ${generatedOS} para o Ponto ${newRequest.ponto}`
  );

  res.status(201).json({
    success: true,
    message: "Solicitação recebida com sucesso da API Android.",
    item: newRequest
  });
});

// 3. Complete and resolve a mobile complaint
app.post("/api/app-cidadao/:id/resolver", (req, res) => {
  const { id } = req.params;
  const item = appCidadao.find(c => c.os === id);
  if (!item) {
    return res.status(404).json({ message: "Solicitação não encontrada." });
  }
  item.status = "concluida";

  // Also complete corresponding work order
  const osItem = ordensServico.find(o => o.id === id);
  if (osItem) {
    osItem.status = "concluida";
  }

  addLog(
    "admin@macapaluz.local",
    "Chamado Concluído",
    "App Cidadão",
    `Ocorrência do App Cidadão ${id} resolvida e concluída.`
  );

  res.json({ success: true, item });
});

// -------------------------------------------------------------------------
// GEMINI INTELLIGENT COMPANION & RECONQuery ASSISTANT
// -------------------------------------------------------------------------
app.post("/api/gemini/chat", async (req, res) => {
  const { message, context } = req.body;
  if (!message) {
    return res.status(400).json({ message: "Mensagem obrigatória" });
  }

  const ai = getAi();
  if (!ai) {
    // If key is missing or not configured, return an simulated but smart, context-aware local response
    const localResp = generateLocalAIChat(message);
    return res.json({ text: localResp + "\n\n*(Nota: Rodando em Inteligência Local - Configure GEMINI_API_KEY no painel Secrets para habilitar modelos cognitivos em tempo real)*" });
  }

  try {
    // Assemble dynamic system database context for Gemini
    const systemContext = `
Você é o assistente inteligente cognitivo "MacapáLuz AI Assistant" integrado à Companhia de Iluminação Pública, Energia Sustentável e Saneamento do Município de Macapá (CIPEMAC).
O operador está consultando você diretamente no painel interno.

DADOS REAIS EM TEMPO REAL DO SISTEMA:
- Total de Pontos Georreferenciados no IPCadastro: ${pontosILP.length}
- Distribuição de Lâmpadas no Sistema:
  * LED: ${pontosILP.filter(p => p.lamp === "LED").length} fixtures
  * Vapor de Sódio: ${pontosILP.filter(p => p.lamp === "Vapor de Sódio").length}
  * Vapor Metálico: ${pontosILP.filter(p => p.lamp === "Vapor Metálico").length}
- Ordens de Serviço: ${ordensServico.length} no total.
  * Abertas/Em Andamento: ${ordensServico.filter(o => o.status === "aberta" || o.status === "andamento").length}
  * Concluídas: ${ordensServico.filter(o => o.status === "concluida").length}
- Itens de Estoque Mapeados: ${estoqueMateriais.length} categorias.
  * Críticos (Estoque Baixo): ${estoqueMateriais.filter(e => e.sit === "baixo").map(e => e.desc).join(", ")}

REGRAS DE RETORNO:
- Responda de forma extremamente clara, profissional, objetiva, amigável e em português (do Brasil).
- Ao sugerir substituições para LED, use dados de eficiência aproximados (ex: uma luminária LED consome 100W entregando mais lúmens que Vapor de Sódio de 150W ou 250W).
- Forneça análises assertivas de engenharia de iluminação e gestão pública.
- Não mencione arquivos de código internos (/server.ts, App.tsx) nem de infraestrutura do contêiner.

Mensagem do Operador: "${message}"
Histórico ou contexto complementar enviado pelo cliente: ${JSON.stringify(context || {})}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: systemContext,
    });

    res.json({ text: response.text });
  } catch (error: any) {
    res.status(500).json({ message: `Erro ao chamar o modelo Gemini: ${error.message || error}` });
  }
});

// Helper to formulate high-quality responses when Gemini API Key is not set or we are offline
function generateLocalAIChat(message: string): string {
  const query = message.toLowerCase();
  if (query.includes("led") || query.includes("economia") || query.includes("substitu")) {
    return `### 💡 Análise de Eficiência Energética - CIPEMAC
A substituição das luminárias de **Vapor de Sódio (175W médio)** pelas luminárias modernas **LED de 90W** oferece um impacto robusto e sustentável:
1. **Redução de Consumo Energético:** Redução imediata de aproximadamente **48.5%** na demanda de carga instalada.
2. **Vida Útil Elevada:** As luminárias LED possuem garantia ativa de 5 anos (60 meses) com fornecedores homologados (Philips/Osram), contra apenas 12 meses das lâmpadas de sódio convencionais, reduzindo as Ordens de Serviço de manutenção urbana em cerca de **65%**.
3. **Payback Financeiro:** O período de retorno estimado do investimento para Macapá (com tarifa atual de R$ 0,89/kWh) é de aproximadamente **28 meses**.
4. **CO2 Evitado:** Redução expressiva na emissão de dióxido de carbono por ano.`;
  }
  if (query.includes("os") || query.includes("ordem") || query.includes("falha") || query.includes("apagada")) {
    const totalOs = ordensServico.length;
    const abertas = ordensServico.filter(o => o.status === "aberta" || o.status === "andamento").length;
    return `### 🔧 Balanço Operacional de Ordens de Serviço
Atualmente, o sistema conta com **${totalOs} Ordens de Serviço** registradas:
* **Abertas / Em Andamento:** ${abertas} ocorrências críticas, focando principalmente no bairro **Centro** e **Buritizal**.
* **Equipes de Manutenção:** Técnicos operam em campo com o auxílio do rastreamento de pontos do **IPCadastro**.
* **Recomendação:** Priorizar a OS-2347 (Av. Mendonça Furtado) que foi classificada com prioridade **Alta** por se tratar de um corredor viário urbano de intenso fluxo.`;
  }
  if (query.includes("estoque") || query.includes("material") || query.includes("garantia")) {
    const baixo = estoqueMateriais.filter(e => e.sit === "baixo");
    return `### 📦 Diagnóstico de Materiais e Rastreabilidade de Garantias
O inventário mapeia as seguintes observações prioritárias:
1. **Gargalo de Estoque:** As luminárias **LED 70W** e os **Relés Fotoelétricos** estão abaixo do limite mínimo de segurança das frentes de manutenção. Recomenda-se acionar o portal de compras para repor unidades.
2. **Bloqueio de Troca em Garantia:** Existem ${garantias.filter(g => g.status === "ativa").length} equipamentos protegidos por garantia contratual de fábrica. O sistema de campo barra trocas desnecessárias de itens na garantia sem abertura de sinistros para o fornecedor.`;
}
  return `### 🗺️ Olá, sou o MacapáLuz AI Assistant!
Posso auxiliar você a analisar a operação de iluminação pública da CIPEMAC em tempo real. Peça análises sobre:
1. **Eficiência de Lâmpadas** (Economia LED vs. Vapor de Sódio).
2. **Ordens de Serviço** pendentes ou produtividade de equipes.
3. **Garantia de Equipamentos** e controle de estoque de luminárias.
   
*Como posso te ajudar com a gestão de iluminação de Macapá hoje?*`;
}

// -------------------------------------------------------------------------
// DEV AND VITE MIDDLEWARE SETUP
// -------------------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`-----------------------------------------------------`);
    console.log(`🚀 CIPEMAC - MacapáLuz Full-Stack Server Running!`);
    console.log(`🌐 Application URL: http://localhost:${PORT}`);
    console.log(`🔬 Mode: ${process.env.NODE_ENV || "development"}`);
    console.log(`-----------------------------------------------------`);
  });
}

startServer();

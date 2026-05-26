export interface User {
  id: string;
  nome: string;
  email: string;
  perfil: 'admin' | 'gestor' | 'operador' | 'tecnico';
  ativo: boolean;
  ultimo_acesso?: string;
}

export interface OrdemServico {
  id: string;
  tipo: string;
  ponto: string;
  end: string;
  bairro: string;
  tec: string;
  data: string;
  prev: string;
  origem: string;
  status: 'aberta' | 'andamento' | 'concluida' | 'cancelada';
  descricao?: string;
  prioridade?: 'Normal' | 'Alta' | 'Urgente';
}

export interface PontoILP {
  et: string;
  end: string;
  bairro: string;
  poste: string;
  alt: string;
  lum: string;
  braco: string;
  lamp: 'LED' | 'Vapor de Sódio' | 'Vapor Metálico' | 'Mista';
  pot: string;
  lat: number;
  lng: number;
  status: 'cadastrado' | 'manutencao' | 'desligado';
}

export interface PontoPendente {
  id: number;
  cidade: string;
  bairro: string;
  rua: string;
  ref: string;
  data: string;
  origem: string;
}

export interface Estocavel {
  cod: string;
  desc: string;
  tipo: string;
  pot: string;
  qtd: number;
  min: number;
  sit: 'ok' | 'baixo';
}

export interface EquipamentoGarantia {
  equip: string;
  serie: string;
  ponto: string;
  inst: string;
  fim: string;
  forn: string;
  status: 'ativa' | 'expirando' | 'expirada';
}

export interface MaterialAplicado {
  os: string;
  mat: string;
  ponto: string;
  end: string;
  tec: string;
  data: string;
  garAtе: string;
}

export interface LogAuditoria {
  dt: string;
  user: string;
  perfil: string;
  acao: string;
  modulo: string;
  det: string;
}

export interface AppCidadaoSolicitacao {
  os: string;
  dt: string;
  loc: string;
  ponto: string;
  foto: string;
  status: 'aberta' | 'andamento' | 'concluida';
}

export interface Relatorio {
  id: string;
  titulo: string;
  tipo: string;
  dataGeracao: string;
  periodoDe: string;
  periodoAte: string;
  bairro: string;
  geradoPor: string;
  dados: {
    title: string;
    headers: string[];
    rows: string[][];
  };
}


// Modelos de domínio, DTOs de resposta e transformações de apresentação para atletas individuais e comparação entre jogadores.

export type TipoPosicaoFiltro = "goleiro" | "linha";
export type SetorFiltro = "defesa" | "meio" | "ataque";
export type VencedorMetrica = "A" | "B" | "EMPATE";

export interface AtletaResumo {
  readonly id: number;
  readonly nome: string;
  readonly nacionalidade: string;
  readonly posicoes: readonly string[];
  readonly tipoPosicao: "GOLEIRO" | "LINHA";
  readonly favoritado: boolean;
}

export interface EstatisticaGoleiro {
  readonly golsSofridos: number;
  readonly chutesSofridos: number;
  readonly defesas: number;
  readonly porcentagemDefesa: number;
  readonly jogosSemSofrerGols: number;
}

export interface EstatisticaLinha {
  readonly cruzamentos: number;
  readonly desarmes: number;
  readonly gols: number;
  readonly assistencias: number;
  readonly chutes: number;
  readonly chutesNoGol: number;
}

export interface AtletaDetalhe {
  readonly id: number;
  readonly nome: string;
  readonly clubeId: number;
  readonly clubeNome: string;
  readonly nacionalidade: string;
  readonly posicoes: readonly string[];
  readonly tipoPosicao: "GOLEIRO" | "LINHA";
  readonly mediaPartidas: number;
  readonly cartaoAmarelo: number;
  readonly cartaoVermelho: number;
  readonly segundoCartaoAmarelo: number;
  readonly favoritado: boolean;
  readonly estatisticasGoleiro: EstatisticaGoleiro | null;
  readonly estatisticasLinha: EstatisticaLinha | null;
}

export interface MetricaComparacao {
  readonly chave: string;
  readonly rotulo: string;
  readonly valorA: number;
  readonly valorB: number;
  readonly textoA: string;
  readonly textoB: string;
  readonly menorMelhor: boolean;
  readonly vencedor: VencedorMetrica;
}

export interface ComparacaoJogadoresResponse {
  readonly jogadorA: AtletaDetalhe;
  readonly jogadorB: AtletaDetalhe;
  readonly metricas: readonly MetricaComparacao[];
}

export interface CardEstatisticaAtleta {
  readonly rotulo: string;
  readonly valorFormatado: string;
}

const NOMES_SETORES: Readonly<Record<string, string>> = {
  GK: "Goleiro",
  DF: "Defesa",
  MF: "Meio-Campo",
  FW: "Ataque",
};

// Formata a descrição textual do setor ou posições de um atleta.
export function formatarSetoresAtleta(atleta: AtletaDetalhe): string {
  if (atleta.tipoPosicao === "GOLEIRO" || atleta.posicoes.includes("GK")) {
    return "Goleiro";
  }
  if (atleta.posicoes.length === 0) {
    return "Linha";
  }
  return atleta.posicoes
    .map((codigo) => NOMES_SETORES[codigo] ?? codigo)
    .join(" / ");
}

// Transforma os dados detalhados de um atleta nos cartões de estatísticas exibidos na tela de Estatísticas Individuais.
export function mapearCardsEstatisticaAtleta(
  atleta: AtletaDetalhe,
): CardEstatisticaAtleta[] {
  const cartoes: CardEstatisticaAtleta[] = [
    {
      rotulo: "Cartões Amarelos",
      valorFormatado: String(Math.round(atleta.cartaoAmarelo ?? 0)),
    },
    {
      rotulo: "Segundos Amarelos",
      valorFormatado: String(Math.round(atleta.segundoCartaoAmarelo ?? 0)),
    },
    {
      rotulo: "Cartões Vermelhos",
      valorFormatado: String(Math.round(atleta.cartaoVermelho ?? 0)),
    },
  ];

  const partidas: CardEstatisticaAtleta = {
    rotulo: "Partidas Jogadas",
    valorFormatado: Number(atleta.mediaPartidas ?? 0).toFixed(1),
  };

  if (atleta.tipoPosicao === "GOLEIRO") {
    const g = atleta.estatisticasGoleiro;
    return [
      partidas,
      {
        rotulo: "Defesas Feitas",
        valorFormatado: String(Math.round(g?.defesas ?? 0)),
      },
      {
        rotulo: "Gols Sofridos",
        valorFormatado: String(Math.round(g?.golsSofridos ?? 0)),
      },
      {
        rotulo: "% de Defesas",
        valorFormatado: `${Number(g?.porcentagemDefesa ?? 0).toFixed(1)}%`,
      },
      {
        rotulo: "Jogos sem Sofrer Gols",
        valorFormatado: String(Math.round(g?.jogosSemSofrerGols ?? 0)),
      },
      ...cartoes,
    ];
  }

  const l = atleta.estatisticasLinha;
  return [
    partidas,
    { rotulo: "Gols", valorFormatado: String(Math.round(l?.gols ?? 0)) },
    {
      rotulo: "Assistências",
      valorFormatado: String(Math.round(l?.assistencias ?? 0)),
    },
    { rotulo: "Chutes", valorFormatado: String(Math.round(l?.chutes ?? 0)) },
    {
      rotulo: "Chutes no Gol",
      valorFormatado: String(Math.round(l?.chutesNoGol ?? 0)),
    },
    {
      rotulo: "Desarmes",
      valorFormatado: String(Math.round(l?.desarmes ?? 0)),
    },
    {
      rotulo: "Cruzamentos",
      valorFormatado: String(Math.round(l?.cruzamentos ?? 0)),
    },
    ...cartoes,
  ];
}

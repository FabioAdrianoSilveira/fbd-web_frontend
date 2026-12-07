// Modelos de domínio e DTOs de resposta referentes a clubes

export interface ClubeResumo {
    readonly id: number;
    readonly nome: string;
    readonly totalPartidas: number;
    readonly vitorias: number;
    readonly empates: number;
    readonly derrotas: number;
    readonly golsMarcados: number;
    readonly golsSofridos: number;
}

export interface DestaqueSetor {
    readonly setorCodigo: string;
    readonly setorNome: string;
    readonly atletaId: number | null;
    readonly atletaNome: string | null;
}

export interface ProbabilidadesPartida {
    readonly vitoriaClubeA: number;
    readonly empate: number;
    readonly vitoriaClubeB: number;
}

export interface ClubeComparacaoDetalhe {
    readonly clube: ClubeResumo;
    readonly destaquesPorSetor: readonly DestaqueSetor[];
}

export interface ComparacaoClubesResponse {
    readonly clubeA: ClubeComparacaoDetalhe;
    readonly clubeB: ClubeComparacaoDetalhe;
    readonly probabilidades: ProbabilidadesPartida;
}

export interface LinhaEstatisticaClube {
    readonly chave: keyof Pick<
        ClubeResumo,
        "totalPartidas" | "vitorias" | "empates" | "derrotas" | "golsMarcados" | "golsSofridos"
    >;
    readonly rotulo: string;
    readonly valor: number;
}

// Converte os dados resumidos de um clube na lista ordenada de linhas exibidas no painel de comparação.
export function mapearLinhasClube(clube: ClubeResumo): LinhaEstatisticaClube[] {
    return [
        { chave: "totalPartidas", rotulo: "Total de Partidas Jogadas", valor: clube.totalPartidas },
        { chave: "vitorias", rotulo: "Vitórias", valor: clube.vitorias },
        { chave: "empates", rotulo: "Empates", valor: clube.empates },
        { chave: "derrotas", rotulo: "Derrotas", valor: clube.derrotas },
        { chave: "golsMarcados", rotulo: "Total de Gols Marcados", valor: clube.golsMarcados },
        { chave: "golsSofridos", rotulo: "Total de Gols Sofridos", valor: clube.golsSofridos }
    ];
}
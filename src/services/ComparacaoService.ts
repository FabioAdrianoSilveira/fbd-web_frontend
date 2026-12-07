import { ComparacaoJogadoresResponse } from "../types/AtletaType";
import { ComparacaoClubesResponse } from "../types/ClubeType";
import { ApiHttpClient } from "./ApiHttpClient";

export type CriterioComparacaoClube = "max" | "min";

// Serviço de regras de comparação entre clubes e entre jogadores.
export class ComparacaoService {
    private static readonly CRITERIOS_CLUBE: Readonly<Record<string, CriterioComparacaoClube>> = {
        vitorias: "max",
        derrotas: "min",
        golsMarcados: "max",
        golsSofridos: "min"
    };

    private readonly http: ApiHttpClient;

    public constructor(http: ApiHttpClient) {
        this.http = http;
    }

    // Compara dois clubes lado a lado, trazendo destaques por setor e probabilidades de resultado via distribuição de Poisson.
    public async compararClubes(
        clubeAId: number,
        clubeBId: number
    ): Promise<ComparacaoClubesResponse> {
        return this.http.get<ComparacaoClubesResponse>("/api/v1/comparacoes/clubes", {
            clubeAId,
            clubeBId
        });
    }

    // Compara dois jogadores da mesma categoria lado a lado.
    public async compararJogadores(
        jogadorAId: number,
        jogadorBId: number
    ): Promise<ComparacaoJogadoresResponse> {
        return this.http.get<ComparacaoJogadoresResponse>("/api/v1/comparacoes/jogadores", {
            jogadorAId,
            jogadorBId
        });
    }

    //Determina qual lado ("A", "B" ou null em empate) possui o melhor indicador para uma métrica de campanha do clube.
    public determinarVencedorClube(
        chave: string,
        valorA: number,
        valorB: number
    ): "A" | "B" | null {
        const criterio = ComparacaoService.CRITERIOS_CLUBE[chave];
        if (criterio === undefined || valorA === valorB) {
            return null;
        }
        const venceA = criterio === "max" ? valorA > valorB : valorA < valorB;
        return venceA ? "A" : "B";
    }
}
import {
  AtletaDetalhe,
  AtletaResumo,
  SetorFiltro,
  TipoPosicaoFiltro,
} from "../types/AtletaType";
import { ClubeResumo } from "../types/ClubeType";
import { ApiHttpClient } from "./ApiHttpClient";

// Serviço responsável pelas consultas de clubes, elencos e estatísticas
export class EstatisticaService {
  private readonly http: ApiHttpClient;
  private cacheClubes: ClubeResumo[] | null = null;
  private readonly cacheElencos: Map<string, AtletaResumo[]> = new Map();
  private readonly cacheAtletas: Map<number, AtletaDetalhe> = new Map();

  public constructor(http: ApiHttpClient) {
    this.http = http;
  }

  // Lista todos os clubes cadastrados ordenados alfabeticamente.
  public async listarClubes(): Promise<ClubeResumo[]> {
    if (this.cacheClubes !== null) {
      return this.cacheClubes;
    }
    const clubes = await this.http.get<ClubeResumo[]>(
      "/api/v1/estatisticas/clubes",
    );
    this.cacheClubes = clubes;
    return clubes;
  }

  // Lista o elenco de um clube filtrado por tipo e setor.
  public async listarElenco(
    clubeId: number,
    tipo?: TipoPosicaoFiltro,
    setor?: SetorFiltro,
  ): Promise<AtletaResumo[]> {
    const chaveCache = `${clubeId}::${tipo ?? ""}::${setor ?? ""}`;
    const emCache = this.cacheElencos.get(chaveCache);

    if (emCache !== undefined) {
      return emCache;
    }

    const atletas = await this.http.get<AtletaResumo[]>(
      `/api/v1/estatisticas/clubes/${clubeId}/atletas`,
      { tipo, setor },
    );
    this.cacheElencos.set(chaveCache, atletas);
    return atletas;
  }

  // Obtém os detalhes e métricas completas de um atleta.
  public async buscarAtletaDetalhe(atletaId: number): Promise<AtletaDetalhe> {
    const emCache = this.cacheAtletas.get(atletaId);
    if (emCache !== undefined) {
      return emCache;
    }

    const detalhe = await this.http.get<AtletaDetalhe>(
      `/api/v1/estatisticas/atletas/${atletaId}`,
    );
    this.cacheAtletas.set(atletaId, detalhe);
    return detalhe;
  }
}

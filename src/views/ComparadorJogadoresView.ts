import {
  AtletaDetalhe,
  formatarSetoresAtleta,
  mapearCardsEstatisticaAtleta,
  MetricaComparacao,
  SetorFiltro,
  TipoPosicaoFiltro,
} from "../types/AtletaType";
import { ComparacaoService } from "../services/ComparacaoService";
import { EstatisticaService } from "../services/EstatisticaService";
import { escaparHtml, obterElemento } from "./DomUtils";

interface EstadoLadoJogador {
  readonly raiz: HTMLElement;
  readonly selTime: HTMLSelectElement;
  readonly selJog: HTMLSelectElement;
  readonly corpo: HTMLElement;
  atletaSelecionado: AtletaDetalhe | null;
}

// View responsável pela página de Comparador de Jogadores.
export class ComparadorJogadoresView {
  private readonly estatisticaService: EstatisticaService;
  private readonly comparacaoService: ComparacaoService;
  private readonly selPos: HTMLSelectElement;
  private readonly selSetor: HTMLSelectElement;
  private readonly lblSetor: HTMLElement;
  private readonly ladoA: EstadoLadoJogador;
  private readonly ladoB: EstadoLadoJogador;

  public constructor(
    estatisticaService: EstatisticaService,
    comparacaoService: ComparacaoService,
  ) {
    this.estatisticaService = estatisticaService;
    this.comparacaoService = comparacaoService;
    this.selPos = obterElemento<HTMLSelectElement>("#selPos");
    this.selSetor = obterElemento<HTMLSelectElement>("#selSetor");
    this.lblSetor = obterElemento<HTMLElement>("#lblSetor");
    this.ladoA = this.criarEstadoLado("#ladoA");
    this.ladoB = this.criarEstadoLado("#ladoB");
  }

  // Inicializa seletores de times e ouvintes dos filtros comuns e individuais.
  public async inicializar(): Promise<void> {
    this.vincularEventos();

    const clubes = await this.estatisticaService.listarClubes();
    for (const clube of clubes) {
      this.ladoA.selTime.add(new Option(clube.nome, String(clube.id)));
      this.ladoB.selTime.add(new Option(clube.nome, String(clube.id)));
    }
  }

  private criarEstadoLado(seletorRaiz: string): EstadoLadoJogador {
    const raiz = obterElemento<HTMLElement>(seletorRaiz);
    return {
      raiz,
      selTime: obterElemento<HTMLSelectElement>(".selTime", raiz),
      selJog: obterElemento<HTMLSelectElement>(".selJog", raiz),
      corpo: obterElemento<HTMLElement>(".corpo", raiz),
      atletaSelecionado: null,
    };
  }

  private vincularEventos(): void {
    this.selPos.addEventListener("change", () => {
      this.selSetor.value = "";
      this.aoMudarFiltroComum();
    });

    this.selSetor.addEventListener("change", () => {
      this.aoMudarFiltroComum();
    });

    this.ladoA.selTime.addEventListener("change", () => {
      void this.atualizarElencoLado(this.ladoA);
    });
    this.ladoB.selTime.addEventListener("change", () => {
      void this.atualizarElencoLado(this.ladoB);
    });

    this.ladoA.selJog.addEventListener("change", () => {
      void this.selecionarJogadorLado(this.ladoA);
    });
    this.ladoB.selJog.addEventListener("change", () => {
      void this.selecionarJogadorLado(this.ladoB);
    });
  }

  private aoMudarFiltroComum(): void {
    this.lblSetor.hidden = this.selPos.value !== "linha";
    void this.atualizarElencoLado(this.ladoA);
    void this.atualizarElencoLado(this.ladoB);
  }

  private filtroComumCompleto(): boolean {
    if (this.selPos.value === "") {
      return false;
    }
    return this.selPos.value !== "linha" || this.selSetor.value !== "";
  }

  private async atualizarElencoLado(lado: EstadoLadoJogador): Promise<void> {
    lado.selJog.length = 1;
    lado.selJog.disabled = true;
    lado.corpo.innerHTML = "";
    lado.atletaSelecionado = null;
    this.limparDestaques();

    if (lado.selTime.value === "" || !this.filtroComumCompleto()) {
      return;
    }

    const clubeId = Number(lado.selTime.value);
    const tipo = this.selPos.value as TipoPosicaoFiltro;
    const setor =
      tipo === "linha" ? (this.selSetor.value as SetorFiltro) : undefined;

    try {
      const atletas = await this.estatisticaService.listarElenco(
        clubeId,
        tipo,
        setor,
      );
      for (const atleta of atletas) {
        lado.selJog.add(new Option(atleta.nome, String(atleta.id)));
      }
      lado.selJog.disabled = false;
    } catch (erro) {
      const mensagem =
        erro instanceof Error ? erro.message : "Erro ao carregar elenco.";
      lado.corpo.innerHTML = `<p>${escaparHtml(mensagem)}</p>`;
    }
  }

  private async selecionarJogadorLado(lado: EstadoLadoJogador): Promise<void> {
    lado.atletaSelecionado = null;
    lado.corpo.innerHTML = "";
    this.limparDestaques();

    if (lado.selJog.value === "") {
      return;
    }

    const atletaId = Number(lado.selJog.value);
    try {
      const atleta =
        await this.estatisticaService.buscarAtletaDetalhe(atletaId);
      lado.atletaSelecionado = atleta;
      this.renderizarPerfilIndividual(lado, atleta);
      await this.executarComparacaoSePronto();
    } catch (erro) {
      const mensagem =
        erro instanceof Error ? erro.message : "Erro ao carregar jogador.";
      lado.corpo.innerHTML = `<p>${escaparHtml(mensagem)}</p>`;
    }
  }

  private renderizarPerfilIndividual(
    lado: EstadoLadoJogador,
    atleta: AtletaDetalhe,
  ): void {
    const setor = formatarSetoresAtleta(atleta).toUpperCase();
    const cards = mapearCardsEstatisticaAtleta(atleta);

    lado.corpo.innerHTML = `
            <div class="perfil-j">
                <small>${escaparHtml(setor)}</small>
                <h2>${escaparHtml(atleta.nome)}</h2>
                <div>Nacionalidade: ${escaparHtml(atleta.nacionalidade)}</div>
            </div>
            <div class="linhas">
                ${cards
                  .map(
                    (c) =>
                      `<div><span>${escaparHtml(c.rotulo)}</span><span class="val">${escaparHtml(c.valorFormatado)}</span></div>`,
                  )
                  .join("")}
            </div>
        `;
  }

  private async executarComparacaoSePronto(): Promise<void> {
    const atletaA = this.ladoA.atletaSelecionado;
    const atletaB = this.ladoB.atletaSelecionado;

    if (atletaA === null || atletaB === null) {
      return;
    }

    const resultado = await this.comparacaoService.compararJogadores(
      atletaA.id,
      atletaB.id,
    );
    this.renderizarMetricasComparadas(
      this.ladoA,
      resultado.jogadorA,
      resultado.metricas,
      "A",
    );
    this.renderizarMetricasComparadas(
      this.ladoB,
      resultado.jogadorB,
      resultado.metricas,
      "B",
    );
  }

  private renderizarMetricasComparadas(
    lado: EstadoLadoJogador,
    atleta: AtletaDetalhe,
    metricas: readonly MetricaComparacao[],
    identificadorLado: "A" | "B",
  ): void {
    const setor = formatarSetoresAtleta(atleta).toUpperCase();
    const linhasHtml = metricas
      .map((m) => {
        const texto = identificadorLado === "A" ? m.textoA : m.textoB;
        const classeMelhor =
          m.vencedor === identificadorLado ? "val melhor" : "val";
        return `<div><span>${escaparHtml(m.rotulo)}</span><span class="${classeMelhor}" data-k="${m.chave}">${escaparHtml(texto)}</span></div>`;
      })
      .join("");

    lado.corpo.innerHTML = `
            <div class="perfil-j">
                <small>${escaparHtml(setor)}</small>
                <h2>${escaparHtml(atleta.nome)}</h2>
                <div>Nacionalidade: ${escaparHtml(atleta.nacionalidade)}</div>
            </div>
            <div class="linhas">${linhasHtml}</div>
        `;
  }

  private limparDestaques(): void {
    document
      .querySelectorAll(".val.melhor")
      .forEach((el) => el.classList.remove("melhor"));
  }
}

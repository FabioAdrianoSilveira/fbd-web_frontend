import {
  formatarSetoresAtleta,
  mapearCardsEstatisticaAtleta,
  TipoPosicaoFiltro,
} from "../types/AtletaType";
import { EstatisticaService } from "../services/EstatisticaService";
import { escaparHtml, obterElemento } from "./DomUtils";

// View responsável pela página de Estatísticas Individuais.
export class EstatisticaIndividualView {
  private static readonly MENSAGEM_PADRAO =
    "Selecione um time, uma posição e um jogador para exibir as estatísticas.";

  private readonly estatisticaService: EstatisticaService;
  private readonly selTime: HTMLSelectElement;
  private readonly selPosicao: HTMLSelectElement;
  private readonly selJogador: HTMLSelectElement;
  private readonly resultado: HTMLElement;

  public constructor(estatisticaService: EstatisticaService) {
    this.estatisticaService = estatisticaService;
    this.selTime = obterElemento<HTMLSelectElement>("#selTime");
    this.selPosicao = obterElemento<HTMLSelectElement>("#selPosicao");
    this.selJogador = obterElemento<HTMLSelectElement>("#selJogador");
    this.resultado = obterElemento<HTMLElement>("#resultado");
  }

  //Inicializa os filtros de clubes e registra os ouvintes de eventos.
  public async inicializar(): Promise<void> {
    this.vincularEventos();
    await this.carregarClubes();
  }

  private vincularEventos(): void {
    this.selTime.addEventListener("change", () => {
      void this.atualizarListaJogadores();
    });
    this.selPosicao.addEventListener("change", () => {
      void this.atualizarListaJogadores();
    });
    this.selJogador.addEventListener("change", () => {
      void this.exibirEstatisticasAtleta();
    });
  }

  private async carregarClubes(): Promise<void> {
    try {
      const clubes = await this.estatisticaService.listarClubes();
      for (const clube of clubes) {
        this.selTime.add(new Option(clube.nome, String(clube.id)));
      }
    } catch (erro) {
      this.exibirMensagemVazia(
        erro instanceof Error
          ? erro.message
          : "Erro ao carregar lista de times.",
      );
    }
  }

  private async atualizarListaJogadores(): Promise<void> {
    this.selJogador.length = 1;
    this.selJogador.disabled = true;
    this.exibirMensagemVazia(EstatisticaIndividualView.MENSAGEM_PADRAO);

    if (this.selTime.value === "" || this.selPosicao.value === "") {
      return;
    }

    const clubeId = Number(this.selTime.value);
    const tipo = this.selPosicao.value as TipoPosicaoFiltro;

    try {
      const atletas = await this.estatisticaService.listarElenco(clubeId, tipo);
      for (const atleta of atletas) {
        this.selJogador.add(new Option(atleta.nome, String(atleta.id)));
      }
      this.selJogador.disabled = false;
    } catch (erro) {
      this.exibirMensagemVazia(
        erro instanceof Error
          ? erro.message
          : "Erro ao carregar elenco do time.",
      );
    }
  }

  private async exibirEstatisticasAtleta(): Promise<void> {
    if (this.selJogador.value === "") {
      this.exibirMensagemVazia(EstatisticaIndividualView.MENSAGEM_PADRAO);
      return;
    }

    const atletaId = Number(this.selJogador.value);

    try {
      const atleta =
        await this.estatisticaService.buscarAtletaDetalhe(atletaId);
      const setor = formatarSetoresAtleta(atleta).toUpperCase();
      const cards = mapearCardsEstatisticaAtleta(atleta);

      this.resultado.className = "";
      this.resultado.innerHTML = `
                <div class="perfil">
                    <small>${escaparHtml(setor)}</small>
                    <h2>${escaparHtml(atleta.nome)}</h2>
                    <div>Nacionalidade: ${escaparHtml(atleta.nacionalidade)}</div>
                </div>
                <h3 class="t">Estatísticas de jogo</h3>
                <div class="grade">
                    ${cards
                      .map(
                        (card) =>
                          `<div class="stat"><span>${escaparHtml(card.rotulo)}</span><strong>${escaparHtml(card.valorFormatado)}</strong></div>`,
                      )
                      .join("")}
                </div>
            `;
    } catch (erro) {
      this.exibirMensagemVazia(
        erro instanceof Error
          ? erro.message
          : "Erro ao carregar estatísticas do atleta.",
      );
    }
  }

  private exibirMensagemVazia(mensagem: string): void {
    this.resultado.className = "vazio";
    this.resultado.textContent = mensagem;
  }
}

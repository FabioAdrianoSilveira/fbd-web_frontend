import {
  ClubeComparacaoDetalhe,
  mapearLinhasClube,
  ProbabilidadesPartida,
} from "../types/ClubeType";
import { ComparacaoService } from "../services/ComparacaoService";
import { EstatisticaService } from "../services/EstatisticaService";
import { escaparHtml, obterElemento } from "./DomUtils";

// View responsável pela página de Comparador de Times.
export class ComparadorClubesView {
  private readonly estatisticaService: EstatisticaService;
  private readonly comparacaoService: ComparacaoService;
  private readonly selA: HTMLSelectElement;
  private readonly selB: HTMLSelectElement;
  private readonly corpoA: HTMLElement;
  private readonly corpoB: HTMLElement;
  private readonly painelChances: HTMLElement;
  private readonly pA: HTMLElement;
  private readonly pE: HTMLElement;
  private readonly pB: HTMLElement;
  private readonly nA: HTMLElement;
  private readonly nB: HTMLElement;
  private readonly bA: HTMLElement;
  private readonly bE: HTMLElement;
  private readonly bB: HTMLElement;

  public constructor(
    estatisticaService: EstatisticaService,
    comparacaoService: ComparacaoService,
  ) {
    this.estatisticaService = estatisticaService;
    this.comparacaoService = comparacaoService;
    this.selA = obterElemento<HTMLSelectElement>("#selA");
    this.selB = obterElemento<HTMLSelectElement>("#selB");
    this.corpoA = obterElemento<HTMLElement>("#ladoA .corpo");
    this.corpoB = obterElemento<HTMLElement>("#ladoB .corpo");
    this.painelChances = obterElemento<HTMLElement>("#chances");
    this.pA = obterElemento<HTMLElement>("#pA");
    this.pE = obterElemento<HTMLElement>("#pE");
    this.pB = obterElemento<HTMLElement>("#pB");
    this.nA = obterElemento<HTMLElement>("#nA");
    this.nB = obterElemento<HTMLElement>("#nB");
    this.bA = obterElemento<HTMLElement>("#bA");
    this.bE = obterElemento<HTMLElement>("#bE");
    this.bB = obterElemento<HTMLElement>("#bB");
  }

  // Carrega os clubes nos seletores e vincula os eventos de troca.
  public async inicializar(): Promise<void> {
    this.selA.addEventListener("change", () => {
      void this.atualizarComparacao();
    });
    this.selB.addEventListener("change", () => {
      void this.atualizarComparacao();
    });

    const clubes = await this.estatisticaService.listarClubes();
    for (const clube of clubes) {
      this.selA.add(new Option(clube.nome, String(clube.id)));
      this.selB.add(new Option(clube.nome, String(clube.id)));
    }
  }

  private async atualizarComparacao(): Promise<void> {
    const idA = this.selA.value !== "" ? Number(this.selA.value) : null;
    const idB = this.selB.value !== "" ? Number(this.selB.value) : null;

    if (idA === null || idB === null) {
      this.painelChances.hidden = true;
      if (idA === null) {
        this.corpoA.innerHTML = "";
      }
      if (idB === null) {
        this.corpoB.innerHTML = "";
      }
      await this.renderizarLadoIsolado(idA, this.corpoA);
      await this.renderizarLadoIsolado(idB, this.corpoB);
      return;
    }

    try {
      const resultado = await this.comparacaoService.compararClubes(idA, idB);
      this.renderizarDetalheClube(this.corpoA, resultado.clubeA);
      this.renderizarDetalheClube(this.corpoB, resultado.clubeB);
      this.destacarVencedores(resultado.clubeA, resultado.clubeB);
      this.renderizarProbabilidades(
        resultado.clubeA.clube.nome,
        resultado.clubeB.clube.nome,
        resultado.probabilidades,
      );
    } catch (erro) {
      this.painelChances.hidden = true;
      const mensagem =
        erro instanceof Error ? erro.message : "Erro ao comparar clubes.";
      this.corpoA.innerHTML = `<p>${escaparHtml(mensagem)}</p>`;
    }
  }

  private async renderizarLadoIsolado(
    clubeId: number | null,
    container: HTMLElement,
  ): Promise<void> {
    if (clubeId === null) {
      container.innerHTML = "";
      return;
    }
    const resultado = await this.comparacaoService.compararClubes(
      clubeId,
      clubeId,
    );
    this.renderizarDetalheClube(container, resultado.clubeA);
  }

  private renderizarDetalheClube(
    container: HTMLElement,
    detalhe: ClubeComparacaoDetalhe,
  ): void {
    const linhas = mapearLinhasClube(detalhe.clube);
    const linhasHtml = linhas
      .map(
        (item) =>
          `<div><span>${escaparHtml(item.rotulo)}</span><span class="val" data-k="${item.chave}">${item.valor}</span></div>`,
      )
      .join("");

    const destaquesHtml = detalhe.destaquesPorSetor
      .map(
        (d) =>
          `<tr><td>${escaparHtml(d.setorNome)}</td><td>${escaparHtml(d.atletaNome)}</td></tr>`,
      )
      .join("");

    container.innerHTML = `
            <h2>${escaparHtml(detalhe.clube.nome)}</h2>
            <div class="linhas">${linhasHtml}</div>
            <table>
                <tr><th>Setor</th><th>Destaque</th></tr>
                ${destaquesHtml}
            </table>
        `;
  }

  private destacarVencedores(
    detalheA: ClubeComparacaoDetalhe,
    detalheB: ClubeComparacaoDetalhe,
  ): void {
    document
      .querySelectorAll(".val.melhor")
      .forEach((el) => el.classList.remove("melhor"));

    for (const linha of mapearLinhasClube(detalheA.clube)) {
      const valorB = detalheB.clube[linha.chave];
      const vencedor = this.comparacaoService.determinarVencedorClube(
        linha.chave,
        linha.valor,
        valorB,
      );

      if (vencedor === null) {
        continue;
      }

      const ladoId = vencedor === "A" ? "ladoA" : "ladoB";
      const celula = document.querySelector(
        `#${ladoId} .val[data-k="${linha.chave}"]`,
      );
      celula?.classList.add("melhor");
    }
  }

  private renderizarProbabilidades(
    nomeA: string,
    nomeB: string,
    prob: ProbabilidadesPartida,
  ): void {
    this.painelChances.hidden = false;
    this.pA.textContent = `${prob.vitoriaClubeA}%`;
    this.pE.textContent = `${prob.empate}%`;
    this.pB.textContent = `${prob.vitoriaClubeB}%`;
    this.nA.textContent = `Vitória ${nomeA}`;
    this.nB.textContent = `Vitória ${nomeB}`;
    this.bA.style.width = `${prob.vitoriaClubeA}%`;
    this.bE.style.width = `${prob.empate}%`;
    this.bB.style.width = `${prob.vitoriaClubeB}%`;
  }
}

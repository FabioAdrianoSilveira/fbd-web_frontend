import { ApiHttpClient } from "./services/ApiHttpClient";
import { ComparacaoService } from "./services/ComparacaoService";
import { EstatisticaService } from "./services/EstatisticaService";
import { ComparadorClubesView } from "./views/ComparadorClubesView";
import { ComparadorJogadoresView } from "./views/ComparadorJogadoresView";
import { EstatisticaIndividualView } from "./views/EstatisticaIndividualView";

// Instancia os serviços de acesso à API e inicializa a View correspondente à página ativa identificada pelo atributo data-pagina do elemento body.
async function inicializarAplicacao(): Promise<void> {
  const httpClient = new ApiHttpClient();
  const estatisticaService = new EstatisticaService(httpClient);
  const comparacaoService = new ComparacaoService(httpClient);

  const paginaAtual = document.body.dataset.pagina;

  switch (paginaAtual) {
    case "estatisticas": {
      const view = new EstatisticaIndividualView(estatisticaService);
      await view.inicializar();
      break;
    }
    case "comparador-times": {
      const view = new ComparadorClubesView(
        estatisticaService,
        comparacaoService,
      );
      await view.inicializar();
      break;
    }
    case "comparador-jogadores": {
      const view = new ComparadorJogadoresView(
        estatisticaService,
        comparacaoService,
      );
      await view.inicializar();
      break;
    }
    default:
      break;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  void inicializarAplicacao();
});

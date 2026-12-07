// Utilitários seguros de manipulação e escape de HTML no DOM.

// Busca um elemento tipado pelo seletor ou lança erro descritivo caso ausente.
export function obterElemento<T extends HTMLElement>(
  seletor: string,
  raiz: ParentNode = document,
): T {
  const elemento = raiz.querySelector<T>(seletor);
  if (elemento === null) {
    throw new Error(`Elemento obrigatório não encontrado no DOM: ${seletor}`);
  }
  return elemento;
}

// Escapa caracteres especiais HTML para evitar injeção de markup.
export function escaparHtml(texto: string | null | undefined): string {
  if (texto === null || texto === undefined) {
    return "—";
  }
  return texto
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

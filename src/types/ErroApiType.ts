// Modelo de erro padronizado retornado pela API.
export interface CampoErro {
  readonly campo: string;
  readonly mensagem: string;
}

export interface ErroApiResponse {
  readonly ocorridoEm: string;
  readonly status: number;
  readonly erro: string;
  readonly mensagem: string;
  readonly caminho: string;
  readonly campos?: readonly CampoErro[];
}

// Exceção de domínio lançada quando uma requisição HTTP à API falha.
export class ApiErro extends Error {
  public readonly status: number;
  public readonly detalhes?: ErroApiResponse;

  public constructor(
    mensagem: string,
    status: number,
    detalhes?: ErroApiResponse,
  ) {
    super(mensagem);
    this.name = "ApiErro";
    this.status = status;
    this.detalhes = detalhes;
  }
}

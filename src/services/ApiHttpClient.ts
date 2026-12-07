import { ApiErro, ErroApiResponse } from "../types/ErroApiType";

// Cliente HTTP genérico para comunicação REST com o back-end Spring Boot.
export class ApiHttpClient {
    private readonly baseUrl: string;

    public constructor(baseUrl: string = import.meta.env?.VITE_API_URL ?? "http://localhost:8081") {
        this.baseUrl = baseUrl.replace(/\/+$/, "");
    }

    // Executa uma requisição HTTP GET e desserializa o JSON tipado.
    public async get<T>(
        caminho: string,
        params?: Readonly<Record<string, string | number | undefined | null>>
    ): Promise<T> {
        const url = new URL(`${this.baseUrl}${caminho}`);

        if (params !== undefined) {
            for (const [chave, valor] of Object.entries(params)) {
                if (valor !== undefined && valor !== null && String(valor).trim() !== "") {
                    url.searchParams.set(chave, String(valor));
                }
            }
        }

        const resposta = await fetch(url.toString(), {
            method: "GET",
            headers: {
                Accept: "application/json"
            }
        });

        if (!resposta.ok) {
            let erroCorpo: ErroApiResponse | undefined;
            try {
                erroCorpo = (await resposta.json()) as ErroApiResponse;
            } catch {
                erroCorpo = undefined;
            }

            const mensagem = erroCorpo?.mensagem ?? `Falha HTTP ${resposta.status} ao consultar ${caminho}.`;
            throw new ApiErro(mensagem, resposta.status, erroCorpo);
        }

        return (await resposta.json()) as T;
    }
}
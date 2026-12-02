const configuredApiUrl = import.meta.env.VITE_API_URL as string | undefined;
const localApiUrl = `${window.location.protocol}//${window.location.hostname}:4000/api`;
const API_URL = configuredApiUrl || localApiUrl;

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options.headers }
  });
  const body = await response.json().catch(() => ({ sucesso: false, erro: { mensagem: "Erro inesperado." } }));
  if (!response.ok) throw new Error(body.erro?.mensagem || "Não foi possível concluir a operação.");
  return body.dados as T;
}

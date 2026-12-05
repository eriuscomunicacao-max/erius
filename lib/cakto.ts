import "server-only";
import { randomUUID } from "node:crypto";

const BASE = process.env.CAKTO_API_URL ?? "https://api.cakto.com.br";

/** Id da oferta mensal na Cakto (o final do link pay.cakto.com.br/ID, sem o "_numero"). */
export const ofertaId = () => process.env.CAKTO_APP_OFFER_ID ?? "dgiq4sa";

export class CaktoErro extends Error {
  constructor(public status: number, public corpo: unknown) {
    super(`Cakto respondeu ${status}`);
  }
  /** Mensagem amigável vinda da API, quando houver. */
  get detalhe() {
    const c = this.corpo as Record<string, unknown> | null;
    if (!c) return `erro ${this.status}`;
    if (typeof c.detail === "string") return c.detail;
    const partes = Object.values(c).flatMap((v) => (Array.isArray(v) ? v : [v])).filter((v) => typeof v === "string");
    return partes.join(" ") || `erro ${this.status}`;
  }
}

let cache: { token: string; expira: number } | null = null;

/** Token OAuth2 (vale ~10h). Reaproveita até perto de expirar para não estourar o limite de emissão. */
async function token() {
  if (cache && cache.expira > Date.now() + 60_000) return cache.token;
  const id = process.env.CAKTO_APP_CLIENT_ID;
  const secret = process.env.CAKTO_APP_CLIENT_SECRET;
  if (!id || !secret) throw new Error("Configure CAKTO_APP_CLIENT_ID e CAKTO_APP_CLIENT_SECRET nas variáveis de ambiente.");
  const res = await fetch(`${BASE}/public_api/token/`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: id, client_secret: secret }),
    cache: "no-store",
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.access_token) throw new CaktoErro(res.status, json);
  cache = { token: json.access_token as string, expira: Date.now() + (Number(json.expires_in) || 36000) * 1000 };
  return cache.token;
}

async function chamar<T>(metodo: string, caminho: string, corpo?: unknown, cabecalhos: Record<string, string> = {}): Promise<T> {
  const res = await fetch(`${BASE}${caminho}`, {
    method: metodo,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${await token()}`, ...cabecalhos },
    body: corpo ? JSON.stringify(corpo) : undefined,
    cache: "no-store",
  });
  const json = await res.json().catch(() => ({}));
  if (res.status === 401) cache = null; // token recusado: pede outro na próxima
  if (!res.ok) throw new CaktoErro(res.status, json);
  return json as T;
}

/** Telefone no formato E.164 sem "+": 11999999999 → 5511999999999. */
export function telefoneE164(t: string) {
  const d = t.replace(/\D/g, "");
  return d.length === 10 || d.length === 11 ? `55${d}` : d;
}

export type PixCriado = {
  id: string;
  status: string;
  amount: string;
  pix: { qrCode: string; expirationDate?: string };
};

/** Cria uma cobrança Pix da oferta. `quantidade` = 1 + funcionários extras (cada vaga soma uma mensalidade). */
export function criarPix(d: {
  nome: string; email: string; telefone: string; docNumber: string; fingerprint: string; quantidade: number; ip?: string;
}) {
  const docType = d.docNumber.length > 11 ? "cnpj" : "cpf";
  return chamar<PixCriado>(
    "POST",
    "/public_api/payments/",
    {
      paymentMethod: "pix",
      customer: {
        name: d.nome,
        email: d.email,
        phone: telefoneE164(d.telefone),
        fingerprint: d.fingerprint,
        docType,
        docNumber: d.docNumber,
        ...(d.ip ? { ip: d.ip } : {}),
      },
      items: [{ offerId: ofertaId(), quantity: d.quantidade }],
    },
    { "X-Idempotency-Key": randomUUID() },
  );
}

export type Pedido = { id: string; status: string; paidAt?: string | null; subscription?: string | null };

export const buscarPedido = (id: string) => chamar<Pedido>("GET", `/public_api/orders/${encodeURIComponent(id)}/`);

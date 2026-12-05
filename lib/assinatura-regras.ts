// Regras puras da assinatura (sem acesso a banco/rede) — fáceis de testar.

export type Estado = "gratis" | "ativo" | "trial" | "expirado";

export type Assinatura = {
  empresa_id: string;
  status: string;
  trial_ate: string;
  pago_ate: string | null;
  acesso_gratis: boolean;
  assentos_extra?: number;
  // Dados da cobrança Pix pela Cakto
  cakto_nome: string | null;
  cakto_email: string | null;
  cakto_doc: string | null;
  cakto_telefone: string | null;
  cakto_pedido_id: string | null;
  cakto_pix_qr: string | null;
  cakto_pix_expira: string | null;
  cakto_pix_valor: number | null;
  cakto_pix_quantidade: number | null;
  cakto_assinatura_id: string | null;
  cakto_ultimo_pago: string | null;
};

/** Mesma regra do banco (função acesso_liberado): grátis > pago > teste > expirado. */
export function estadoDe(a: Pick<Assinatura, "acesso_gratis" | "pago_ate" | "trial_ate">, agora = new Date()): Estado {
  if (a.acesso_gratis) return "gratis";
  if (a.pago_ate && new Date(a.pago_ate) > agora) return "ativo";
  if (new Date(a.trial_ate) > agora) return "trial";
  return "expirado";
}

export const diasRestantes = (iso: string, agora = new Date()) =>
  Math.max(0, Math.ceil((new Date(iso).getTime() - agora.getTime()) / 86_400_000));

/** Data (YYYY-MM-DD) no fuso de Brasília. */
export const dataBrasilia = (d: Date) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(d);

/** Primeiro vencimento: no fim do teste (se ainda em teste) ou hoje. */
export function primeiroVencimento(trialAte: string, agora = new Date()) {
  const hoje = dataBrasilia(agora);
  const fimTeste = dataBrasilia(new Date(trialAte));
  return new Date(trialAte) > agora && fimTeste > hoje ? fimTeste : hoje;
}

/* ---------------- Cobertura de cada pagamento ---------------- */
export const CARENCIA_DIAS = 3;

/** Soma 1 mês sem estourar o dia (31/01 → 28/02). */
export function maisUmMes(d: Date) {
  const alvo = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1, d.getUTCHours()));
  const ultimo = new Date(Date.UTC(alvo.getUTCFullYear(), alvo.getUTCMonth() + 1, 0)).getUTCDate();
  alvo.setUTCDate(Math.min(d.getUTCDate(), ultimo));
  return alvo;
}

/** Até quando uma cobrança paga cobre o uso: vencimento + 1 mês + carência. */
export function coberturaDaCobranca(dueDate: string | undefined, agora = new Date()) {
  const venc = dueDate && /^\d{4}-\d{2}-\d{2}$/.test(dueDate) ? new Date(`${dueDate}T12:00:00Z`) : agora;
  const base = venc > agora ? venc : agora;
  const fim = maisUmMes(base);
  fim.setUTCDate(fim.getUTCDate() + CARENCIA_DIAS);
  return fim.toISOString();
}

import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { buscarPedido, criarPix } from "./cakto";
import { CARENCIA_DIAS, coberturaDaCobranca, dataBrasilia, type Assinatura } from "./assinatura-regras";
import { valorMensal } from "./assentos";
import { precoDoPlano } from "./assinatura";

const DIA = 86_400_000;

/**
 * Libera (ou prorroga) o acesso por um pagamento confirmado. Idempotente: o mesmo pagamento
 * recebido 2x (webhook + consulta na tela) não soma dois meses.
 * `quem`: como achar a empresa (id do pedido da cobrança Pix ou id da assinatura Cakto).
 * `chavePagamento`: identifica ESTE pagamento (para não contar duas vezes).
 */
export async function registrarPagamento(
  admin: SupabaseClient,
  quem: { pedidoId?: string; assinaturaId?: string },
  chavePagamento: string,
  pagoEm?: string | null,
  agora = new Date(),
) {
  const a = await acharAssinatura(admin, quem);
  if (!a) return false; // pagamento que não é do app
  if (a.cakto_ultimo_pago === chavePagamento) return false; // já contado

  const pago = pagoEm ? new Date(pagoEm) : agora;
  // Renovação adiantada não perde dias: a nova cobertura parte do que já estava pago (sem a carência) ou do fim do teste.
  const candidatos = [
    new Date(a.trial_ate),
    a.pago_ate ? new Date(new Date(a.pago_ate).getTime() - CARENCIA_DIAS * DIA) : null,
  ].filter((d): d is Date => !!d && d > pago);
  const base = candidatos.length ? new Date(Math.max(...candidatos.map((d) => d.getTime()))) : pago;
  const pagoAte = coberturaDaCobranca(dataBrasilia(base), pago);

  const { data, error } = await admin
    .from("assinaturas")
    .update({
      pago_ate: pagoAte,
      status: "ativo",
      cakto_ultimo_pago: chavePagamento,
      ...(quem.assinaturaId ? { cakto_assinatura_id: quem.assinaturaId } : {}),
    })
    .eq("empresa_id", a.empresa_id)
    .or(`cakto_ultimo_pago.is.null,cakto_ultimo_pago.neq.${chavePagamento}`)
    .select("empresa_id");
  if (error) throw new Error(error.message);
  return (data?.length ?? 0) > 0;
}

/** Reembolso/chargeback: tira o acesso se ele vem deste pagamento. */
export async function registrarEstorno(admin: SupabaseClient, quem: { pedidoId?: string; assinaturaId?: string }, idPedido: string) {
  const a = await acharAssinatura(admin, quem);
  if (!a || !a.cakto_ultimo_pago?.startsWith(idPedido)) return false;
  const { error } = await admin
    .from("assinaturas")
    .update({ pago_ate: new Date().toISOString(), status: "vencido" })
    .eq("empresa_id", a.empresa_id);
  if (error) throw new Error(error.message);
  return true;
}

async function acharAssinatura(admin: SupabaseClient, quem: { pedidoId?: string; assinaturaId?: string }) {
  if (quem.pedidoId) {
    const { data } = await admin.from("assinaturas").select("*").eq("cakto_pedido_id", quem.pedidoId).maybeSingle();
    if (data) return data as Assinatura;
  }
  if (quem.assinaturaId) {
    const { data } = await admin.from("assinaturas").select("*").eq("cakto_assinatura_id", quem.assinaturaId).maybeSingle();
    if (data) return data as Assinatura;
  }
  return null;
}

/** Rede de segurança do webhook: pergunta à Cakto se o Pix pendente já foi pago e, se sim, libera o acesso. */
export async function confirmarPagamentoNaCakto(admin: SupabaseClient, a: Pick<Assinatura, "cakto_pedido_id">) {
  if (!a.cakto_pedido_id) return false;
  const p = await buscarPedido(a.cakto_pedido_id);
  if (p.status !== "paid") return false;
  await registrarPagamento(admin, { pedidoId: a.cakto_pedido_id, assinaturaId: p.subscription ?? undefined }, a.cakto_pedido_id, p.paidAt);
  return true;
}

export type PixEmAberto = { pedidoId: string; qrCode: string; expira: string | null; valor: number };

/**
 * Pix da mensalidade: reaproveita o que ainda está válido; senão cria outro na Cakto.
 * O valor vem da oferta × (1 + funcionários extras).
 */
export async function pixEmAberto(admin: SupabaseClient, a: Assinatura, ip?: string): Promise<PixEmAberto> {
  const quantidade = 1 + (a.assentos_extra ?? 0);
  const valorEsperado = valorMensal(precoDoPlano(), a.assentos_extra ?? 0);
  const vivo = a.cakto_pedido_id && a.cakto_pix_qr && a.cakto_pix_expira && new Date(a.cakto_pix_expira).getTime() > Date.now() + 60_000;
  if (vivo && a.cakto_pix_quantidade === quantidade && a.cakto_ultimo_pago !== a.cakto_pedido_id) {
    return { pedidoId: a.cakto_pedido_id!, qrCode: a.cakto_pix_qr!, expira: a.cakto_pix_expira, valor: Number(a.cakto_pix_valor ?? valorEsperado) };
  }
  if (!a.cakto_doc || !a.cakto_email || !a.cakto_telefone) throw new Error("Faltam seus dados de cobrança (CPF/CNPJ, e-mail e telefone).");

  const p = await criarPix({
    nome: a.cakto_nome || "Cliente OrçaGrafica",
    email: a.cakto_email,
    telefone: a.cakto_telefone,
    docNumber: a.cakto_doc,
    fingerprint: `orcagrafica_${a.empresa_id}`,
    quantidade,
    ip,
  });
  const expira = p.pix.expirationDate ? new Date(p.pix.expirationDate.replace(" ", "T")).toISOString() : null;
  const valor = Number(p.amount) || valorEsperado;
  const { error } = await admin
    .from("assinaturas")
    .update({ cakto_pedido_id: p.id, cakto_pix_qr: p.pix.qrCode, cakto_pix_expira: expira, cakto_pix_valor: valor, cakto_pix_quantidade: quantidade })
    .eq("empresa_id", a.empresa_id);
  if (error) throw new Error(error.message);
  return { pedidoId: p.id, qrCode: p.pix.qrCode, expira, valor };
}

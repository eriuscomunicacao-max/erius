import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { registrarPagamento, registrarEstorno } from "@/lib/assinatura-pagamento";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SECRET = process.env.CAKTO_WEBHOOK_SECRET ?? "";
const PRODUTO_ID = process.env.CAKTO_PRODUTO_SISTEMA_ID ?? "2a568dc2-0513-40c5-b298-70074e1f3181";
const TOLERANCIA_S = 5 * 60;
const DIAS_CICLO = 30;
const DIAS_CARENCIA = 3;

// Eventos que liberam ou mantêm o acesso
const LIBERAM = new Set([
  "purchase_approved",
  "subscription_created",
  "subscription_renewed",
  "subscription_late_recovered",
  "subscription_resumed",
]);

// Eventos que tiram o acesso
const BLOQUEIAM: Record<string, "suspenso" | "cancelado" | "reembolsado"> = {
  subscription_late: "suspenso",
  subscription_paused: "suspenso",
  subscription_canceled: "cancelado",
  refund: "reembolsado",
  chargeback: "reembolsado",
};

function assinaturaOk(raw: string, ts: string | null, sig: string | null) {
  if (!SECRET || !ts || !sig) return false;
  if (Math.abs(Date.now() / 1000 - Number(ts)) > TOLERANCIA_S) return false;
  const esperado = "v1=" + crypto.createHmac("sha256", SECRET).update(`${ts}.${raw}`).digest("hex");
  const a = Buffer.from(sig);
  const b = Buffer.from(esperado);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function segredoCorpoOk(recebido: unknown) {
  if (!SECRET || typeof recebido !== "string") return false;
  const a = Buffer.from(recebido);
  const b = Buffer.from(SECRET);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  const raw = await req.text();
  const ts = req.headers.get("x-cakto-timestamp");
  const sig = req.headers.get("x-cakto-signature");

  let payload: any;
  try {
    payload = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const autentico = sig ? assinaturaOk(raw, ts, sig) : segredoCorpoOk(payload?.secret);
  if (!autentico) return NextResponse.json({ ok: false }, { status: 401 });

  const evento: string = payload?.event ?? "";
  const itens: any[] = Array.isArray(payload?.data) ? payload.data : [payload?.data];

  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
  });

  try {
    for (const item of itens) {
      if (!item || item?.product?.id !== PRODUTO_ID) continue;

      // Assinatura do app (Pix gerado dentro do OrçaGrafica): acha a empresa pelo id do pedido ou da assinatura
      const quem = { pedidoId: item?.id ? String(item.id) : undefined, assinaturaId: item?.subscription?.id ? String(item.subscription.id) : undefined };
      if (LIBERAM.has(evento) && (evento !== "purchase_approved" || item.status === "paid")) {
        // mesma chave que a consulta da tela usa (id do pedido), para o mesmo pagamento não contar 2x
        const chave = quem.pedidoId && quem.pedidoId !== quem.assinaturaId ? quem.pedidoId : `${item.id}:${item.paidAt ?? ""}`;
        await registrarPagamento(supabase, quem, chave, item.paidAt);
      } else if (evento === "refund" || evento === "chargeback") {
        await registrarEstorno(supabase, quem, String(item.id));
      }

      const email = String(item?.customer?.email ?? "").trim().toLowerCase();
      if (!email) continue;

      // Evita processar o mesmo evento duas vezes
      const chave = `${evento}:${item.id}`;
      const { error: dupErro } = await supabase.from("cakto_eventos").insert({ chave });
      if (dupErro) {
        if (dupErro.code === "23505") continue; // já processado
        throw dupErro;
      }

      const agora = new Date().toISOString();
      const assinaturaId = item?.subscription?.id ? { cakto_assinatura_id: String(item.subscription.id) } : {};

      if (LIBERAM.has(evento)) {
        if (evento === "purchase_approved" && item.status !== "paid") continue;
        const base = item.paidAt ? new Date(item.paidAt) : new Date();
        const ate = new Date(base.getTime() + (DIAS_CICLO + DIAS_CARENCIA) * 86400000);
        const { error } = await supabase.from("cakto_assinaturas").upsert(
          { email, status: "ativo", acesso_ate: ate.toISOString(), ultimo_evento: evento, atualizado_em: agora, ...assinaturaId },
          { onConflict: "email" },
        );
        if (error) throw error;
      } else if (BLOQUEIAM[evento]) {
        const { error } = await supabase.from("cakto_assinaturas").upsert(
          { email, status: BLOQUEIAM[evento], ultimo_evento: evento, atualizado_em: agora, ...assinaturaId },
          { onConflict: "email" },
        );
        if (error) throw error;
      } else if (evento === "subscription_renewal_refused") {
        // A Cakto ainda vai tentar cobrar de novo. Só registra.
        await supabase.from("cakto_assinaturas").update({ ultimo_evento: evento, atualizado_em: agora }).eq("email", email);
      }
    }
  } catch (e) {
    console.error("webhook cakto falhou", e);
    // 500 aparece como falha no histórico da Cakto, e você pode reenviar o evento
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

import { NextResponse } from "next/server";
import crypto from "node:crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Variáveis de ambiente (Vercel):
//   CAKTO_SECRET_PLANILHA_LATAM  -> secret do webhook criado na Cakto
//   META_CAPI_TOKEN              -> token da API de Conversões do Meta (opcional; sem ele só registra no log)
const SECRET = process.env.CAKTO_SECRET_PLANILHA_LATAM ?? "";
const PIXEL_ID = process.env.META_PIXEL_ID ?? "1365761865397737";
const CAPI_TOKEN = process.env.META_CAPI_TOKEN ?? "";

// Produtos principais do teste LATAM (planilla US$10 e combo US$12)
const PRODUTOS = new Set([
  "efac5f60-2f94-48a3-8af0-57b3b4b1160a",
  "84d6dacf-f37a-4e52-bb9d-0c76f3d5efb9",
]);

function igual(a: unknown, b: string) {
  if (!b || typeof a !== "string") return false;
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

const sha256 = (v: string) => crypto.createHash("sha256").update(v.trim().toLowerCase()).digest("hex");

export async function POST(req: Request) {
  let payload: any;
  try {
    payload = JSON.parse(await req.text());
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  if (!igual(payload?.secret, SECRET)) return NextResponse.json({ ok: false }, { status: 401 });
  if (payload?.event !== "purchase_approved") return NextResponse.json({ ok: true, ignorado: true });

  const itens: any[] = Array.isArray(payload?.data) ? payload.data : [payload?.data];

  try {
    for (const item of itens) {
      if (!item || !PRODUTOS.has(item?.product?.id) || item?.status !== "paid") continue;

      const email = String(item?.customer?.email ?? "");
      const valor = Number(item?.amount ?? item?.baseAmount ?? 0);
      const moeda = String(item?.currency ?? item?.offer?.currency ?? "USD").toUpperCase();
      console.log("compra LATAM aprovada", { id: item.id, produto: item.product?.name, valor, moeda });

      if (!CAPI_TOKEN) continue;

      const r = await fetch(`https://graph.facebook.com/v19.0/${PIXEL_ID}/events?access_token=${CAPI_TOKEN}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          data: [
            {
              event_name: "Purchase",
              event_time: Math.floor(Date.now() / 1000),
              event_id: `purchase_${item.id}`,
              action_source: "website",
              event_source_url: "https://orcagrafica.vercel.app/latam",
              user_data: email ? { em: [sha256(email)] } : {},
              custom_data: { value: valor, currency: moeda, content_name: item.product?.name },
            },
          ],
        }),
      });
      if (!r.ok) throw new Error(`Meta CAPI ${r.status}`);
    }
  } catch (e) {
    console.error("webhook cakto-planilha-latam falhou", e);
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

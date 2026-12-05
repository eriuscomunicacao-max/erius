import { redirect } from "next/navigation";
import { headers } from "next/headers";
import QRCode from "qrcode";
import Cabecalho from "@/components/Cabecalho";
import PagamentoPix from "@/components/PagamentoPix";
import MetaPixel from "@/components/MetaPixel";
import { getEmpresa } from "@/lib/empresa";
import { getAssinatura } from "@/lib/assinatura";
import { adminDb } from "@/lib/supabase-admin";
import { estadoDe } from "@/lib/assinatura-regras";
import { pixEmAberto, type PixEmAberto } from "@/lib/assinatura-pagamento";
import { CaktoErro } from "@/lib/cakto";
import { brl, dataBR } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Pagar({ searchParams }: { searchParams: { renovar?: string } }) {
  await getEmpresa();
  const a = await getAssinatura();
  if (!a?.cakto_doc) redirect("/assinatura?erro=" + encodeURIComponent("Você ainda não iniciou uma assinatura."));
  const estado = estadoDe(a);
  // Quem está com o acesso em dia só chega aqui para renovar de propósito (?renovar=1)
  if (estado === "gratis" || (estado === "ativo" && !searchParams.renovar)) redirect("/assinatura");

  const ip = headers().get("x-forwarded-for")?.split(",")[0]?.trim() || undefined;
  let pix: PixEmAberto;
  try {
    pix = await pixEmAberto(adminDb(), a, ip);
  } catch (e) {
    console.error("pagar/pix:", e);
    const msg = e instanceof CaktoErro ? e.detalhe : e instanceof Error ? e.message.slice(0, 160) : "erro desconhecido";
    redirect("/assinatura?erro=" + encodeURIComponent(`Não foi possível gerar o Pix: ${msg}`));
  }

  const dataUrl = await QRCode.toDataURL(pix.qrCode, { margin: 1, width: 440 });
  const primeira = !a.pago_ate; // 1º pagamento = venda nova (renovação não conta como compra nos anúncios)

  return (
    <>
      <Cabecalho titulo="Pagamento" sub="Pix" />
      <div className="mx-auto max-w-3xl space-y-4 p-4 lg:p-5">
        {primeira && (
          <MetaPixel evento="InitiateCheckout" umaVez={`ic_${pix.pedidoId}`} dados={{ value: pix.valor, currency: "BRL", content_name: "Assinatura OrçaGrafica" }} />
        )}
        <PagamentoPix
          cobrancaId={pix.pedidoId}
          valorNum={pix.valor}
          primeira={primeira}
          imagem={dataUrl}
          payload={pix.qrCode}
          valor={brl(pix.valor)}
          validoAte={pix.expira ? dataBR(pix.expira) : null}
          pagoAteInicial={a.pago_ate}
        />
        <a href="/assinatura" className="text-sm text-mute underline">Voltar</a>
      </div>
    </>
  );
}

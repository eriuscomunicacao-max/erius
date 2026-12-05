import Cabecalho from "@/components/Cabecalho";
import Enviar from "@/components/Enviar";
import { Valor } from "@/components/Privacidade";
import { getEmpresa } from "@/lib/empresa";
import { getAssinatura, precoDoPlano } from "@/lib/assinatura";
import { meuPapel } from "@/lib/papel";
import { valorMensal } from "@/lib/assentos";
import { estadoDe, diasRestantes } from "@/lib/assinatura-regras";
import { db } from "@/lib/supabase";
import { brl, dataBR } from "@/lib/format";
import { iniciarAssinatura, abrirCobranca, cancelarMinhaAssinatura, sairDaTelaAssinatura } from "../assinatura-actions";

export const dynamic = "force-dynamic";

export default async function Assinatura({ searchParams }: { searchParams: { erro?: string; ok?: string } }) {
  const [emp, a, papel] = await Promise.all([getEmpresa(), getAssinatura(), meuPapel()]);
  if (papel === "equipe") {
    return (
      <>
        <Cabecalho titulo="Acesso suspenso" sub={emp.nome} />
        <div className="mx-auto max-w-2xl p-4 lg:p-5">
          <p className="painel p-5 text-sm text-ink">O acesso da empresa está suspenso no momento. Fale com o responsável para regularizar a assinatura.</p>
          <form action={sairDaTelaAssinatura} className="mt-3"><button className="text-sm text-mute underline">Sair da conta</button></form>
        </div>
      </>
    );
  }
  const { data: { user } } = await db().auth.getUser();
  const estado = a ? estadoDe(a) : "expirado";
  const base = precoDoPlano();
  const extras = a?.assentos_extra ?? 0;
  const preco = valorMensal(base, extras);
  const pagoAte = a?.pago_ate ? a.pago_ate.slice(0, 10) : null;
  const cancelada = a?.status === "cancelado";
  const temAssinatura = !!a?.cakto_doc && !cancelada;

  return (
    <>
      <Cabecalho titulo="Assinatura" sub="Plano, pagamento e acesso" />
      <div className="mx-auto max-w-2xl space-y-4 p-4 lg:p-5">
        {searchParams.erro && <p className="rounded-lg border border-magenta/40 p-3 text-sm text-magenta" role="alert">{searchParams.erro}</p>}
        {searchParams.ok && <p className="rounded-lg border border-ciano/40 p-3 text-sm text-ciano">{searchParams.ok}</p>}

        <section className="painel p-5">
          <h2 className="titulo mb-1">Seu plano</h2>
          {estado === "gratis" && <p className="text-ink">Acesso livre. Nenhuma cobrança.</p>}
          {estado === "trial" && (
            <p className="text-ink">
              Teste grátis: <b>{diasRestantes(a!.trial_ate)} dia(s) restante(s)</b>. Assine agora para não perder o acesso.
            </p>
          )}
          {estado === "ativo" && (
            <p className="text-ink">
              Assinatura <b>{cancelada ? "cancelada" : "ativa"}</b>. Acesso garantido até <b>{dataBR(pagoAte!)}</b>
              {cancelada ? "." : ". Para renovar, pague o Pix do mês (botão abaixo)."}
            </p>
          )}
          {estado === "expirado" && (
            <p className="text-magenta">
              Seu acesso está bloqueado. Assine para voltar a usar. <span className="text-mute">Seus dados continuam guardados.</span>
            </p>
          )}
          {estado !== "gratis" && (
            <p className="mt-2 text-sm text-mute">
              Plano mensal: <span className="font-semibold text-ink"><Valor>{brl(preco)}</Valor></span> por mês{extras > 0 ? ` (inclui ${extras} funcionário${extras > 1 ? "s" : ""} adicional${extras > 1 ? "is" : ""})` : ""} · pagamento por Pix, dentro do app.
            </p>
          )}
        </section>

        {(estado === "trial" || estado === "expirado" || (estado === "ativo" && cancelada)) && (
          <section className="painel p-5">
            <h2 className="titulo mb-3">Assinar</h2>
            <form action={iniciarAssinatura} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="rotulo" htmlFor="nome">Nome ou razão social</label>
                <input id="nome" name="nome" defaultValue={a?.cakto_nome ?? emp.nome} required className="campo" />
              </div>
              <div>
                <label className="rotulo" htmlFor="cpf_cnpj">CPF ou CNPJ</label>
                <input id="cpf_cnpj" name="cpf_cnpj" defaultValue={a?.cakto_doc ?? emp.cnpj ?? ""} required inputMode="numeric" className="campo" placeholder="Só números" />
              </div>
              <div>
                <label className="rotulo" htmlFor="email">E-mail para a cobrança</label>
                <input id="email" name="email" type="email" defaultValue={a?.cakto_email ?? user?.email ?? ""} required className="campo" />
              </div>
              <div className="sm:col-span-2">
                <label className="rotulo" htmlFor="telefone">WhatsApp (com DDD)</label>
                <input id="telefone" name="telefone" type="tel" defaultValue={a?.cakto_telefone ?? ""} required inputMode="tel" className="campo" placeholder="11999999999" />
              </div>
              <div className="sm:col-span-2">
                <Enviar>Assinar por <Valor>{brl(preco)}</Valor>/mês</Enviar>
                <p className="mt-2 text-xs text-mute">
                  Na próxima tela você paga com Pix (QR Code ou copia e cola) sem sair do app. O acesso é liberado automaticamente quando o pagamento é confirmado.
                  {estado === "trial" && " A primeira cobrança vence quando o teste terminar."}
                </p>
              </div>
            </form>
          </section>
        )}

        {temAssinatura && (
          <section className="painel flex flex-wrap items-center gap-3 p-5">
            <form action={abrirCobranca}><button className="botao2">{estado === "ativo" ? "Renovar mensalidade (Pix)" : "Pagar mensalidade (Pix)"}</button></form>
            <form action={cancelarMinhaAssinatura}><button className="botao2 text-magenta">Cancelar assinatura</button></form>
            <p className="w-full text-xs text-mute">Cancelando, você mantém o acesso até o fim do período já pago.</p>
          </section>
        )}

        {estado === "expirado" && (
          <form action={sairDaTelaAssinatura}><button className="text-sm text-mute underline">Sair da conta</button></form>
        )}
      </div>
    </>
  );
}

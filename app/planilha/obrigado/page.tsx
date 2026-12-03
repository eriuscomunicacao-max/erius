import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Compra confirmada | OrçaGrafica",
  robots: { index: false, follow: false },
};

const CHECKOUT_SISTEMA = "https://pay.cakto.com.br/dgiq4sa?sck=upsell_planilha";

export default function Obrigado() {
  return (
    <main className="min-h-screen bg-[#F7F9FC] px-4 py-14 text-slate-700">
      <div className="mx-auto max-w-2xl">
        <div className="rounded-2xl border border-green-200 bg-green-50 p-5 text-center">
          <h1 className="text-2xl font-extrabold text-slate-900">Compra confirmada</h1>
          <p className="mt-2 text-sm">
            O acesso à planilha foi enviado para o seu e-mail. Se não chegar em alguns minutos, confira o spam e a aba Promoções.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border-2 border-[#1A1A1A] bg-white p-7 shadow-lg">
          <div className="text-xs font-bold tracking-wider text-[#0A86BD]">QUER AUTOMATIZAR O QUE A PLANILHA FAZ?</div>
          <h2 className="mt-2 text-2xl font-extrabold text-slate-900">Sistema OrçaGrafica</h2>
          <p className="mt-2 text-slate-600">
            O mesmo controle da planilha, sem digitar fórmula: orçamento em PDF com a sua logo, ordens de serviço com prazo, cobrança de saldo e relatório do mês.
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            {[
              "Orçamento em PDF com a sua logo e as suas cores",
              "Ordem de serviço com alerta de prazo e arquivo do layout",
              "Quem ainda deve e quanto, com recebimento em 1 clique",
              "Meu Assessor: divide o dinheiro em material, tráfego, pró-labore e caixa",
              "Relatório mensal em PDF",
            ].map((t) => (
              <li key={t} className="flex gap-2">
                <span className="text-[#0A86BD]">✔</span>
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-5 text-3xl font-extrabold text-slate-900">
            R$ 49,00 <span className="text-base font-medium text-slate-500">por mês</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">Assinatura mensal, renovada todo mês. Cancele quando quiser. 7 dias de garantia.</p>
          <a
            href={CHECKOUT_SISTEMA}
            className="mt-5 block rounded-xl bg-[#00AEEF] px-6 py-4 text-center text-base font-bold text-[#04121f] hover:bg-[#26BDF5]"
          >
            Quero assinar o sistema por R$ 49,00/mês
          </a>
          <p className="mt-3 text-center text-xs text-slate-500">Depois do pagamento, você recebe o link para criar a sua conta com o mesmo e-mail da compra.</p>
        </div>

        <p className="mt-6 text-center text-sm text-slate-500">
          Prefere só a planilha por enquanto? É só fechar esta página. O seu acesso já está no e-mail.
        </p>
      </div>
    </main>
  );
}

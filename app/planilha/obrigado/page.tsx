import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Compra confirmada | OrçaGrafica",
  robots: { index: false, follow: false },
};

const CHECKOUT_SISTEMA = "https://pay.cakto.com.br/dgiq4sa?sck=upsell_planilha";

// Link "/copy" abre direto a tela "Fazer uma cópia" do Google (o link normal abre só para visualização).
const LINK_PLANILHA = "https://docs.google.com/spreadsheets/d/19hurrdekY-xK0A5KAHbx_zph3r2ShsDJ/copy";
// Link normal (abre só para visualização), como reserva.
const LINK_PLANILHA_VER =
  "https://docs.google.com/spreadsheets/d/19hurrdekY-xK0A5KAHbx_zph3r2ShsDJ/edit?usp=sharing&ouid=113814895626230217767&rtpof=true&sd=true";

const PASSOS_PLANILHA = [
  "Abra o seu e-mail. Se não chegar em alguns minutos, olhe o spam e a aba Promoções.",
  "Clique no link da planilha.",
  "Em Arquivo, clique em Fazer uma cópia. A planilha fica na sua conta Google.",
  "Comece pela aba “Comece aqui” e cadastre os seus produtos.",
];

const COMPARACAO: { item: string; planilha: string; sistema: string }[] = [
  { item: "Onde você usa", planilha: "Google Sheets", sistema: "Online, no computador ou no celular" },
  { item: "Orçamento", planilha: "Pronto para imprimir", sistema: "PDF com a sua logo e as suas cores" },
  { item: "Ordem de serviço", planilha: "Com alerta de prazo", sistema: "Com alerta de prazo e arquivo do layout" },
  { item: "Cobrança do saldo", planilha: "Lista de quem deve", sistema: "Lista de quem deve, com recebimento em 1 clique" },
  { item: "Relatório do mês", planilha: "Painel na planilha", sistema: "Relatório em PDF" },
  { item: "Quanto custa", planilha: "R$ 19,90 uma vez (você já pagou)", sistema: "R$ 49,00 por mês" },
];

const PASSOS_SISTEMA = [
  "Clique no botão e pague na página segura da Cakto.",
  "Você recebe um e-mail com o link para criar a sua conta.",
  "Crie a conta com o mesmo e-mail da compra. O acesso é liberado na hora.",
];

export default function Obrigado() {
  return (
    <main className="min-h-screen bg-[#F7F9FC] px-4 py-12 text-slate-700">
      <div className="mx-auto max-w-2xl">
        {/* 0. Botão grande para pegar a planilha agora */}
        <section className="mb-6 text-center">
          <div className="text-xs font-bold tracking-wider text-green-700">COMPRA CONFIRMADA</div>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">Pegue a sua planilha agora</h1>
          <a
            href={LINK_PLANILHA}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 block w-full animate-pulse rounded-2xl bg-green-600 px-4 py-7 text-center text-xl font-extrabold uppercase leading-tight text-white shadow-xl ring-4 ring-green-300 hover:bg-green-700 sm:px-6 sm:py-9 sm:text-3xl"
          >
            Clique aqui para baixar sua planilha
          </a>
          <p className="mt-3 text-base font-semibold text-slate-800">
            Vai abrir uma tela do Google. Clique em <span className="rounded bg-yellow-200 px-1">“Fazer uma cópia”</span>.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Entre com a sua conta Google (Gmail). A cópia fica no seu Drive e aí você digita e usa tudo normalmente.
          </p>
          <p className="mt-3 text-xs text-slate-400">
            Não abriu?{" "}
            <a href={LINK_PLANILHA_VER} target="_blank" rel="noopener noreferrer" className="underline">
              Use este link
            </a>{" "}
            e, na planilha, vá em Arquivo → Fazer uma cópia.
          </p>
        </section>

        {/* 1. O que fazer agora com a planilha */}
        <section className="rounded-2xl border border-green-200 bg-green-50 p-6">
          <h2 className="text-lg font-extrabold text-slate-900">Também enviamos para o seu e-mail</h2>
          <p className="mt-1 text-sm">Se preferir, veja como abrir em 4 passos:</p>
          <ol className="mt-4 space-y-3">
            {PASSOS_PLANILHA.map((t, i) => (
              <li key={t} className="flex gap-3 text-sm">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green-600 text-xs font-bold text-white">
                  {i + 1}
                </span>
                <span className="pt-0.5">{t}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* 2. Oferta opcional */}
        <div className="mt-10 text-center">
          <div className="text-xs font-bold tracking-wider text-slate-500">OFERTA OPCIONAL</div>
          <h2 className="mt-1 text-2xl font-extrabold text-slate-900">Quer parar de preencher planilha na mão?</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
            O <strong>Sistema OrçaGrafica</strong> faz o mesmo controle da planilha sem você digitar fórmula. É um programa
            online, separado da planilha que você acabou de comprar.
          </p>
        </div>

        <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="grid grid-cols-[1.1fr_1fr_1.3fr] bg-slate-100 text-xs font-bold text-slate-600">
            <div className="p-3"> </div>
            <div className="p-3">Planilha (você já tem)</div>
            <div className="bg-[#E6F6FD] p-3 text-[#0A86BD]">Sistema OrçaGrafica</div>
          </div>
          {COMPARACAO.map((l) => (
            <div key={l.item} className="grid grid-cols-[1.1fr_1fr_1.3fr] border-t border-slate-100 text-sm">
              <div className="p-3 font-semibold text-slate-800">{l.item}</div>
              <div className="p-3 text-slate-600">{l.planilha}</div>
              <div className="bg-[#F3FBFF] p-3 text-slate-800">{l.sistema}</div>
            </div>
          ))}
        </section>

        <p className="mt-3 text-center text-sm text-slate-600">
          O <strong>Meu Assessor</strong>, que divide o dinheiro de cada venda em material, tráfego, pró-labore e caixa, também faz parte do
          sistema.
        </p>

        {/* 3. Preço, botão e o que acontece depois */}
        <section className="mt-6 rounded-2xl border-2 border-[#1A1A1A] bg-white p-6 shadow-lg">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div className="text-3xl font-extrabold text-slate-900">
              R$ 49,00 <span className="text-base font-medium text-slate-500">por mês</span>
            </div>
            <div className="text-xs text-slate-500">Cancele quando quiser · 7 dias de garantia</div>
          </div>

          <a
            href={CHECKOUT_SISTEMA}
            className="mt-4 block rounded-xl bg-[#00AEEF] px-6 py-4 text-center text-base font-bold text-[#04121f] hover:bg-[#26BDF5]"
          >
            Quero o sistema por R$ 49,00/mês
          </a>

          <div className="mt-5 border-t border-slate-100 pt-4">
            <div className="text-xs font-bold tracking-wider text-slate-500">DEPOIS DO CLIQUE</div>
            <ol className="mt-2 space-y-2 text-sm">
              {PASSOS_SISTEMA.map((t, i) => (
                <li key={t} className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#00AEEF] text-xs font-bold text-[#04121f]">
                    {i + 1}
                  </span>
                  <span className="pt-0.5">{t}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <p className="mt-6 text-center text-sm text-slate-500">
          Não quer o sistema agora? É só fechar esta página. O acesso à planilha já está no seu e-mail e não depende desta oferta.
        </p>
      </div>
    </main>
  );
}

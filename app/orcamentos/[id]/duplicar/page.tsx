import Cabecalho from "@/components/Cabecalho";
import NovoOrcamento from "@/components/NovoOrcamento";
import { carregarOrcamentos, carregarProdutos, carregarPadroes } from "@/lib/data";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic"; 

// Abre uma cópia do orçamento para editar e salvar como um orçamento NOVO (o original não muda).
export default async function DuplicarOrcamento({ params }: { params: { id: string } }) {
  const [orcs, produtos, padroes] = await Promise.all([carregarOrcamentos(), carregarProdutos(), carregarPadroes()]);
  const o = orcs.find((x) => x.id === params.id);
  if (!o) notFound();
  return (
    <>
      <Cabecalho titulo="Duplicar orçamento" sub={`Cópia do #${String(o.numero).padStart(4, "0")} (${o.cliente}) · informe o novo cliente`} />
      <div className="p-4 lg:p-5">
        <section className="painel p-5">
          <p className="mb-4 rounded-lg border border-line p-3 text-sm text-mute">
            Esta é uma cópia. O orçamento original não é alterado: só vira um novo orçamento quando você clicar em &quot;Salvar orçamento&quot;.
          </p>
          <NovoOrcamento produtos={produtos} padroes={padroes} inicial={o} duplicar />
        </section>
      </div>
    </>
  );
}

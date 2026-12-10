"use client";
export default function Erro({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="p-8">
      <div className="painel max-w-xl p-6">
        <h2 className="titulo">Não foi possível carregar esta tela</h2>
        <p className="mt-2 text-sm text-mute">
          Isso costuma ser uma falha momentânea. Clique em &quot;Tentar de novo&quot; ou atualize a página. Seus dados não foram perdidos.
        </p>
        <p className="mt-2 text-sm text-mute">
          Se o problema continuar, chame o suporte no WhatsApp (segunda a sexta, das 7h às 17h) e informe o código abaixo.
        </p>
        {error.digest && <p className="mt-2 text-xs text-mute">Código: {error.digest}</p>}
        <button onClick={reset} className="botao mt-4">Tentar de novo</button>
      </div>
    </div>
  );
}

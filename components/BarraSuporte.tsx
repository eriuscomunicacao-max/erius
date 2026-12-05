// Barra fina fixa no topo (só dentro do sistema): horário do suporte no WhatsApp.
const NUMERO = "5519990013719"; // (19) 99001-3719

export default function BarraSuporte() {
  return (
    <a
      href={`https://wa.me/${NUMERO}?text=${encodeURIComponent("Olá! Preciso de ajuda com o OrçaGrafica.")}`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed inset-x-0 top-0 z-50 flex h-7 items-center justify-center bg-[#C6F10E] px-3 text-center text-[12px] font-semibold leading-none text-black print:hidden"
    >
      Suporte no WhatsApp de segunda a sexta, das 7h às 17h
    </a>
  );
}

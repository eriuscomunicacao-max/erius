"use client";
import { useEffect, useState, type ReactNode } from "react";
import MetaPixel, { trackMeta, consentido } from "@/components/MetaPixel";
import { PLANILHA } from "@/lib/planilha-produto";
import { enviarCapi, getClickId, uid } from "./track";

// Página /planilha/27: mesmo comportamento da /planilha, mas com o checkout e o valor de R$ 27.
const CHECKOUT_27 = "https://pay.cakto.com.br/3auhcy2_1231642"; // oferta "Planilha para Gráfica (teste vídeo B)", R$ 27
const VALOR_27 = 27;
let jaDisparou = false;
let viewContentEnviado = false;

/** Carrega o Pixel, registra o PageView e o ViewContent (navegador + servidor), com o valor de R$ 27. */
export function Tracking27() {
  useEffect(() => {
    const disparar = () => {
      if (viewContentEnviado || !consentido()) return;
      viewContentEnviado = true;
      const eventId = uid("vc");
      trackMeta(
        "ViewContent",
        { content_name: PLANILHA.nome, content_ids: [PLANILHA.id], content_type: "product", value: VALOR_27, currency: PLANILHA.moeda },
        eventId
      );
      enviarCapi("ViewContent", eventId, undefined, VALOR_27);
    };
    disparar();
    window.addEventListener("cookies-marketing", disparar); // quando aceitar o aviso de cookies
    return () => window.removeEventListener("cookies-marketing", disparar);
  }, []);

  return <MetaPixel />;
}

function useCheckout() {
  const [href, setHref] = useState(CHECKOUT_27);

  useEffect(() => {
    // repassa UTMs/fbclid da página para o checkout e leva o id do clique (sck e src)
    const u = new URL(CHECKOUT_27);
    new URLSearchParams(window.location.search).forEach((v, k) => u.searchParams.set(k, v));
    const id = getClickId();
    u.searchParams.set("sck", id);
    u.searchParams.set("src", id);
    setHref(u.toString());
  }, []);

  const onClick = () => {
    if (jaDisparou) return;
    jaDisparou = true;
    const eventId = uid("ic");
    trackMeta(
      "InitiateCheckout",
      { content_name: PLANILHA.nome, content_ids: [PLANILHA.id], content_type: "product", value: VALOR_27, currency: PLANILHA.moeda, num_items: 1 },
      eventId
    );
    if (consentido()) enviarCapi("InitiateCheckout", eventId, getClickId(), VALOR_27);
  };

  return { href, onClick };
}

export function Cta({ children, className = "" }: { children: ReactNode; className?: string }) {
  const { href, onClick } = useCheckout();
  return (
    <a
      href={href}
      onClick={onClick}
      className={`inline-flex items-center justify-center rounded-lg bg-[#00AEEF] px-6 py-3 font-semibold text-[#04121f] shadow-md transition hover:brightness-95 ${className}`}
    >
      {children}
    </a>
  );
}

/** Botão fixo no celular: só aparece depois que o visitante rola além do começo da página. */
export function StickyCta({ preco }: { preco: string }) {
  const { href, onClick } = useCheckout();
  const [ver, setVer] = useState(false);

  useEffect(() => {
    const f = () => setVer(window.scrollY > 500);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

  if (!ver) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 p-3 shadow-[0_-4px_12px_rgba(0,0,0,0.06)] backdrop-blur md:hidden">
      <a href={href} onClick={onClick} className="flex w-full items-center justify-center rounded-lg bg-[#00AEEF] py-3 font-semibold text-[#04121f]">
        Comprar por {preco}
      </a>
    </div>
  );
}

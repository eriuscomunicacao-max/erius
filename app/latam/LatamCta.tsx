"use client";

import { useEffect, useState } from "react";
import { CHECKOUT_URL, PIXEL_ID, PRECIO_NUM } from "./config";

type Fbq = (...args: any[]) => void;

function getFbq(): Fbq | undefined {
  return typeof window === "undefined" ? undefined : ((window as unknown as { fbq?: Fbq }).fbq);
}

/** Carga el Pixel de Meta si la página aún no lo tiene y registra la visita al contenido. */
export function LatamTracking() {
  useEffect(() => {
    const w = window as any;
    // Isolamento: só o Pixel do LATAM recebe eventos desta página (trackSingle),
    // mesmo que outro Pixel (BR) já tenha sido carregado antes na navegação.
    if (!w.fbq) {
      const n: any = (w.fbq = function (...args: unknown[]) {
        n.callMethod ? n.callMethod.apply(n, args) : n.queue.push(args);
      });
      if (!w._fbq) w._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = "2.0";
      n.queue = [];
      const s = document.createElement("script");
      s.async = true;
      s.src = "https://connect.facebook.net/en_US/fbevents.js";
      document.head.appendChild(s);
    }
    w.fbq("init", PIXEL_ID);
    w.fbq("trackSingle", PIXEL_ID, "PageView");
    w.fbq("trackSingle", PIXEL_ID, "ViewContent", { content_name: "Planilla OrcaGrafica LATAM", value: PRECIO_NUM, currency: "USD" });
  }, []);
  return null;
}

function useHref() {
  const [href, setHref] = useState(CHECKOUT_URL || "#");
  useEffect(() => {
    if (!CHECKOUT_URL) return;
    const q = window.location.search.replace(/^\?/, "");
    setHref(q ? CHECKOUT_URL + (CHECKOUT_URL.includes("?") ? "&" : "?") + q : CHECKOUT_URL);
  }, []);
  return href;
}

function track() {
  getFbq()?.("trackSingle", PIXEL_ID, "InitiateCheckout", { value: PRECIO_NUM, currency: "USD", content_name: "Planilla OrcaGrafica LATAM" });
}

export function Cta({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const href = useHref();
  return (
    <a
      href={href}
      onClick={track}
      className={`inline-block rounded-xl bg-[#00AEEF] px-6 py-3 font-bold text-[#04121f] shadow-md transition hover:bg-[#26BDF5] ${className}`}
    >
      {children}
    </a>
  );
}

/** Barra fija abajo en el celular. */
export function StickyCta({ precio }: { precio: string }) {
  const href = useHref();
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur md:hidden">
      <a href={href} onClick={track} className="block rounded-xl bg-[#00AEEF] px-4 py-3 text-center font-bold text-[#04121f]">
        Quiero la planilla por {precio}
      </a>
    </div>
  );
}

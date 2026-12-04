import type { Metadata } from "next";
import { ASESOR_CHECKOUT_URL, ASESOR_PRECIO, LISTA_ESPERA_URL, SOPORTE_WHATSAPP } from "../config";

export const metadata: Metadata = {
  title: "Compra confirmada | OrcaGrafica",
  robots: { index: false, follow: false },
};

const PASOS = [
  "Abre tu correo. Si no llega en unos minutos, revisa el spam y la pestaña Promociones.",
  "Haz clic en el enlace de la planilla.",
  "En Archivo, haz clic en Hacer una copia. La planilla queda en tu cuenta de Google.",
  "Empieza por la hoja Empieza aquí y registra tus productos.",
];

const INCLUYE = [
  "Divide cada peso que entra en cuatro sobres: material, publicidad, tu sueldo y la caja de la empresa.",
  "Te avisa cuando un sobre queda corto o en negativo.",
  "Muestra cuánto vendes por cada $1 que inviertes en publicidad.",
  "Informe mensual listo para imprimir o guardar en PDF.",
];

export default function Gracias() {
  return (
    <main lang="es" className="min-h-screen bg-[#F7F9FC] px-4 py-12 text-slate-700">
      <div className="mx-auto max-w-2xl">
        <section className="rounded-2xl border border-green-200 bg-green-50 p-6">
          <div className="text-xs font-bold tracking-wider text-green-700">COMPRA CONFIRMADA</div>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">Tu planilla va en camino</h1>
          <p className="mt-1 text-sm">Así la abres, en 4 pasos:</p>
          <ol className="mt-4 space-y-3">
            {PASOS.map((t, i) => (
              <li key={t} className="flex gap-3 text-sm">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green-600 text-xs font-bold text-white">{i + 1}</span>
                <span className="pt-0.5">{t}</span>
              </li>
            ))}
          </ol>
        </section>

        {ASESOR_CHECKOUT_URL && (
          <>
            <div className="mt-10 text-center">
              <div className="text-xs font-bold tracking-wider text-slate-500">OFERTA OPCIONAL</div>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900">Separa el dinero de tu casa del de tu taller</h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
                <strong>Mi Asesor de Dinero</strong> es una segunda planilla, aparte de la que acabas de comprar. Te dice a dónde va cada peso que entra.
              </p>
            </div>
            <section className="mt-6 rounded-2xl border-2 border-[#1A1A1A] bg-white p-6 shadow-lg">
              <ul className="space-y-2 text-sm">
                {INCLUYE.map((t) => (
                  <li key={t} className="flex gap-2">
                    <span className="text-[#0A86BD]">✔</span>
                    {t}
                  </li>
                ))}
              </ul>
              <div className="mt-5 text-3xl font-extrabold text-slate-900">
                {ASESOR_PRECIO} <span className="text-base font-medium text-slate-500">pago único</span>
              </div>
              <a href={ASESOR_CHECKOUT_URL} className="mt-4 block rounded-xl bg-[#00AEEF] px-6 py-4 text-center text-base font-bold text-[#04121f] hover:bg-[#26BDF5]">
                Quiero Mi Asesor de Dinero por {ASESOR_PRECIO}
              </a>
              <p className="mt-3 text-center text-xs text-slate-500">Acceso por correo · se abre en Google Sheets · 7 días de garantía</p>
            </section>
          </>
        )}

        {LISTA_ESPERA_URL && (
          <p className="mt-8 text-center text-sm text-slate-600">
            ¿Te gustaría un sistema online en español, con presupuestos en PDF y usuarios para empleados?{" "}
            <a href={LISTA_ESPERA_URL} className="font-medium text-[#0A86BD] underline">
              Avísame cuando esté listo
            </a>
            .
          </p>
        )}

        <p className="mt-8 text-center text-sm text-slate-500">
          ¿No quieres nada más ahora? Solo cierra esta página. El acceso a tu planilla ya está en tu correo.
          {SOPORTE_WHATSAPP && (
            <>
              {" "}
              ¿Dudas?{" "}
              <a href={`https://wa.me/${SOPORTE_WHATSAPP}`} className="text-[#0A86BD] underline">
                Escríbenos por WhatsApp
              </a>
              .
            </>
          )}
        </p>
      </div>
    </main>
  );
}

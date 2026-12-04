import type { Metadata } from "next";
import { Cta, StickyCta, LatamTracking } from "./LatamCta";
import { COMBO_PRECIO, COMBO_PRECIO_NUM, INSTAGRAM_URL, LISTA_ESPERA_URL, LOGO_URL, NOMBRE_NEGOCIO, PRECIO, PRECIO_NUM, SOPORTE_WHATSAPP } from "./config";

// Colores de impresión (CMYK): cian, magenta, amarillo y negro. Es el idioma de quien trabaja en un taller gráfico.
const CMYK = [
  { bg: "bg-[#00AEEF]", txt: "text-[#04121f]", top: "border-t-[#00AEEF]", left: "border-l-[#00AEEF]" },
  { bg: "bg-[#EC008C]", txt: "text-white", top: "border-t-[#EC008C]", left: "border-l-[#EC008C]" },
  { bg: "bg-[#FFD500]", txt: "text-[#1A1A1A]", top: "border-t-[#FFD500]", left: "border-l-[#FFD500]" },
  { bg: "bg-[#1A1A1A]", txt: "text-white", top: "border-t-[#1A1A1A]", left: "border-l-[#1A1A1A]" },
];

function CmykBar({ className = "h-1.5" }: { className?: string }) {
  return (
    <div className={`flex w-full ${className}`} aria-hidden="true">
      {CMYK.map((c, i) => (
        <span key={i} className={`flex-1 ${c.bg}`} />
      ))}
    </div>
  );
}

function CmykDots() {
  return (
    <span className="mr-2 inline-flex gap-0.5 align-middle" aria-hidden="true">
      {CMYK.map((c, i) => (
        <span key={i} className={`h-2.5 w-2.5 rounded-full ${c.bg}`} />
      ))}
    </span>
  );
}

function CropMarks({ children }: { children: React.ReactNode }) {
  const m = "absolute h-4 w-4 border-[#1A1A1A]";
  return (
    <div className="relative px-5 py-5">
      <span className={`${m} left-0 top-0 border-l-2 border-t-2`} aria-hidden="true" />
      <span className={`${m} right-0 top-0 border-r-2 border-t-2`} aria-hidden="true" />
      <span className={`${m} bottom-0 left-0 border-b-2 border-l-2`} aria-hidden="true" />
      <span className={`${m} bottom-0 right-0 border-b-2 border-r-2`} aria-hidden="true" />
      {children}
    </div>
  );
}

const TEM_SUPORTE = !!SOPORTE_WHATSAPP;

export const metadata: Metadata = {
  title: "Planilla para talleres gráficos y comunicación visual | Presupuestos, cobranza y utilidad",
  description:
    "Deja de perder dinero por presupuestos mal hechos y saldos olvidados. Planilla lista para talleres gráficos y comunicación visual: presupuestos, pedidos, cobranza, caja y utilidad. Se abre en Google Sheets.",
  openGraph: {
    title: "Planilla para talleres gráficos y comunicación visual",
    description: "Presupuestos, pedidos, cobranza, caja y utilidad del mes en un solo lugar.",
  },
};

/* ------------------------------------------------------------------ */
/* Pantallas de planilla dibujadas en código (valores de ejemplo)      */
/* ------------------------------------------------------------------ */

function Ventana({ hojas, activa, label, children }: { hojas: string[]; activa: string; label: string; children: React.ReactNode }) {
  return (
    <div role="img" aria-label={label} className="w-full min-w-0 max-w-full overflow-hidden rounded-xl border border-slate-300 bg-white text-left shadow-xl">
      <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-100 px-3 py-2" aria-hidden="true">
        <span className="h-2.5 w-2.5 rounded-full bg-[#EC008C]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#FFD500]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#00AEEF]" />
        <span className="ml-2 truncate text-xs font-medium text-slate-600">Planilla OrcaGrafica</span>
      </div>
      <div className="flex gap-0.5 overflow-hidden border-b border-slate-200 bg-slate-50 px-2 pt-2 sm:gap-1" aria-hidden="true">
        {hojas.map((a) => (
          <span
            key={a}
            className={`whitespace-nowrap rounded-t-md px-1.5 py-1.5 text-[10px] font-semibold sm:px-3 sm:text-[11px] ${
              a === activa ? "border border-b-0 border-slate-200 bg-white text-[#076E99]" : "text-slate-500"
            }`}
          >
            {a}
          </span>
        ))}
      </div>
      <div aria-hidden="true" className="p-3 sm:p-4">
        {children}
      </div>
    </div>
  );
}

const HOJAS = ["Panel", "Presupuesto", "Pedidos", "Cobranza", "Caja", "Utilidad"];

const ESTADO: Record<string, string> = {
  Pagado: "bg-green-100 text-green-700",
  Parcial: "bg-amber-100 text-amber-700",
  "Sin pagar": "bg-red-100 text-red-700",
};

function MockCobranza() {
  const filas = [
    { cli: "Panadería Central", ped: "#0012", total: "$ 1,850", pago: "$ 0", saldo: "$ 1,850", st: "Sin pagar" },
    { cli: "Refaccionaria Silva", ped: "#0015", total: "$ 2,400", pago: "$ 1,200", saldo: "$ 1,200", st: "Parcial" },
    { cli: "Estudio Bella", ped: "#0018", total: "$ 980", pago: "$ 490", saldo: "$ 490", st: "Parcial" },
    { cli: "Clínica Sonrisa", ped: "#0009", total: "$ 640", pago: "$ 640", saldo: "$ 0", st: "Pagado" },
  ];
  return (
    <Ventana hojas={HOJAS} activa="Cobranza" label="Ejemplo de la hoja Cobranza: lista de clientes con saldo pendiente">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-bold text-slate-900">Lista de cobranza</span>
        <span className="rounded-md bg-red-50 px-2 py-1 text-xs font-semibold text-red-700">Total por cobrar: $ 3,540</span>
      </div>
      <div className="max-w-full">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="bg-[#1A1A1A] text-white">
              {["Cliente", "Pedido", "Total", "Pagado", "Saldo", "Estado"].map((h) => (
                <th key={h} className={`px-2 py-2 text-left font-semibold ${["Pedido", "Total", "Pagado"].includes(h) ? "hidden sm:table-cell" : ""}`}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filas.map((l, i) => (
              <tr key={l.ped} className={i % 2 ? "bg-slate-50" : "bg-white"}>
                <td className="px-2 py-2 font-medium text-slate-800">{l.cli}</td>
                <td className="hidden px-2 py-2 text-slate-600 sm:table-cell">{l.ped}</td>
                <td className="hidden px-2 py-2 text-slate-600 sm:table-cell">{l.total}</td>
                <td className="hidden px-2 py-2 text-slate-600 sm:table-cell">{l.pago}</td>
                <td className={`px-2 py-2 font-bold ${l.saldo === "$ 0" ? "text-slate-500" : "text-red-600"}`}>{l.saldo}</td>
                <td className="px-2 py-2">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${ESTADO[l.st]}`}>{l.st}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Ventana>
  );
}

function MockUtilidad() {
  const meses = [
    { m: "Jul", f: 62, d: 44 },
    { m: "Ago", f: 70, d: 47 },
    { m: "Sep", f: 66, d: 49 },
    { m: "Oct", f: 78, d: 50 },
    { m: "Nov", f: 84, d: 52 },
    { m: "Dic", f: 90, d: 55 },
  ];
  const tarjetas = [
    { t: "Facturación", v: "$ 18,400", c: "border-t-[#00AEEF]" },
    { t: "Gastos", v: "$ 11,250", c: "border-t-[#EC008C]" },
    { t: "Utilidad", v: "$ 7,150", c: "border-t-[#FFD500]" },
    { t: "Margen", v: "38.9%", c: "border-t-[#1A1A1A]" },
  ];
  return (
    <Ventana hojas={HOJAS} activa="Utilidad" label="Ejemplo de la hoja Facturación y Utilidad: totales del mes y gráfico de los últimos meses">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {tarjetas.map((c) => (
          <div key={c.t} className={`rounded-md border border-slate-200 border-t-4 ${c.c} bg-white p-2`}>
            <div className="text-[10px] text-slate-500">{c.t}</div>
            <div className="text-sm font-extrabold text-slate-900">{c.v}</div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex h-36 items-end justify-between gap-2 border-b border-slate-200 px-1">
        {meses.map((x) => (
          <div key={x.m} className="flex flex-1 flex-col items-center gap-1">
            <div className="flex h-28 w-full items-end justify-center gap-1">
              <span className="w-1/2 max-w-[18px] rounded-t bg-[#00AEEF]" style={{ height: `${x.f}%` }} />
              <span className="w-1/2 max-w-[18px] rounded-t bg-[#EC008C]" style={{ height: `${x.d}%` }} />
            </div>
            <span className="text-[10px] text-slate-500">{x.m}</span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-4 text-[10px] text-slate-600">
        <span className="flex items-center gap-1">
          <i className="h-2 w-2 rounded-sm bg-[#00AEEF]" /> Facturación
        </span>
        <span className="flex items-center gap-1">
          <i className="h-2 w-2 rounded-sm bg-[#EC008C]" /> Gastos
        </span>
      </div>
    </Ventana>
  );
}

function MockPresupuesto() {
  const items = [
    { d: "Lona banner 1x2 m", q: "3 un · 2 m² c/u", v: "$ 540" },
    { d: "Tarjetas de presentación 4x4 tintas", q: "1 millar", v: "$ 190" },
    { d: "Adhesivo vinil con corte", q: "4.5 m²", v: "$ 382" },
  ];
  return (
    <Ventana hojas={HOJAS} activa="Presupuesto" label="Ejemplo de presupuesto listo para imprimir, calculado por m², millar y unidad">
      <div className="rounded-md border border-slate-300 bg-white p-3">
        <div className="flex items-start justify-between border-b border-slate-200 pb-2">
          <div>
            <div className="text-sm font-extrabold text-slate-900">PRESUPUESTO Nº 0042</div>
            <div className="text-[10px] text-slate-500">Tu taller · tu contacto aquí</div>
          </div>
          <div className="text-right text-[10px] text-slate-500">
            Validez: 7 días
            <br />
            Plazo: 3 días hábiles
          </div>
        </div>
        <div className="mt-2 text-[11px] text-slate-600">Cliente: Panadería Central</div>
        <table className="mt-2 w-full border-collapse text-[11px]">
          <thead>
            <tr className="bg-[#1A1A1A] text-white">
              <th className="px-2 py-1.5 text-left font-semibold">Ítem</th>
              <th className="px-2 py-1.5 text-left font-semibold">Cantidad</th>
              <th className="px-2 py-1.5 text-right font-semibold">Valor</th>
            </tr>
          </thead>
          <tbody>
            {items.map((i, k) => (
              <tr key={i.d} className={k % 2 ? "bg-slate-50" : "bg-white"}>
                <td className="px-2 py-1.5 font-medium text-slate-800">{i.d}</td>
                <td className="px-2 py-1.5 text-slate-600">{i.q}</td>
                <td className="px-2 py-1.5 text-right text-slate-800">{i.v}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2">
          <span className="text-[10px] text-slate-500">Pago: 50% de anticipo + 50% a la entrega</span>
          <span className="rounded bg-[#FFD500] px-2 py-1 text-xs font-extrabold text-[#1A1A1A]">Total $ 1,112</span>
        </div>
      </div>
    </Ventana>
  );
}

const problemas = [
  { t: "El cliente pide el precio otra vez", d: "Y nadie encuentra el valor que se acordó por WhatsApp." },
  { t: "Pagó el anticipo y el saldo se olvidó", d: "El pedido salió del taller y el resto del dinero se quedó en la calle." },
  { t: "Vendes mucho, pero no sabes la utilidad", d: "Entró dinero, pero después de material y gastos nadie sabe cuánto sobró." },
  { t: "Pedidos y plazos regados", d: "Mensajes en el chat, apuntes en la libreta y plazos que se escapan." },
];

const bloques = [
  {
    tag: "COBRANZA",
    titulo: "Descubre en 1 minuto quién te debe y cuánto",
    texto: "Cada pago se descuenta del pedido. Lo que queda aparece en una lista, del mayor saldo al menor.",
    items: ["Estado automático: Pagado, Parcial o Sin pagar", "Lista de cobranza ordenada por el mayor saldo", "Anticipo y saldo registrados en filas separadas", "Marca cuando es un cliente nuevo"],
    pantalla: <MockCobranza />,
  },
  {
    tag: "UTILIDAD Y CAJA",
    titulo: "Sabe cuánto te quedó de verdad, mes a mes",
    texto: "Mira lo que entró, lo que salió y la utilidad de cada mes, con el gráfico de los últimos 12 meses. Se actualiza con cada pedido, pago y gasto que registras.",
    items: ["Facturación, gastos, utilidad y margen de cada mes", "Gráfico de los últimos 12 meses", "Panel con la caja actual y el total por cobrar", "Comparación con el mes anterior"],
    pantalla: <MockUtilidad />,
  },
  {
    tag: "PRESUPUESTOS",
    titulo: "Presupuesto listo para imprimir, con tus precios",
    texto: "Registra tus productos y precios una sola vez. Después eliges el ítem y la planilla calcula el valor por unidad, millar o m².",
    items: ["Sirve para productos que cobras por m², millar, metro, hora o unidad", "Plazo, forma de pago y validez en el documento", "Se imprime en carta o A4 con el nombre y contacto de tu negocio", "El presupuesto aprobado se vuelve pedido dentro de la misma planilla"],
    pantalla: <MockPresupuesto />,
  },
];

const recibes = [
  { t: "Panel de utilidad y caja", d: "Mira facturación, gastos, margen y saldo sin hacer cuentas." },
  { t: "Presupuesto por m², millar y unidad", d: "Menos errores de cálculo y precios siempre con el mismo criterio." },
  { t: "Cobranza de saldos pendientes", d: "Sabe quién debe y cuánto, sin depender de la memoria." },
  { t: "Pedidos con estado de pago", d: "Pagado, parcial o sin pagar, actualizado con cada cobro." },
  { t: "Gastos por categoría, con alerta", d: "Descubre qué está pesando demasiado en los gastos del mes." },
  { t: "Órdenes de trabajo con alerta de plazo", d: "Mira qué está retrasado y qué vence hoy o mañana, con aviso por WhatsApp al cliente." },
  { t: "Tus productos, materiales y gastos fijos", d: "Todo registrado a tu manera, con tus precios y en tu moneda." },
  { t: "Versión limpia y versión con ejemplos", d: "Aprende con los ejemplos y empieza la tuya desde cero." },
];

const comparacion = [
  { antes: "Precio dicho de memoria y olvidado", despues: "Presupuesto calculado con los precios que registraste" },
  { antes: "Saldo de clientes que nadie recuerda", despues: "Lista de cobranza con quién todavía debe" },
  { antes: "Utilidad descubierta a ojo, a fin de mes", despues: "Utilidad y margen del mes en un panel" },
  { antes: "Pedidos y plazos perdidos en chats", despues: "Pedidos y órdenes de trabajo con alerta de plazo" },
  { antes: "La caja en la cabeza", despues: "Entradas, salidas y saldo con estado de cuenta" },
];

const esParaTi = [
  "Tienes un taller gráfico o una empresa de comunicación visual, pequeña o mediana",
  "Hoy controlas todo en libreta, en WhatsApp o en hojas sueltas",
  "Quieres saber saldos y utilidad sin pagar mensualidad",
  "Sabes abrir una hoja de cálculo y llenar una tabla",
];
const noEsParaTi = [
  "Quieres un sistema automático con usuarios para empleados (esto es una planilla en Google Sheets)",
  "No quieres registrar pedidos, pagos y gastos (la planilla solo muestra lo que tú registras)",
  "Necesitas emitir facturas o comprobantes fiscales",
];

const pasos = [
  { n: "1", t: "Recibe el acceso", d: "El enlace llega a tu correo justo después de confirmar el pago. Revisa también la carpeta de spam." },
  { n: "2", t: "Haz una copia y explora", d: "La versión con ejemplos llenos te muestra cómo funciona cada hoja." },
  { n: "3", t: "Cambia por tus datos", d: "Registra tus productos y precios y anota tu primer pedido." },
];

const faq = [
  { q: "¿Qué recibo exactamente?", a: "Por correo, el acceso a la planilla en Google Sheets: una versión limpia para que la llenes y otra con ejemplos ya llenos. Haces una copia en tu cuenta de Google y empiezas a editar." },
  { q: "¿Tiene mensualidad?", a: "No. Es un pago único." },
  { q: "¿Necesito saber usar Excel o Google Sheets?", a: "Si sabes escribir en una tabla, puedes usarla. Las celdas amarillas son las que llenas, las grises se calculan solas, y la hoja Empieza aquí explica el paso a paso." },
  { q: "¿Puedo poner mis propios productos y precios?", a: "Sí. Registras tus productos, tus precios y eliges cómo cobras cada uno: unidad, millar, m², metro, hora o servicio. Funciona en la moneda de tu país." },
  { q: "¿Sirve para mi país?", a: "Sí. La planilla no está atada a una moneda ni a un impuesto. Solo configuras el código de país para los avisos por WhatsApp (México 52, Colombia 57, Argentina 54, Chile 56, Perú 51, entre otros)." },
  { q: "¿Puedo editar la planilla?", a: "Sí, la copia es tuya. Solo no borres las columnas grises, porque tienen las fórmulas." },
  { q: "¿Funciona en el celular?", a: "Funciona con la app de Google Sheets o con el navegador. Para registrar muchas cosas de una vez, la computadora es más cómoda." },
  { q: "¿Sirve para imprenta offset y comunicación visual?", a: "Sirve para las dos, y también para quien trabaja solo. Registras lo que vendes y cómo lo cobras." },
  { q: "¿Y si no me llega el correo?", a: TEM_SUPORTE ? "Revisa la carpeta de spam y la pestaña Promociones. Si no lo encuentras, escríbenos por WhatsApp con el correo que usaste en la compra." : "Revisa la carpeta de spam y la pestaña Promociones del correo que usaste en la compra." },
  { q: "¿Qué pasa si no me sirve?", a: "Tienes 7 días de garantía: si no es lo que esperabas, pides el reembolso dentro de ese plazo." },
];

function Soporte({ className = "" }: { className?: string }) {
  const items: React.ReactNode[] = [];
  if (SOPORTE_WHATSAPP)
    items.push(
      <a key="w" href={`https://wa.me/${SOPORTE_WHATSAPP}`} className="text-[#0A86BD] underline">
        WhatsApp
      </a>,
    );
  if (INSTAGRAM_URL)
    items.push(
      <a key="i" href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="text-[#0A86BD] underline">
        Instagram
      </a>,
    );
  if (!items.length) return null;
  return (
    <p className={className}>
      Escríbenos:{" "}
      {items.map((n, i) => (
        <span key={i}>
          {i > 0 && " · "}
          {n}
        </span>
      ))}
    </p>
  );
}

export default function Latam() {
  return (
    <main lang="es" className="min-h-screen overflow-x-clip bg-[#F7F9FC] pb-20 text-slate-700 md:pb-0">
      <LatamTracking />

      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <CmykBar />
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <span className="font-bold text-slate-900">
            <CmykDots />
            Orca<span className="text-[#00AEEF]">Grafica</span> <span className="text-sm font-normal text-slate-500">· Planilla</span>
          </span>
          <Cta className="!px-4 !py-2 text-sm">Comprar por {PRECIO}</Cta>
        </div>
      </header>

      <section className="border-b border-slate-200 bg-white px-4 pb-12 pt-14 text-center">
        <div className="mx-auto max-w-3xl">
          <span className="rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">
            Planilla para talleres gráficos y comunicación visual
          </span>
          <h1 className="mt-5 text-3xl font-extrabold leading-tight text-slate-900 md:text-5xl">
            Deja de perder dinero por <span className="text-[#0A86BD]">presupuestos mal hechos</span> y clientes que no pagan el saldo
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-slate-600">
            Presupuestos, pedidos, cobranza, caja y utilidad de tu taller en una planilla lista para usar. Sin mensualidad y sin instalar nada.
          </p>
          <p className="mx-auto mt-3 max-w-xl text-sm font-medium text-slate-800">
            Creada por el dueño de un taller de comunicación visual, a partir de lo que vive en el mostrador.
          </p>
          <div className="mt-7 flex flex-col items-center gap-2">
            <Cta className="w-full max-w-md text-center text-base">Quiero organizar mi taller por {PRECIO}</Cta>
            <span className="text-xs text-slate-600">Pago único · sin mensualidad · pago seguro en línea</span>
            <span className="text-xs text-slate-500">Acceso por correo · Se abre en Google Sheets · 7 días de garantía</span>
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-4xl">
          <CropMarks>
            <MockCobranza />
          </CropMarks>
          <p className="mt-2 text-[11px] text-slate-500">La interfaz de arriba es ilustrativa, con valores de ejemplo. Recibes la planilla editable con todas las hojas y fórmulas.</p>
        </div>
      </section>
      <CmykBar className="h-2" />

      <section className="mx-auto max-w-5xl px-4 py-14">
        <h2 className="mx-auto max-w-3xl text-center text-2xl font-bold text-slate-900 md:text-3xl">
          Si controlas tu taller en WhatsApp, en la libreta o en hojas sueltas, probablemente se te está escapando dinero
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {problemas.map((p, i) => (
            <div key={p.t} className={`rounded-xl border border-slate-200 border-t-4 ${CMYK[i % 4].top} bg-white p-5 shadow-sm`}>
              <h3 className="font-semibold text-slate-900">{p.t}</h3>
              <p className="mt-2 text-sm text-slate-600">{p.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-16 px-4 py-6">
        <h2 className="text-center text-2xl font-bold text-slate-900 md:text-3xl">Una vista simple de lo que está pasando en tu taller</h2>
        {bloques.map((b, i) => (
          <div key={b.tag} className={`grid grid-cols-[minmax(0,1fr)] items-center gap-8 md:grid-cols-2 ${i % 2 ? "md:[&>div:first-child]:order-2" : ""}`}>
            <div className="min-w-0">
              <span className={`inline-block rounded px-2 py-0.5 text-xs font-bold tracking-wider ${CMYK[i % 3].bg} ${CMYK[i % 3].txt}`}>{b.tag}</span>
              <h3 className="mt-2 text-2xl font-bold text-slate-900">{b.titulo}</h3>
              <p className="mt-3 text-slate-600">{b.texto}</p>
              <ul className="mt-5 space-y-2">
                {b.items.map((it) => (
                  <li key={it} className="flex gap-2 text-sm">
                    <span className="mt-0.5 text-[#0A86BD]">✔</span>
                    {it}
                  </li>
                ))}
              </ul>
            </div>
            <div className="min-w-0">{b.pantalla}</div>
          </div>
        ))}
        <div className="text-center">
          <Cta className="w-full max-w-md text-center text-base">Quiero la planilla por {PRECIO}</Cta>
        </div>
      </section>

      {LOGO_URL && (
        <section className="mx-auto mt-16 max-w-4xl px-4">
          <div className="grid items-center gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-[200px_1fr]">
            <img src={LOGO_URL} alt={`Logo de ${NOMBRE_NEGOCIO}`} width={200} height={200} loading="lazy" className="mx-auto h-40 w-40 rounded-xl border border-slate-200 object-cover md:h-48 md:w-48" />
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Hecha por quien está en el mostrador todos los días</h2>
              <p className="mt-3 text-slate-600">
                Esta planilla nace de la rutina de {NOMBRE_NEGOCIO}, un taller de comunicación visual: presupuestos, cobranza de saldos y la cuenta del mes, día a día. Controlarlo en libreta y WhatsApp se volvió un lío, así que se convirtió en planilla.
              </p>
              <Soporte className="mt-3 text-sm text-slate-600" />
            </div>
          </div>
        </section>
      )}

      <section className="mt-16 border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-16">
          <h2 className="text-center text-2xl font-bold text-slate-900 md:text-3xl">Lo que recibes</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {recibes.map((r, i) => (
              <div key={r.t} className={`rounded-lg border border-slate-200 border-l-4 ${CMYK[i % 4].left} bg-slate-50 p-4`}>
                <div className="flex gap-2 font-semibold text-slate-900">
                  <span className="text-[#0A86BD]">✔</span>
                  {r.t}
                </div>
                <p className="mt-1 pl-6 text-sm text-slate-600">{r.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-16">
        <h2 className="text-center text-2xl font-bold text-slate-900 md:text-3xl">Libreta y WhatsApp contra la planilla</h2>
        <div className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="grid grid-cols-2 text-sm font-semibold">
            <div className="bg-red-50 px-4 py-3 text-red-700">Hoy</div>
            <div className="bg-green-50 px-4 py-3 text-green-700">Con la planilla</div>
          </div>
          {comparacion.map((c) => (
            <div key={c.antes} className="grid grid-cols-2 gap-px border-t border-slate-200 text-sm">
              <div className="px-4 py-3 text-slate-600">✖ {c.antes}</div>
              <div className="px-4 py-3 font-medium text-slate-800">✔ {c.despues}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 pb-16">
        <h2 className="text-center text-2xl font-bold text-slate-900 md:text-3xl">Para quién es (y para quién no)</h2>
        <p className="mt-2 text-center text-sm text-slate-500">Hecha por quien vive el día a día de un taller de comunicación visual.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-green-200 bg-white p-5 shadow-sm">
            <h3 className="font-semibold text-green-700">Es para ti si</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              {esParaTi.map((t) => (
                <li key={t} className="flex gap-2">
                  <span className="text-green-600">✔</span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="font-semibold text-slate-700">No es para ti si</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              {noEsParaTi.map((t) => (
                <li key={t} className="flex gap-2">
                  <span className="text-slate-400">✖</span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-16">
        <h2 className="text-center text-2xl font-bold text-slate-900 md:text-3xl">Empieza con ejemplos listos y adáptala a tu taller</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {pasos.map((p, i) => (
            <div key={p.n} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className={`flex h-8 w-8 items-center justify-center rounded-lg font-bold ${CMYK[i % 3].bg} ${CMYK[i % 3].txt}`}>{p.n}</div>
              <h3 className="mt-3 font-semibold text-slate-900">{p.t}</h3>
              <p className="mt-1 text-sm text-slate-600">{p.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="precio" className="mx-auto max-w-4xl px-4 pb-16 text-center">
        <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">Elige tu versión · pago único</h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">Las dos incluyen la planilla completa. La diferencia es el Asesor de Dinero, que reparte automáticamente cada cobro en sobres.</p>
        <div className="mt-8 grid gap-6 text-left md:grid-cols-2">
          <div className="overflow-hidden rounded-2xl border border-slate-300 bg-white p-6 shadow-sm">
            <div className="text-xs font-semibold tracking-wider text-slate-500">SOLO LA PLANILLA</div>
            <div className="mt-2 text-4xl font-extrabold text-slate-900">{PRECIO}</div>
            <div className="text-xs text-slate-500">pago único · sin mensualidad</div>
            <ul className="mt-5 space-y-2 text-sm text-slate-700">
              {[
                "Planilla completa para usar en Google Sheets",
                "Presupuestos, pedidos, cobranza, caja y utilidad",
                "Panel con facturación, gastos y margen",
                "Acceso por correo tras la confirmación del pago",
              ].map((i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-[#0A86BD]">✔</span>
                  {i}
                </li>
              ))}
            </ul>
            <Cta className="mt-6 w-full text-center text-base">Quiero solo la planilla · {PRECIO}</Cta>
          </div>

          <div className="relative overflow-hidden rounded-2xl border-2 border-[#1A1A1A] bg-white p-6 shadow-lg">
            <CmykBar className="-mx-6 -mt-6 mb-4 h-2.5" />
            <span className="absolute right-4 top-6 rounded-full bg-[#00AEEF] px-3 py-1 text-xs font-bold text-[#04121f]">MÁS COMPLETA</span>
            <div className="text-xs font-semibold tracking-wider text-[#0A86BD]">PLANILLA + ASESOR DE DINERO</div>
            <div className="mt-2 text-4xl font-extrabold text-slate-900">{COMBO_PRECIO}</div>
            <div className="text-xs text-slate-500">pago único · solo US$ {COMBO_PRECIO_NUM - PRECIO_NUM} más que la planilla sola</div>
            <ul className="mt-5 space-y-2 text-sm text-slate-700">
              {[
                "Todo lo de la planilla: presupuestos, pedidos, cobranza, caja y utilidad",
                "Asesor de Dinero ya integrado: usa los cobros que registras en Pagos, sin escribir nada dos veces",
                "Divide cada cobro en 4 sobres: material, publicidad, tu sueldo y la caja de la empresa",
                "Tú eliges el % de cada sobre (por ejemplo 30/20/30/20) y todo se recalcula solo",
                "Separa el dinero de tu casa del de tu taller: sabes cuánto puedes sacar sin descapitalizar el negocio",
                "Registro de retiros por sobre: cuánto entró, cuánto sacaste y cuánto queda, del mes y acumulado",
                "Semáforo de avisos: te alerta cuando un sobre queda corto o en negativo",
                "Mide cuánto vendes por cada $1 que inviertes en publicidad",
                "Opción de apartar un % para impuestos antes de repartir",
                "Informe mensual listo para imprimir o guardar en PDF",
              ].map((i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-[#0A86BD]">✔</span>
                  {i}
                </li>
              ))}
            </ul>
            <Cta plan="combo" className="mt-6 w-full text-center text-base">Quiero planilla + Asesor · {COMBO_PRECIO}</Cta>
          </div>
        </div>
        <div className="mx-auto mt-6 max-w-xl rounded-lg border border-green-200 bg-green-50 p-3 text-left text-xs text-slate-700">
          <strong className="text-green-700">7 días de garantía.</strong> ¿Compraste y viste que no sirve para tu taller? Puedes pedir el reembolso dentro de 7 días.
        </div>
        <div className="mt-4 space-y-1 text-xs text-slate-500">
          <p>Si el correo no llega, revisa el spam{TEM_SUPORTE ? " o escríbenos" : ""}.</p>
          <Soporte />
        </div>
      </section>

      <section className="mx-auto max-w-2xl px-4 pb-16">
        <h2 className="text-center text-2xl font-bold text-slate-900">Preguntas frecuentes</h2>
        <div className="mt-6 space-y-3">
          {faq.map((f) => (
            <details key={f.q} className="group rounded-lg border border-slate-200 bg-white px-4 py-3 shadow-sm">
              <summary className="cursor-pointer list-none font-medium text-slate-900">{f.q}</summary>
              <p className="mt-2 text-sm text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-16 text-center">
        <div className="rounded-2xl border border-sky-100 bg-sky-50 p-8">
          <h2 className="text-2xl font-bold text-slate-900">Deja de depender de la libreta, de chats perdidos y de cuentas hechas de memoria.</h2>
          <p className="mt-2 text-slate-600">Organiza tu taller hoy.</p>
          <Cta className="mt-5 w-full max-w-md text-center text-base">Comprar la planilla por {PRECIO}</Cta>
        </div>
      </section>

      {LISTA_ESPERA_URL && (
        <section className="mx-auto max-w-3xl px-4 pb-16 text-center">
          <p className="text-sm text-slate-500">
            ¿Te interesa un sistema online en español, con presupuestos en PDF y usuarios para empleados?{" "}
            <a href={LISTA_ESPERA_URL} className="font-medium text-[#0A86BD] underline">
              Únete a la lista de espera
            </a>
            .
          </p>
        </section>
      )}

      <CmykBar className="h-2" />
      <footer className="bg-white px-4 py-8 text-center text-xs text-slate-500">
        <Soporte className="mb-2" />
        © {new Date().getFullYear()} OrcaGrafica. Imágenes ilustrativas, con valores de ejemplo.
      </footer>

      <StickyCta precio={PRECIO} />
    </main>
  );
}

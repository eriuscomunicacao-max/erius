// ====== AJUSTA AQUÍ (todo lo de la página /latam se controla desde este archivo) ======
export const PRECIO_NUM = 10; // US$ — planilla principal
export const MONEDA = "US$";
export const PRECIO = `${MONEDA} ${PRECIO_NUM}`;

// Link del checkout de Cakto del producto en español (se crea en la Cakto y se pega aquí).
export const CHECKOUT_URL = "https://pay.cakto.com.br/garrmvj";

// Checkout del COMBO (planilla + Asesor de Dinero integrado) — US$ 12.
export const COMBO_CHECKOUT_URL = "https://pay.cakto.com.br/qwcxetu";
export const COMBO_PRECIO_NUM = 12;
export const COMBO_PRECIO = `${MONEDA} ${COMBO_PRECIO_NUM}`;

// Link del checkout del producto "Mi Asesor de Dinero" (upsell en la página de gracias).
export const ASESOR_CHECKOUT_URL = "https://pay.cakto.com.br/3753yab";
export const ASESOR_PRECIO = "US$ 7";

// Lista de espera del sistema online en español (formulario o link). Vacío = no se muestra la sección.
export const LISTA_ESPERA_URL = "";

export const SOPORTE_WHATSAPP = "5519990013719"; // solo números, con código de país
export const INSTAGRAM_URL = ""; // vacío = no se muestra el enlace
export const NOMBRE_NEGOCIO = "Erius Comunicación Visual";
export const LOGO_URL = "/erius-logo.jpg";

export const PIXEL_ID = "2187028328728022"; // Pixel LATAM (isolado do BR 1365761865397737)

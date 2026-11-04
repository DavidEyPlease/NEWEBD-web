/**
 * Datos de contacto de NEWEBD. Todos los botones de WhatsApp y los enlaces
 * de correo de la web salen de aquí: cambiar el número en un solo lugar.
 */

/*
 * TODO(David): número real de WhatsApp de NEWEBD.
 * Mientras sea null, los botones de WhatsApp no se muestran (antes llevaban a
 * un número falso, 5210000000000). Formato wa.me: 52 + 1 + 10 dígitos, sin
 * espacios ni signos, p. ej. "5216671234567".
 */
export const WHATSAPP_NUMERO: string | null = null;

export const WHATSAPP_URL = WHATSAPP_NUMERO ? `https://wa.me/${WHATSAPP_NUMERO}` : null;

export const CORREO_CONTACTO = "hola@newebd.com";

/**
 * Aviso de privacidad integral de NEWEBD (borrador del 2026-12-01).
 *
 * POR VALIDAR CON DAVID antes de publicarlo: lo que va entre corchetes falta
 * (razón social, domicilio, proveedor del servidor, plazo de los datos de
 * contacto) y conviene que lo revise alguien que sepa de la Ley Federal de
 * Protección de Datos Personales en Posesión de los Particulares (nueva ley,
 * DOF 20-mar-2025). Mientras `AVISO_BORRADOR` sea true, la página lo dice
 * arriba y no se indexa. Al pasarlo a false, quitar los corchetes.
 *
 * Si cambia el contenido, cambiar también `VERSION` aquí y `VERSION_AVISO` en
 * el panel (lib/descubrimiento/alta.ts): es la versión que acepta quien se registra.
 */

export const AVISO_BORRADOR = true;
export const VERSION = "2026-12-01";

export type Seccion = { titulo: string; parrafos: string[]; lista?: string[] };
export type Aviso = { fecha: string; intro: string; secciones: Seccion[] };

const ES: Aviso = {
  fecha: "1 de diciembre de 2026",
  intro:
    "NEWEBD® [razón social por confirmar], con domicilio en [domicilio por confirmar], es responsable del tratamiento de los datos personales que nos das en newebd.com, en tu liga privada para subir archivos y por correo. Para cualquier tema de privacidad escríbenos a hola@newebd.com.",
  secciones: [
    {
      titulo: "Qué datos recabamos",
      parrafos: ["No te pedimos datos personales sensibles."],
      lista: [
        "Al registrarte para tu prototipo: tu nombre, el nombre de tu empresa, tu correo y, si nos lo das, tu WhatsApp.",
        "Al usar tu liga privada: los archivos que subes (Excel o CSV) y, si lo subes, el logo de tu empresa.",
        "Para cuidar el formulario: la fecha en que aceptaste este aviso y una huella cifrada de tu dirección IP. La IP como tal no la guardamos.",
        "Si nos escribes por correo, WhatsApp o el chat de newebd.com: lo que nos cuentes ahí.",
      ],
    },
    {
      titulo: "Para qué los usamos",
      parrafos: [
        "Solo para lo siguiente, que es lo que nos pediste y sin lo cual no podemos darte el servicio:",
        "No usamos tus datos para publicidad ni los vendemos. Si algún día quisiéramos usarlos para algo distinto, te pediremos permiso antes.",
      ],
      lista: [
        "Mandarte tu liga privada y confirmar que tu correo es tuyo.",
        "Leer tus archivos para armar el mapa de tu operación y tu sistema de muestra (tu prototipo).",
        "Avisarte cuando tu prototipo esté listo y darle seguimiento a tu solicitud, incluida una cotización si la pides.",
        "Evitar abusos del formulario.",
      ],
    },
    {
      titulo: "Datos de otras personas dentro de tus archivos",
      parrafos: [
        "Si tus archivos traen datos de otras personas (por ejemplo, de tus clientes o de tu equipo), tú eres responsable de ellos frente a esas personas y nos los compartes solo para armar tu prototipo. Los tratamos por tu cuenta, únicamente para eso, y se borran junto con tus archivos.",
        "Te pedimos subir solo lo necesario y quitar antes cualquier dato sensible (por ejemplo, de salud) o bancario que no haga falta.",
      ],
    },
    {
      titulo: "Con quién los compartimos",
      parrafos: [
        "No vendemos ni transferimos tus datos a terceros. Solo los manejan, por encargo nuestro y bajo nuestras instrucciones, los proveedores que necesitamos para darte el servicio:",
        "Estos proveedores no pueden usar tus datos para nada más. Por ser encargados nuestros, no hace falta tu consentimiento para que los manejen.",
      ],
      lista: [
        "El proveedor de los servidores donde viven el sistema y tus archivos [proveedor y país por confirmar].",
        "Solo si encendemos para ti el asistente con IA de tu sistema de muestra y lo usas: tu pregunta y los datos necesarios para contestarla pasan por Anthropic, el proveedor de la IA, que no entrena con ellos y los borra en 30 días. Tus archivos completos no salen de nuestro servidor.",
      ],
    },
    {
      titulo: "Cuánto tiempo los guardamos",
      parrafos: [],
      lista: [
        "Tus archivos, tu logo y el mapa que sale de ellos se borran solos a los 30 días de que subiste el primero, o antes si los borras tú desde tu liga o nos lo pides.",
        "Si no subes archivos, tu liga deja de servir a los 14 días.",
        "Tus datos de contacto los guardamos mientras le damos seguimiento a tu solicitud y hasta [12 meses, por confirmar] después de nuestro último contacto, salvo que nos pidas antes que los borremos.",
      ],
    },
    {
      titulo: "Tus derechos",
      parrafos: [
        "Puedes acceder a tus datos, corregirlos, pedirnos que los borremos u oponerte a que los usemos (derechos ARCO). También puedes retirar tu consentimiento o pedirnos que limitemos su uso.",
        "Escríbenos a hola@newebd.com desde el correo con el que te registraste. Dinos tu nombre, qué pides y, si es una corrección, cuál es el dato correcto. Te contestamos en un máximo de 20 días hábiles y, si procede, lo hacemos dentro de los 15 días hábiles siguientes [plazos por confirmar con la ley vigente].",
        "Si crees que no respetamos tu derecho a la protección de tus datos, puedes acudir a la autoridad en la materia [hoy, la Secretaría Anticorrupción y Buen Gobierno; por confirmar].",
      ],
    },
    {
      titulo: "Cookies y medición",
      parrafos: [
        "newebd.com no usa cookies de rastreo ni herramientas de terceros. Contamos las visitas con una medición propia, sin cookies y sin un identificador que dure más que la pestaña abierta. Tu liga privada tampoco usa cookies.",
      ],
    },
    {
      titulo: "Cómo los cuidamos",
      parrafos: [
        "Tu liga es una llave larga hecha al azar, la conexión va cifrada y tus archivos solo los ve el equipo de NEWEBD. No compartas tu liga: no pide contraseña.",
      ],
    },
    {
      titulo: "Cambios a este aviso",
      parrafos: [
        "Si cambia, publicamos la versión nueva en esta misma página con su fecha. Si cambian las finalidades, te pedimos tu consentimiento otra vez.",
        "Al marcar la casilla del registro aceptas este aviso.",
      ],
    },
  ],
};

const EN: Aviso = {
  fecha: "December 1, 2026",
  intro:
    "This is a courtesy translation; the Spanish version prevails. NEWEBD® [legal name to be confirmed], located at [address to be confirmed], is responsible for the personal data you give us at newebd.com, at your private upload link and by email. For any privacy matter, email hola@newebd.com.",
  secciones: [
    {
      titulo: "What data we collect",
      parrafos: ["We don't ask for sensitive personal data."],
      lista: [
        "When you sign up for your prototype: your name, your company name, your email and, if you give it to us, your WhatsApp number.",
        "When you use your private link: the files you upload (Excel or CSV) and, if you upload it, your company logo.",
        "To protect the form: the date you accepted this notice and an encrypted fingerprint of your IP address. We don't store the IP itself.",
        "If you write to us by email, WhatsApp or the newebd.com chat: what you tell us there.",
      ],
    },
    {
      titulo: "What we use it for",
      parrafos: [
        "Only for the following, which is what you asked for and without which we can't provide the service:",
        "We don't use your data for advertising and we don't sell it. If we ever wanted to use it for something else, we'll ask you first.",
      ],
      lista: [
        "Send you your private link and confirm your email is yours.",
        "Read your files to build the map of your operation and your sample system (your prototype).",
        "Let you know when your prototype is ready and follow up on your request, including a quote if you ask for one.",
        "Prevent abuse of the form.",
      ],
    },
    {
      titulo: "Other people's data in your files",
      parrafos: [
        "If your files contain other people's data (for example, your customers or your team), you're responsible for it towards them and you share it with us only to build your prototype. We process it on your behalf, only for that, and it's deleted along with your files.",
        "Please upload only what's needed and remove any sensitive data (health, for example) or banking data that isn't necessary.",
      ],
    },
    {
      titulo: "Who we share it with",
      parrafos: [
        "We don't sell or transfer your data to third parties. It's only handled, on our behalf and under our instructions, by the providers we need to deliver the service:",
        "These providers can't use your data for anything else. As our processors, they don't need your consent to handle it.",
      ],
      lista: [
        "The provider of the servers where the system and your files live [provider and country to be confirmed].",
        "Only if we turn on the AI assistant of your sample system for you and you use it: your question and the data needed to answer it go through Anthropic, the AI provider, which doesn't train on it and deletes it within 30 days. Your full files never leave our server.",
      ],
    },
    {
      titulo: "How long we keep it",
      parrafos: [],
      lista: [
        "Your files, your logo and the map built from them are deleted automatically 30 days after you uploaded the first one, or sooner if you delete them from your link or ask us to.",
        "If you don't upload any files, your link stops working after 14 days.",
        "We keep your contact details while we follow up on your request and up to [12 months, to be confirmed] after our last contact, unless you ask us to delete them sooner.",
      ],
    },
    {
      titulo: "Your rights",
      parrafos: [
        "You can access, correct or delete your data, or object to its use (ARCO rights). You can also withdraw your consent or ask us to limit its use.",
        "Email hola@newebd.com from the address you signed up with. Tell us your name, what you're asking for and, for a correction, the right information. We'll answer within 20 business days at most and, if applicable, act on it within the following 15 business days [terms to be confirmed under current law].",
        "If you believe we haven't respected your right to data protection, you can go to the competent authority [currently, Mexico's Ministry of Anti-Corruption and Good Governance; to be confirmed].",
      ],
    },
    {
      titulo: "Cookies and measurement",
      parrafos: [
        "newebd.com doesn't use tracking cookies or third-party tools. We count visits with our own measurement, without cookies and without any identifier that lasts longer than the open tab. Your private link doesn't use cookies either.",
      ],
    },
    {
      titulo: "How we protect it",
      parrafos: [
        "Your link is a long random key, the connection is encrypted and only the NEWEBD team sees your files. Don't share your link: it has no password.",
      ],
    },
    {
      titulo: "Changes to this notice",
      parrafos: [
        "If it changes, we'll publish the new version on this same page with its date. If the purposes change, we'll ask for your consent again.",
        "By checking the box when you sign up, you accept this notice.",
      ],
    },
  ],
};

export const getAviso = (locale: string): Aviso => (locale === "en" ? EN : ES);

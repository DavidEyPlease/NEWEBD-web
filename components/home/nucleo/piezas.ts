/*
 * Piezas reales del día a día, dibujadas en canvas: la hoja de Excel
 * desordenada, dos mensajes de WhatsApp, la factura «A-1043» y el correo
 * «RE: RE: RE:». Cada canvas es la textura de un plano 3D y la fuente de las
 * partículas cuando el núcleo las absorbe. Datos de ejemplo.
 */

const SANS = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const MANO = '"Bradley Hand", "Segoe Print", "Comic Sans MS", cursive';
/** Margen para la sombra alrededor de la tarjeta (px del canvas lógico). */
const SOMBRA = 34;

type Textos = {
  archivo: string;
  formula: string;
  soloLectura: string;
  columnas: string[];
  filas: string[][];
  pestanas: string[];
  wa1: { nombre: string; mensaje: string };
  wa2: { nombre: string; mensaje: string };
  factura: {
    titulo: string;
    folio: string;
    fecha: string;
    cliente: string;
    clienteNombre: string;
    datos: string;
    columnas: string[];
    conceptos: string[][];
    subtotal: string;
    iva: string;
    total: string;
    pagada: string;
    sello: string;
    leyenda: string;
  };
  correo: {
    bandeja: string;
    sinLeer: string;
    deTotal: string;
    asunto: string;
    importante: string;
    de: string;
    para: string;
    cuando: string;
    cuerpo: string[];
    cita: string[];
    adjuntos: string[][];
  };
};

const TEXTOS: Record<"es" | "en", Textos> = {
  es: {
    archivo: "pedidos_FINAL_v3 (2).xlsx",
    formula: "=BUSCARV(B5;Clientes!A:F;3;FALSO)*D5",
    soloLectura: "Solo lectura · Lo abrió otra persona",
    columnas: ["Cliente", "Pedido", "Producto", "Cant.", "Total", "Estatus", "Notas"],
    filas: [
      ["Ferretería López", "P-2291", 'Tubo PVC 1"', "120", "$14,400", "Pendiente", "ver whats"],
      ["Abarrotes Sol", "P-2292", "Caja 24 pzs", "35", "$8,750", "¿Enviado?", ""],
      ["Ferretería López", "P-2291", 'Tubo PVC 1"', "120", "$14,400", "Pendiente", "ver whats"],
      ["Grupo Delta", "P-2294", "Codo 90°", "80", "#¡REF!", "Urgente!!", "llamar"],
      ["Abarrotes Sol", "P-2295", "???", "12", "3000", "", "precio viejo?"],
      ["Comercial Ríos", "P-2296", 'Válvula 2"', "40", "#¡REF!", "Pendiente", ""],
      ["", "P-2297", 'Tubo PVC 1"', "", "#¡VALOR!", "", "NO BORRAR"],
      ["Grupo Delta", "P-2294", "Codo 90°", "80", "$7,600", "Pagado", "pago 2 veces??"],
      ["Ferreteria lopez", "P-2298", 'Tubo PVC 1/2"', "200", "$11,000", "Pendiente", ""],
    ],
    pestanas: ["Pedidos", "Pedidos (2)", "NO BORRAR", "Hoja7", "+"],
    wa1: { nombre: "Carlos · Ventas", mensaje: "¿Ya se le mandó la cotización al cliente?" },
    wa2: { nombre: "Mariana · Almacén", mensaje: "¿Cuánto nos queda en inventario?" },
    factura: {
      titulo: "FACTURA",
      folio: "Folio A-1043",
      fecha: "Fecha: 28/11/2026",
      cliente: "Cliente",
      clienteNombre: "Grupo Delta",
      datos: "RFC XAXX010101000 · Uso CFDI G03 · PPD",
      columnas: ["Cant.", "Descripción", "P. unitario", "Importe"],
      conceptos: [
        ["40", 'Válvula de bola 2"', "$520.00", "$20,800.00"],
        ["95", 'Codo 90° PVC 1"', "$80.00", "$7,600.00"],
        ["80", 'Tubo PVC 1" (6 m)', "$107.50", "$8,600.00"],
      ],
      subtotal: "Subtotal",
      iva: "IVA 16 %",
      total: "Total",
      pagada: "¿pagada?",
      sello: "Sello digital del CFDI",
      leyenda: "Este documento es una representación impresa de un CFDI",
    },
    correo: {
      bandeja: "Recibidos",
      sinLeer: "1,284 sin leer",
      deTotal: "3 de 41",
      asunto: "RE: RE: RE: precios actualizados",
      importante: "Importante",
      de: "Jorge · Compras",
      para: "para mí, Ventas, Almacén y 2 más",
      cuando: "ayer, 23:12",
      cuerpo: [
        "Les reenvío la lista. Ojo: la buena es la del martes, no la de ayer.",
        "¿Alguien sabe cuál le mandamos al cliente?",
      ],
      cita: [
        "El lun, 30 nov, Ventas escribió:",
        "> ¿Cuál es la vigente? Tengo tres versiones y ninguna cuadra",
        "> con lo que dice el Excel de pedidos...",
      ],
      adjuntos: [
        ["precios_FINAL.xlsx", "48 KB"],
        ["precios_FINAL_ok(1).xlsx", "51 KB"],
      ],
    },
  },
  en: {
    archivo: "orders_FINAL_v3 (2).xlsx",
    formula: "=VLOOKUP(B5,Customers!A:F,3,FALSE)*D5",
    soloLectura: "Read-only · Someone else has it open",
    columnas: ["Customer", "Order", "Product", "Qty", "Total", "Status", "Notes"],
    filas: [
      ["López Hardware", "P-2291", '1" PVC pipe', "120", "$14,400", "Pending", "see whatsapp"],
      ["Sol Grocers", "P-2292", "Box of 24", "35", "$8,750", "Sent?", ""],
      ["López Hardware", "P-2291", '1" PVC pipe', "120", "$14,400", "Pending", "see whatsapp"],
      ["Delta Group", "P-2294", "90° elbow", "80", "#REF!", "Urgent!!", "call"],
      ["Sol Grocers", "P-2295", "???", "12", "3000", "", "old price?"],
      ["Ríos Trading", "P-2296", '2" valve', "40", "#REF!", "Pending", ""],
      ["", "P-2297", '1" PVC pipe', "", "#VALUE!", "", "DO NOT DELETE"],
      ["Delta Group", "P-2294", "90° elbow", "80", "$7,600", "Paid", "paid twice??"],
      ["lopez hardware", "P-2298", '1/2" PVC pipe', "200", "$11,000", "Pending", ""],
    ],
    pestanas: ["Orders", "Orders (2)", "DO NOT DELETE", "Sheet7", "+"],
    wa1: { nombre: "Carlos · Sales", mensaje: "Did the quote go out to the customer?" },
    wa2: { nombre: "Mariana · Warehouse", mensaje: "How much stock do we have left?" },
    factura: {
      titulo: "INVOICE",
      folio: "No. A-1043",
      fecha: "Date: 11/28/2026",
      cliente: "Bill to",
      clienteNombre: "Delta Group",
      datos: "Tax ID XAXX010101000 · Net 30",
      columnas: ["Qty", "Description", "Unit price", "Amount"],
      conceptos: [
        ["40", '2" ball valve', "$520.00", "$20,800.00"],
        ["95", '1" PVC 90° elbow', "$80.00", "$7,600.00"],
        ["80", '1" PVC pipe (6 m)', "$107.50", "$8,600.00"],
      ],
      subtotal: "Subtotal",
      iva: "Tax 16 %",
      total: "Total",
      pagada: "paid?",
      sello: "Digital stamp",
      leyenda: "Printed copy of an electronic invoice",
    },
    correo: {
      bandeja: "Inbox",
      sinLeer: "1,284 unread",
      deTotal: "3 of 41",
      asunto: "RE: RE: RE: updated prices",
      importante: "Important",
      de: "Jorge · Purchasing",
      para: "to me, Sales, Warehouse and 2 more",
      cuando: "yesterday, 11:12 PM",
      cuerpo: [
        "Forwarding the list. Careful: the right one is Tuesday's, not yesterday's.",
        "Does anyone know which one we sent the customer?",
      ],
      cita: [
        "On Mon, Nov 30, Sales wrote:",
        "> Which one is current? I have three versions and none match",
        "> what the orders spreadsheet says...",
      ],
      adjuntos: [
        ["prices_FINAL.xlsx", "48 KB"],
        ["prices_FINAL_ok(1).xlsx", "51 KB"],
      ],
    },
  },
};

type Ctx = CanvasRenderingContext2D;

function lienzo(w: number, h: number, escala: number) {
  const c = document.createElement("canvas");
  c.width = Math.round((w + SOMBRA * 2) * escala);
  c.height = Math.round((h + SOMBRA * 2) * escala);
  const ctx = c.getContext("2d", { willReadFrequently: true }) as Ctx;
  ctx.scale(escala, escala);
  ctx.translate(SOMBRA, SOMBRA);
  ctx.textBaseline = "alphabetic";
  return { c, ctx };
}

function tarjeta(ctx: Ctx, w: number, h: number, r: number, fondo: string) {
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, .55)";
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = fondo;
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, r);
  ctx.fill();
  ctx.restore();
}

function recortar(ctx: Ctx, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, r);
  ctx.clip();
}

type OpcionesTexto = {
  size?: number;
  peso?: number;
  color?: string;
  fuente?: string;
  alinear?: CanvasTextAlign;
  estilo?: string;
};

function texto(ctx: Ctx, t: string, x: number, y: number, o: OpcionesTexto = {}) {
  const { size = 14, peso = 400, color = "#222", fuente = SANS, alinear = "left", estilo = "" } = o;
  ctx.font = `${estilo} ${peso} ${size}px ${fuente}`;
  ctx.fillStyle = color;
  ctx.textAlign = alinear;
  ctx.fillText(t, x, y);
}

function aleatorio(semilla: number) {
  let s = semilla >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}

function excel(escala: number, tx: Textos) {
  const W = 1040;
  const H = 640;
  const { c, ctx } = lienzo(W, H, escala);
  tarjeta(ctx, W, H, 14, "#F6F8FA");
  ctx.save();
  recortar(ctx, W, H, 14);

  ctx.fillStyle = "#1D6B41";
  ctx.fillRect(0, 0, W, 42);
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.roundRect(16, 11, 20, 20, 4);
  ctx.fill();
  texto(ctx, "X", 26, 26, { size: 13, peso: 800, color: "#1D6B41", alinear: "center" });
  texto(ctx, tx.archivo, 48, 27, { size: 15, peso: 600, color: "#FFFFFF" });
  texto(ctx, tx.soloLectura, W - 18, 27, { size: 12.5, color: "rgba(255,255,255,.78)", alinear: "right" });

  ctx.fillStyle = "#EEF1F4";
  ctx.fillRect(0, 42, W, 36);
  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = "#C9CED4";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(12, 49, 70, 22, 4);
  ctx.fill();
  ctx.stroke();
  texto(ctx, "E5", 22, 65, { size: 13, color: "#333" });
  texto(ctx, "fx", 96, 65, { size: 14, estilo: "italic", color: "#666" });
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.roundRect(118, 49, W - 132, 22, 4);
  ctx.fill();
  ctx.stroke();
  texto(ctx, tx.formula, 128, 65, { size: 13, fuente: MONO, color: "#333" });

  const y0 = 78;
  const filaH = 31;
  const rowHead = 40;
  const anchos = [212, 96, 176, 74, 118, 152];
  anchos.push(W - rowHead - anchos.reduce((a, b) => a + b, 0));
  const letras = ["A", "B", "C", "D", "E", "F", "G"];
  const filas = [tx.columnas, ...tx.filas, ...Array.from({ length: 4 }, () => ["", "", "", "", "", "", ""])];

  ctx.fillStyle = "#E6E9ED";
  ctx.fillRect(0, y0, W, 26);
  let x = rowHead;
  letras.forEach((letra, k) => {
    const e = letra === "E";
    texto(ctx, letra, x + anchos[k] / 2, y0 + 18, { size: 12.5, color: e ? "#1D6B41" : "#555", peso: e ? 700 : 500, alinear: "center" });
    x += anchos[k];
  });

  const yF = y0 + 26;
  filas.forEach((fila, r) => {
    const y = yF + r * filaH;
    if (r === 1 || r === 3) {
      ctx.fillStyle = "#FFF0C2";
      ctx.fillRect(rowHead, y, W - rowHead, filaH);
    }
    if (r === 0) {
      ctx.fillStyle = "#F0F3F6";
      ctx.fillRect(rowHead, y, W - rowHead, filaH);
    }
    ctx.fillStyle = r === 4 ? "#D6E9DD" : "#E6E9ED";
    ctx.fillRect(0, y, rowHead, filaH);
    texto(ctx, String(r + 1), rowHead / 2, y + 21, { size: 12.5, color: "#555", alinear: "center" });
    let cx = rowHead;
    fila.forEach((valor, k) => {
      const ancho = anchos[k];
      const error = valor.startsWith("#");
      const num = k === 3 || k === 4;
      const o: OpcionesTexto = {
        size: 14,
        peso: r === 0 ? 700 : 400,
        color: error ? "#C42B1C" : r === 0 ? "#1F2328" : k === 6 ? "#8A5A00" : "#2B2F33",
        alinear: num && !error ? "right" : "left",
      };
      if (valor) texto(ctx, valor, o.alinear === "right" ? cx + ancho - 9 : cx + 9, y + 21, o);
      if (error) {
        ctx.fillStyle = "#1D8A4B";
        ctx.beginPath();
        ctx.moveTo(cx + 1, y + 1);
        ctx.lineTo(cx + 9, y + 1);
        ctx.lineTo(cx + 1, y + 9);
        ctx.fill();
      }
      cx += ancho;
    });
  });

  ctx.strokeStyle = "#D5D9DE";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let r = 0; r <= filas.length; r++) {
    const y = yF + r * filaH + 0.5;
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
  }
  x = rowHead;
  ctx.moveTo(rowHead + 0.5, y0);
  ctx.lineTo(rowHead + 0.5, H);
  for (const a of anchos) {
    x += a;
    ctx.moveTo(x + 0.5, y0);
    ctx.lineTo(x + 0.5, H);
  }
  ctx.stroke();

  const selX = rowHead + anchos[0] + anchos[1] + anchos[2] + anchos[3];
  const selY = yF + 4 * filaH;
  ctx.strokeStyle = "#1D6B41";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(selX + 1, selY + 1, anchos[4] - 2, filaH - 2);
  ctx.fillStyle = "#1D6B41";
  ctx.fillRect(selX + anchos[4] - 5, selY + filaH - 5, 7, 7);

  const yT = H - 32;
  ctx.fillStyle = "#E9ECEF";
  ctx.fillRect(0, yT, W, 32);
  let px = 16;
  tx.pestanas.forEach((p, i) => {
    ctx.font = `${i === 1 ? 700 : 500} 13px ${SANS}`;
    const ancho = ctx.measureText(p).width + 26;
    if (i === 1) {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(px, yT, ancho, 32);
      ctx.fillStyle = "#1D6B41";
      ctx.fillRect(px + 6, yT + 28, ancho - 12, 3);
    }
    texto(ctx, p, px + 13, yT + 21, { size: 13, peso: i === 1 ? 700 : 500, color: i === 1 ? "#1D6B41" : "#555" });
    px += ancho + 4;
  });

  ctx.restore();
  return c;
}

function whatsapp(escala: number, nombre: string, colorNombre: string, mensaje: string, hora: string) {
  const medir = document.createElement("canvas").getContext("2d") as Ctx;
  medir.font = `400 23px ${SANS}`;
  const anchoMensaje = medir.measureText(mensaje).width;
  medir.font = `600 16px ${SANS}`;
  const anchoNombre = medir.measureText(nombre).width;
  const W = Math.ceil(Math.max(anchoMensaje + 96, anchoNombre + 40) + 46);
  const H = 112;
  const { c, ctx } = lienzo(W, H, escala);
  const bx = 46;
  const bw = W - bx;

  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.5)";
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = "#202C33";
  ctx.beginPath();
  ctx.moveTo(bx - 10, 0);
  ctx.lineTo(bx + bw - 14, 0);
  ctx.quadraticCurveTo(bx + bw, 0, bx + bw, 14);
  ctx.lineTo(bx + bw, H - 14);
  ctx.quadraticCurveTo(bx + bw, H, bx + bw - 14, H);
  ctx.lineTo(bx + 14, H);
  ctx.quadraticCurveTo(bx, H, bx, H - 14);
  ctx.lineTo(bx, 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = "#25D366";
  ctx.beginPath();
  ctx.arc(16, 18, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(16, 18, 9, Math.PI * 0.75, Math.PI * 2.62);
  ctx.lineTo(8.2, 27.2);
  ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.ellipse(16, 18, 3.6, 2.2, -Math.PI / 4, 0, Math.PI * 2);
  ctx.fill();

  texto(ctx, nombre, bx + 18, 32, { size: 16, peso: 600, color: colorNombre });
  texto(ctx, mensaje, bx + 18, 70, { size: 23, color: "#E9EDEF" });
  texto(ctx, hora, bx + bw - 16, H - 14, { size: 13.5, color: "#8696A0", alinear: "right" });
  return c;
}

function factura(escala: number, tx: Textos["factura"]) {
  const W = 620;
  const H = 800;
  const { c, ctx } = lienzo(W, H, escala);
  tarjeta(ctx, W, H, 6, "#FBFBF7");
  ctx.save();
  recortar(ctx, W, H, 6);

  const azar = aleatorio(1043);
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = `rgba(80,70,50,${0.018 + azar() * 0.03})`;
    ctx.fillRect(azar() * W, azar() * H, 1.4, 1.4);
  }
  const doblez = ctx.createLinearGradient(0, H * 0.48, 0, H * 0.52);
  doblez.addColorStop(0, "rgba(0,0,0,0)");
  doblez.addColorStop(0.5, "rgba(0,0,0,.06)");
  doblez.addColorStop(0.52, "rgba(255,255,255,.5)");
  doblez.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = doblez;
  ctx.fillRect(0, H * 0.48, W, H * 0.04);

  const logo = ctx.createLinearGradient(36, 40, 84, 88);
  logo.addColorStop(0, "#5A6472");
  logo.addColorStop(1, "#2F3640");
  ctx.fillStyle = logo;
  ctx.beginPath();
  ctx.roundRect(36, 40, 48, 48, 8);
  ctx.fill();
  texto(ctx, "CE", 60, 71, { size: 18, peso: 700, color: "#FFFFFF", alinear: "center" });
  texto(ctx, "Comercial Ejemplo S.A. de C.V.", 98, 58, { size: 15, peso: 700, color: "#1D1D1B" });
  texto(ctx, "Av. Industrial 1200 · Monterrey, N.L.", 98, 78, { size: 12, color: "#6B6B66" });

  ctx.fillStyle = "#D93A2F";
  ctx.beginPath();
  ctx.roundRect(W - 82, 34, 50, 26, 5);
  ctx.fill();
  texto(ctx, "PDF", W - 57, 52, { size: 13, peso: 800, color: "#FFFFFF", alinear: "center" });

  texto(ctx, tx.titulo, W - 36, 104, { size: 26, peso: 800, color: "#1D1D1B", alinear: "right" });
  texto(ctx, tx.folio, W - 36, 128, { size: 15, peso: 600, color: "#1D1D1B", alinear: "right" });
  texto(ctx, tx.fecha, W - 36, 148, { size: 12.5, color: "#6B6B66", alinear: "right" });
  ctx.fillStyle = "#1D1D1B";
  ctx.fillRect(36, 168, W - 72, 2);

  texto(ctx, tx.cliente, 36, 198, { size: 11.5, peso: 700, color: "#8A8A84" });
  texto(ctx, tx.clienteNombre, 36, 220, { size: 16, peso: 600, color: "#1D1D1B" });
  texto(ctx, tx.datos, 36, 240, { size: 12, color: "#6B6B66" });

  const yT = 270;
  ctx.fillStyle = "#ECECE5";
  ctx.fillRect(36, yT, W - 72, 30);
  const colsX = [48, 112, W - 176, W - 48];
  const alineado: CanvasTextAlign[] = ["left", "left", "right", "right"];
  tx.columnas.forEach((col, k) => texto(ctx, col, colsX[k], yT + 20, { size: 12, peso: 700, color: "#44443F", alinear: alineado[k] }));
  tx.conceptos.forEach((fila, i) => {
    const y = yT + 58 + i * 34;
    fila.forEach((v, k) => texto(ctx, v, colsX[k], y, { size: 14, color: "#2A2A27", alinear: alineado[k] }));
    ctx.fillStyle = "#E2E2DA";
    ctx.fillRect(36, y + 12, W - 72, 1);
  });

  const yS = yT + 58 + 3 * 34 + 26;
  [
    [tx.subtotal, "$37,000.00"],
    [tx.iva, "$5,920.00"],
  ].forEach(([k, v], i) => {
    texto(ctx, k, W - 190, yS + i * 24, { size: 13.5, color: "#6B6B66", alinear: "right" });
    texto(ctx, v, W - 48, yS + i * 24, { size: 13.5, color: "#2A2A27", alinear: "right" });
  });
  texto(ctx, tx.total, W - 190, yS + 62, { size: 17, peso: 800, color: "#1D1D1B", alinear: "right" });
  texto(ctx, "$42,920.00", W - 48, yS + 62, { size: 20, peso: 800, color: "#1D1D1B", alinear: "right" });

  ctx.save();
  ctx.strokeStyle = "rgba(34, 64, 170, .85)";
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.ellipse(W - 112, yS + 55, 92, 26, -0.05, 0.2, Math.PI * 2.08);
  ctx.stroke();
  ctx.translate(W - 330, yS + 70);
  ctx.rotate(-0.12);
  texto(ctx, tx.pagada, 0, 0, { size: 30, color: "rgba(34, 64, 170, .9)", fuente: MANO });
  ctx.restore();

  const yQ = H - 156;
  const tam = 112;
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(36, yQ, tam, tam);
  const qr = aleatorio(7);
  const n = 21;
  const celda = tam / n;
  ctx.fillStyle = "#111";
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const esquina = (i < 7 && j < 7) || (i > 13 && j < 7) || (i < 7 && j > 13);
      if (!esquina && qr() > 0.52) ctx.fillRect(36 + i * celda, yQ + j * celda, celda + 0.3, celda + 0.3);
    }
  }
  for (const [qi, qj] of [
    [0, 0],
    [14, 0],
    [0, 14],
  ]) {
    ctx.fillStyle = "#111";
    ctx.fillRect(36 + qi * celda, yQ + qj * celda, celda * 7, celda * 7);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(36 + (qi + 1) * celda, yQ + (qj + 1) * celda, celda * 5, celda * 5);
    ctx.fillStyle = "#111";
    ctx.fillRect(36 + (qi + 2) * celda, yQ + (qj + 2) * celda, celda * 3, celda * 3);
  }
  texto(ctx, tx.sello, 168, yQ + 14, { size: 11, peso: 700, color: "#6B6B66" });
  const sello = aleatorio(99);
  const b64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  for (let l = 0; l < 5; l++) {
    let s = "";
    for (let k = 0; k < 52; k++) s += b64[Math.floor(sello() * 64)];
    texto(ctx, s, 168, yQ + 34 + l * 15, { size: 10, fuente: MONO, color: "#9A9A93" });
  }
  texto(ctx, tx.leyenda, 168, yQ + 110, { size: 10.5, color: "#8A8A84" });

  ctx.restore();
  return c;
}

function correo(escala: number, tx: Textos["correo"]) {
  const W = 920;
  const H = 480;
  const { c, ctx } = lienzo(W, H, escala);
  tarjeta(ctx, W, H, 14, "#FFFFFF");
  ctx.save();
  recortar(ctx, W, H, 14);

  ctx.fillStyle = "#F2F4F7";
  ctx.fillRect(0, 0, W, 46);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = "#C5CBD3";
    ctx.beginPath();
    ctx.roundRect(20 + i * 34, 15, 18, 16, 3);
    ctx.fill();
  }
  texto(ctx, tx.bandeja, 170, 29, { size: 14, peso: 600, color: "#3C4043" });
  ctx.font = `600 14px ${SANS}`;
  texto(ctx, tx.sinLeer, 182 + ctx.measureText(tx.bandeja).width, 29, { size: 13, color: "#80868B" });
  texto(ctx, tx.deTotal, W - 20, 29, { size: 13, color: "#80868B", alinear: "right" });

  texto(ctx, tx.asunto, 32, 98, { size: 26, peso: 600, color: "#1F2328" });
  ctx.font = `600 26px ${SANS}`;
  const fin = 32 + ctx.measureText(tx.asunto).width + 14;
  ctx.fillStyle = "#FDE7C2";
  ctx.beginPath();
  ctx.roundRect(fin, 78, 92, 26, 6);
  ctx.fill();
  texto(ctx, tx.importante, fin + 46, 96, { size: 12.5, peso: 600, color: "#8A5300", alinear: "center" });

  ctx.fillStyle = "#C0673A";
  ctx.beginPath();
  ctx.arc(54, 152, 22, 0, Math.PI * 2);
  ctx.fill();
  texto(ctx, "J", 54, 160, { size: 20, peso: 700, color: "#FFFFFF", alinear: "center" });
  texto(ctx, tx.de, 90, 146, { size: 16, peso: 700, color: "#1F2328" });
  ctx.font = `700 16px ${SANS}`;
  texto(ctx, "<compras@tuempresa.mx>", 98 + ctx.measureText(tx.de).width, 146, { size: 14, color: "#80868B" });
  texto(ctx, tx.para, 90, 168, { size: 13.5, color: "#80868B" });
  texto(ctx, tx.cuando, W - 30, 146, { size: 13.5, color: "#80868B", alinear: "right" });

  tx.cuerpo.forEach((l, i) => texto(ctx, l, 32, 224 + i * 28, { size: 17, color: "#2B2F33" }));
  ctx.fillStyle = "#DADCE0";
  ctx.fillRect(32, 276, 3, 64);
  tx.cita.forEach((l, i) => texto(ctx, l, 48, 292 + i * 22, { size: 14, color: i === 0 ? "#80868B" : "#9AA0A6" }));

  let ax = 32;
  tx.adjuntos.forEach(([nombre, peso]) => {
    ctx.font = `600 14px ${SANS}`;
    const ancho = ctx.measureText(nombre).width + 112;
    ctx.fillStyle = "#F6F8FA";
    ctx.strokeStyle = "#DADCE0";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(ax, 372, ancho, 62, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#1D6B41";
    ctx.beginPath();
    ctx.roundRect(ax + 14, 387, 32, 32, 6);
    ctx.fill();
    texto(ctx, "X", ax + 30, 409, { size: 15, peso: 800, color: "#FFFFFF", alinear: "center" });
    texto(ctx, nombre, ax + 58, 400, { size: 14, peso: 600, color: "#2B2F33" });
    texto(ctx, peso, ax + 58, 420, { size: 12.5, color: "#80868B" });
    ax += ancho + 14;
  });

  ctx.restore();
  return c;
}

export type Pieza = {
  id: string;
  canvas: HTMLCanvasElement;
  /** Ancho de la tarjeta en unidades de mundo (sin la sombra). */
  ancho: number;
  alto: number;
  planoAncho: number;
  planoAlto: number;
};

/** Dibuja las cinco piezas en el idioma de la página. */
export function dibujarPiezas(locale: string, escala: number): Pieza[] {
  const tx = TEXTOS[locale === "en" ? "en" : "es"];
  const base: { id: string; canvas: HTMLCanvasElement; ancho: number }[] = [
    { id: "excel", canvas: excel(escala, tx), ancho: 2.75 },
    { id: "whatsapp-1", canvas: whatsapp(escala, tx.wa1.nombre, "#53BDEB", tx.wa1.mensaje, "9:41"), ancho: 2.35 },
    { id: "whatsapp-2", canvas: whatsapp(escala, tx.wa2.nombre, "#FFB27A", tx.wa2.mensaje, "9:43"), ancho: 2.05 },
    { id: "factura", canvas: factura(escala, tx.factura), ancho: 1.72 },
    { id: "correo", canvas: correo(escala, tx.correo), ancho: 2.55 },
  ];
  return base.map((p) => {
    const cw = p.canvas.width / escala;
    const ch = p.canvas.height / escala;
    const unidad = p.ancho / (cw - SOMBRA * 2);
    return {
      ...p,
      planoAncho: cw * unidad,
      planoAlto: ch * unidad,
      alto: (ch - SOMBRA * 2) * unidad,
    };
  });
}

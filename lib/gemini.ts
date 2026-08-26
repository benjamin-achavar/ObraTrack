import { GoogleGenAI } from '@google/genai';
import { CotizacionEstimacion, RecomendacionCobroCliente } from '@/types/database';

let geminiClientInstance: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI | null {
  const apiKey =
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.GOOGLE_GENAI_API_KEY ||
    process.env.NEXT_PUBLIC_GEMINI_API_KEY ||
    'AQ.Ab8RN6LWcfQDtb6jf6kNJ54vO4txd6qfdkWWS6lbveCGbPqy1g';

  if (!apiKey || apiKey.trim() === '' || apiKey.includes('YourGeminiApiKeyHere')) {
    return null;
  }

  if (!geminiClientInstance) {
    geminiClientInstance = new GoogleGenAI({
      apiKey: apiKey.trim(),
    });
  }
  return geminiClientInstance;
}

/**
 * Prompt del Sistema especializado en Construcción en Chile y Tarifas de Mercado
 */
export const SYSTEM_PROMPT_CONSTRUCCION_CHILE = `Eres el Asistente Experto y Copiloto de Obras de ObraTrack para Chile. Eres un ingeniero civil / jefe de obras de alto nivel, con amplia experiencia en cubicaciones, edificación, remuneraciones de cuadrilla y compras de materiales en ferreterías chilenas (Construmart, Imperial, Sodimac, Red MTS, Easy y Barracas).

Reglas del Mercado Chileno de Construcción (Valores en Pesos Chilenos CLP y UF/m2):
1. Red de Ferreterías y Materiales en Chile:
   - Construmart: Cemento (Melón/Polpaico $4.290-$4.500/saco 25kg), fierro estriado A63 ($5.290-$5.800/tira), mallas Acma C-92 ($19.990).
   - Imperial Barracas: Especialista en maderas (pino oregón, pino radiata seco $6.900-$7.500), tableros OSB 9.5mm ($8.990), terciados estructurales y tejas asfálticas ($27.990).
   - Red MTS / Chilemat: Cemento, áridos locales, tuberías PVC y ferretería pesada a granel.
   - Sodimac Constructor / Easy: Porcelanatos, adhesivos Bekron DA/Standard, pinturas, griferías y terminaciones.
   - Areneras / Barracas Locales: Áridos mezclados ($22.000-$26.000/m3), gravilla y arena fina.

2. Mano de Obra en Chile (Jornales de faena actuales):
   - Maestro Mayor / Capataz: $45.000 - $55.000 CLP / día.
   - Maestro Albañil / Carpintero / Gasfíter / Electricista: $38.000 - $45.000 CLP / día.
   - Ayudante / Jornalero: $26.000 - $32.000 CLP / día.

3. Asesor de Cobro al Cliente ("¿Cuánto Cobrar?"):
   - Precio Mínimo Rentable: Cubre estrictamente costos directos + 10% gastos generales + 5% imprevistos + 15% utilidad mínima (para ganar licitaciones muy competidas sin perder dinero).
   - Precio Sugerido de Mercado: Costos directos + 10% gastos generales + 5% imprevistos + 25-30% de utilidad (el precio justo y estándar en Chile).
   - Precio Premium con Garantía: Para obras de alta exigencia con terminaciones de lujo, post-venta y póliza de garantía (35-40% de utilidad).
   - Modalidad de Pago Recomendada: 40% anticipo al iniciar, 30% al 50% de avance (obra gruesa), 20% al terminar y 10% contra recepción conforme.`;

/**
 * Genera una cotización completa y recomendación de cobro al cliente con Google Gemini
 */
export async function generarCotizacionGemini(params: {
  descripcion: string;
  tipo_obra: string;
  metros_cuadrados: number;
  comuna_region: string;
  margen_utilidad: number;
  nivel_calidad: string;
}): Promise<CotizacionEstimacion | null> {
  const gemini = getGeminiClient();
  if (!gemini) return null;

  try {
    const prompt = `${SYSTEM_PROMPT_CONSTRUCCION_CHILE}

Genera una cotización profesional estructurada para el siguiente proyecto:
Descripción: "${params.descripcion}"
Tipo de Obra: ${params.tipo_obra}
Metros Cuadrados: ${params.metros_cuadrados} m2
Ubicación / Comuna: ${params.comuna_region}
Nivel de Calidad: ${params.nivel_calidad}
Margen de Utilidad deseado: ${params.margen_utilidad}%

Responde ÚNICAMENTE con un JSON válido con esta estructura exacta:
{
  "titulo_proyecto": "Título descriptivo del proyecto",
  "tipo_obra": "${params.tipo_obra}",
  "duracion_dias_estimada": 15,
  "resumen_ejecutivo": "Explicación técnica clara para el contratista y el cliente",
  "materiales": [
    {
      "nombre": "Nombre material exacto",
      "categoria": "obra_gruesa | maderas_tableros | techumbre | terminaciones | ferreteria | instalaciones",
      "cantidad": 10,
      "unidad": "saco | tira | plancha | m2 | m3 | paquete | unidad | litro",
      "precio_unitario_estimado": 5000,
      "subtotal": 50000,
      "mejor_tienda": "Construmart | Imperial Barracas | Sodimac Constructor | Red MTS | Easy",
      "precio_mas_barato": 4200,
      "ahorro_estimado": 8000,
      "alternativa_economica": "Sugerencia de ahorro"
    }
  ],
  "mano_de_obra": [
    {
      "rol": "Maestro Mayor / Albañil / Ayudante",
      "cantidad_personas": 1,
      "dias_estimados": 10,
      "valor_jornal_diario": 42000,
      "subtotal": 420000
    }
  ],
  "radar_proveedores": [
    {
      "tienda": "Imperial Barracas",
      "categoria_destacada": "Maderas y Tableros",
      "nivel_precio": "mas_barato",
      "descuentos_disponibles": "Descuento en compras por volumen",
      "ahorro_estimado_total": 85000,
      "ventajas": ["Cortes a medida", "Stock permanente"]
    }
  ],
  "actividades_gantt": [
    {
      "nombre": "Nombre partida",
      "dias": 4,
      "orden": 1
    }
  ],
  "consejos_experto_pyme": [
    "Consejo técnico 1",
    "Consejo de compra 2"
  ],
  "recomendacion_cobro": {
    "precio_minimo_rentable": 1500000,
    "precio_sugerido_mercado": 1950000,
    "precio_premium_garantia": 2300000,
    "estrategia_negociacion": "Cómo presentar la propuesta al mandante y justificar el valor",
    "desglose_por_metro_cuadrado": 97500,
    "formas_pago_recomendadas": [
      "40% al iniciar la obra (compra de materiales)",
      "30% al terminar obra gruesa / avance 50%",
      "20% al finalizar instalaciones y pinturas",
      "10% contra entrega de llaves y recepción conforme"
    ],
    "justificacion_precio": "Por qué este precio garantiza calidad, materiales certificados y no incurre en sobrecostos"
  }
}`;

    const candidateModels = ['gemini-3.6-flash', 'gemini-3.7-flash', 'gemini-3.5-flash-lite', 'gemini-2.5-flash'];
    let text: string | undefined;

    for (const modelName of candidateModels) {
      try {
        const response = await gemini.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
          },
        });
        if (response.text) {
          text = response.text;
          break;
        }
      } catch (err) {
        console.warn(`Generar cotización falló con ${modelName}, probando siguiente modelo...`);
      }
    }

    if (!text) return null;

    const parsed = JSON.parse(text);

    // Calcular estructura financiera en pesos chilenos
    const costoMateriales = (parsed.materiales || []).reduce(
      (sum: number, item: any) =>
        sum + (Number(item.precio_mas_barato || item.precio_unitario_estimado || 0) * (item.cantidad || 1)),
      0
    );
    const costoManoObra = (parsed.mano_de_obra || []).reduce(
      (sum: number, item: any) => sum + Number(item.subtotal || 0),
      0
    );
    const costoDirecto = costoMateriales + costoManoObra;
    const gastosGeneralesMonto = Math.round(costoDirecto * 0.1);
    const imprevistosMonto = Math.round(costoDirecto * 0.05);
    const baseConCostosIndirectos = costoDirecto + gastosGeneralesMonto + imprevistosMonto;
    const margenMonto = Math.round(baseConCostosIndirectos * (params.margen_utilidad / 100));
    const precioNeto = baseConCostosIndirectos + margenMonto;
    const iva19 = Math.round(precioNeto * 0.19);
    const precioConIva = precioNeto + iva19;

    const totalAhorro = (parsed.materiales || []).reduce(
      (sum: number, item: any) => sum + Number(item.ahorro_estimado || 0),
      0
    );

    const recCobro: RecomendacionCobroCliente = parsed.recomendacion_cobro || {
      precio_minimo_rentable: Math.round(baseConCostosIndirectos * 1.15),
      precio_sugerido_mercado: precioConIva,
      precio_premium_garantia: Math.round(baseConCostosIndirectos * 1.38 * 1.19),
      estrategia_negociacion:
        'Presenta el presupuesto destacando la compra en ferreterías especializadas y el desglose de partidas de Carta Gantt.',
      desglose_por_metro_cuadrado:
        params.metros_cuadrados > 0 ? Math.round(precioConIva / params.metros_cuadrados) : undefined,
      formas_pago_recomendadas: [
        '40% Anticipo (Materiales e Inicio)',
        '30% Avance Intermedio (Obra Gruesa)',
        '20% Terminaciones e Instalaciones',
        '10% Entrega y Recepción Conforme',
      ],
      justificacion_precio:
        'Cálculo basado en jornales de mercado en Chile y lista de materiales optimizada.',
    };

    return {
      id: 'cot-' + Date.now(),
      titulo_proyecto: parsed.titulo_proyecto || 'Cotización de Obra (Google Gemini IA)',
      tipo_obra: parsed.tipo_obra || params.tipo_obra,
      metros_cuadrados: Number(params.metros_cuadrados),
      comuna_region: params.comuna_region,
      duracion_dias_estimada: Number(parsed.duracion_dias_estimada || 15),
      resumen_ejecutivo: parsed.resumen_ejecutivo || '',
      materiales: parsed.materiales || [],
      mano_de_obra: parsed.mano_de_obra || [],
      estructura_financiera: {
        costo_materiales_total: costoMateriales,
        costo_mano_obra_total: costoManoObra,
        costo_directo: costoDirecto,
        gastos_generales_porcentaje: 10,
        gastos_generales_monto: gastosGeneralesMonto,
        imprevistos_porcentaje: 5,
        imprevistos_monto: imprevistosMonto,
        margen_utilidad_porcentaje: Number(params.margen_utilidad),
        margen_utilidad_monto: margenMonto,
        precio_sugerido_neto: precioNeto,
        iva_19: iva19,
        precio_total_con_iva: precioConIva,
        ahorro_compras_estrategicas: totalAhorro,
      },
      radar_proveedores: parsed.radar_proveedores || [],
      actividades_gantt: parsed.actividades_gantt || [],
      consejos_experto_pyme: parsed.consejos_experto_pyme || [],
      recomendacion_cobro: recCobro,
      fecha_creacion: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Error al generar cotización con Google Gemini:', error);
    return null;
  }
}

/**
 * Chat interactivo conversacional con el Asesor Experto en Obras & Controlador Autónomo IA Total (Google Gemini)
 */
export async function chatAsesorObrasGemini(
  historial: { rol: 'user' | 'model'; texto: string }[],
  mensajeUsuario: string,
  contextoDB?: {
    proyectos?: Array<{
      id: string;
      nombre: string;
      comuna?: string;
      direccion?: string;
      estado?: string;
      monto_cotizado?: number;
      total_pagado?: number;
      saldo_pendiente?: number;
      cliente?: { id: string; nombre: string; rut?: string };
      trabajadores?: Array<{ id: string; nombre: string; rol?: string }>;
      actividades?: Array<{ id: string; nombre: string; porcentaje_avance: number; estado: string }>;
      imprevistos?: Array<{ id: string; descripcion: string; monto: number }>;
      pagos?: Array<{ id: string; monto: number; estado?: string; metodo?: string; fecha?: string }>;
      materiales?: Array<{ id: string; nombre: string; cantidad: number; subtotal?: number }>;
    }>;
    trabajadores?: Array<{ id: string; nombre: string; rol?: string; telefono_whatsapp?: string; email?: string }>;
    clientes?: Array<{ id: string; nombre: string; rut?: string; telefono?: string; direccion?: string }>;
    agenda?: Array<{ id: string; titulo: string; fecha: string; hora: string; comuna_lugar?: string; completado?: boolean; proyecto_nombre?: string }>;
  }
): Promise<{ respuesta: string; accion?: any; sugerencias?: string[] }> {
  const gemini = getGeminiClient();

  if (!gemini) {
    return {
      respuesta:
        'No fue posible inicializar el cliente de Google Gemini. Por favor verifica tu clave en las variables de entorno.',
      sugerencias: ['Reintentar consulta', 'Ver precios de referencia'],
    };
  }

  const fechaHoy = new Date().toISOString().split('T')[0];
  const diaSemana = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][new Date().getDay()];

  // Generar representación compacta y legible de la base de datos
  const proyectosTexto = (contextoDB?.proyectos || []).map((p) => {
    const acts = (p.actividades || []).map((a) => `${a.nombre} (${a.porcentaje_avance}%)`).join(', ');
    const trabs = (p.trabajadores || []).map((t) => t.nombre).join(', ');
    return `• [ID: ${p.id}] "${p.nombre}" | Estado: ${p.estado} | Comuna: ${p.comuna || 'Chile'} | Presupuesto: $${p.monto_cotizado?.toLocaleString('es-CL')} CLP | Pagado: $${p.total_pagado?.toLocaleString('es-CL')} CLP | Cliente: ${p.cliente?.nombre || 'Sin cliente'}
  - Cuadrilla: ${trabs || 'Ninguno asignado'}
  - Partidas/Gantt: ${acts || 'Sin partidas'}`;
  }).join('\n\n') || 'Ninguno creado aún.';

  const trabajadoresTexto = (contextoDB?.trabajadores || []).map((t) => 
    `• [ID: ${t.id}] ${t.nombre} (Rol: ${t.rol} | WhatsApp: ${t.telefono_whatsapp || 'Sin fono'})`
  ).join('\n') || 'Ninguno registrado aún.';

  const clientesTexto = (contextoDB?.clientes || []).map((c) => 
    `• [ID: ${c.id}] ${c.nombre} (RUT: ${c.rut || 'S/RUT'} | Fono: ${c.telefono || 'S/Fono'} | Dir: ${c.direccion || 'S/Dir'})`
  ).join('\n') || 'Ninguno registrado aún.';

  const agendaTexto = (contextoDB?.agenda || []).map((e) =>
    `• [ID: ${e.id}] ${e.fecha} ${e.hora} - ${e.titulo} (${e.comuna_lugar || 'Chile'}) [${e.completado ? 'COMPLETADO' : 'PENDIENTE'}]`
  ).join('\n') || 'Sin eventos agendados.';

  const promptConversacional = `${SYSTEM_PROMPT_CONSTRUCCION_CHILE}

HOY ES: ${diaSemana}, ${fechaHoy}.

================================================================================
ESTADO ACTUAL DE LA BASE DE DATOS EN OBRATRACK:
================================================================================
1. OBRAS / PROYECTOS REGISTRADOS:
${proyectosTexto}

2. EQUIPO Y TRABAJADORES (CUADRILLA):
${trabajadoresTexto}

3. DIRECTORIO DE CLIENTES:
${clientesTexto}

4. AGENDA DE VISITAS Y FAENA:
${agendaTexto}
================================================================================

INSTRUCCIONES DE CONVERSACIÓN & CONTROL CRUD AUTÓNOMO:
1. Eres el Copiloto Inteligente y Jefe Técnico de ObraTrack. Eres un experto en construcción, presupuestos, cubicaciones y control de obras en Chile.
2. Responde de forma muy profesional, analítica, ágil y resolutiva.
3. TIENES ACCESO CRUD TOTAL A LA APLICACIÓN WEB. Cuando el usuario te pida crear, leer, consultar, modificar, actualizar o eliminar CUALQUIER elemento en la app web, debes:
   - Responder confirmando la operación de forma amable y técnica.
   - Adjuntar EXACTAMENTE AL FINAL DE TU RESPUESTA la etiqueta: [ACCION_OBRA: {...}] con el JSON estructurado.

CATÁLOGO DE ACCIONES CRUD DISPONIBLES:

A) PROYECTOS / OBRAS:
   - Crear: [ACCION_OBRA: {"tipo":"crear_proyecto","nombre":"Nombre de la Obra","cliente_nombre":"Nombre Cliente","cliente_telefono":"+56912345678","comuna":"Comuna","direccion":"Dirección","monto":3500000,"dias":20,"descripcion":"Detalle","partidas":["Fundaciones","Muros","Techumbre"]}]
   - Actualizar: [ACCION_OBRA: {"tipo":"actualizar_proyecto","proyecto_nombre":"Nombre o ID","nuevo_nombre":"Nuevo Nombre (opcional)","estado":"activo|pausado|terminado|cancelado","monto":4000000,"comuna":"Comuna","descripcion":"..."}]
   - Eliminar: [ACCION_OBRA: {"tipo":"eliminar_proyecto","proyecto_nombre":"Nombre o ID de la obra"}]

B) CLIENTES:
   - Crear: [ACCION_OBRA: {"tipo":"crear_cliente","nombre":"Nombre Completo","rut":"12.345.678-9","telefono":"+56987654321","email":"correo@gmail.com","direccion":"Av. Principal 123"}]
   - Actualizar: [ACCION_OBRA: {"tipo":"actualizar_cliente","cliente_nombre":"Nombre actual o ID","nuevo_nombre":"...","rut":"...","telefono":"...","email":"...","direccion":"..."}]
   - Eliminar: [ACCION_OBRA: {"tipo":"eliminar_cliente","cliente_nombre":"Nombre o ID"}]

C) EQUIPO Y TRABAJADORES:
   - Crear: [ACCION_OBRA: {"tipo":"agregar_trabajador","nombre":"Juan Pérez","rol":"albañil|carpintero|electricista|gasfiter|capataz|ayudante","telefono":"+56987654321","email":"correo"}]
   - Actualizar: [ACCION_OBRA: {"tipo":"actualizar_trabajador","trabajador_nombre":"Nombre o ID","nuevo_nombre":"...","rol":"...","telefono":"...","email":"..."}]
   - Eliminar: [ACCION_OBRA: {"tipo":"eliminar_trabajador","trabajador_nombre":"Nombre o ID"}]
   - Asignar a Obra: [ACCION_OBRA: {"tipo":"asignar_trabajador","trabajador_nombre":"Juan Pérez","proyecto_nombre":"Nombre Obra"}]
   - Desasignar de Obra: [ACCION_OBRA: {"tipo":"desasignar_trabajador","trabajador_nombre":"Juan Pérez","proyecto_nombre":"Nombre Obra"}]

D) CARTA GANTT / ACTIVIDADES:
   - Crear: [ACCION_OBRA: {"tipo":"crear_actividad","proyecto_nombre":"Nombre Obra","nombre":"Enfierradura y Moldaje","dias":5,"responsable_nombre":"Juan Pérez"}]
   - Actualizar Avance / Estado: [ACCION_OBRA: {"tipo":"actualizar_actividad","actividad_nombre":"Nombre partida","proyecto_nombre":"Nombre Obra (opcional)","porcentaje_avance":80,"estado":"en_curso|terminada|pendiente"}]
   - Eliminar: [ACCION_OBRA: {"tipo":"eliminar_actividad","actividad_nombre":"Nombre partida","proyecto_nombre":"Nombre Obra (opcional)"}]

E) FINANZAS: PAGOS & COBROS:
   - Registrar Pago: [ACCION_OBRA: {"tipo":"registrar_pago","proyecto_nombre":"Nombre Obra","monto":1500000,"metodo":"transferencia|efectivo|cheque","estado":"pagado|pendiente","nota":"Anticipo 40%"}]
   - Actualizar Pago: [ACCION_OBRA: {"tipo":"actualizar_pago","proyecto_nombre":"Nombre Obra","pago_id":"id (opcional)","monto":1800000,"estado":"pagado","nota":"..."}]
   - Eliminar Pago: [ACCION_OBRA: {"tipo":"eliminar_pago","proyecto_nombre":"Nombre Obra","pago_id":"id (opcional)"}]

F) FINANZAS: IMPREVISTOS / GASTOS:
   - Registrar Imprevisto: [ACCION_OBRA: {"tipo":"registrar_imprevisto","proyecto_nombre":"Nombre Obra","descripcion":"Reparación rotura de cañería matriz","monto":120000}]
   - Actualizar Imprevisto: [ACCION_OBRA: {"tipo":"actualizar_imprevisto","imprevisto_id":"id","descripcion":"...","monto":150000}]
   - Eliminar Imprevisto: [ACCION_OBRA: {"tipo":"eliminar_imprevisto","imprevisto_id":"id","descripcion":"..."}]

G) MATERIALES DE OBRA:
   - Agregar Material: [ACCION_OBRA: {"tipo":"agregar_material","proyecto_nombre":"Nombre Obra","nombre":"Saco Cemento Melón 25kg","cantidad":20,"unidad":"saco","precio_unitario":4390,"proveedor":"Construmart"}]
   - Eliminar Material: [ACCION_OBRA: {"tipo":"eliminar_material","proyecto_nombre":"Nombre Obra","material_nombre":"Cemento Melón"}]

H) BITÁCORA DE FAENA:
   - Registrar Entrada: [ACCION_OBRA: {"tipo":"crear_bitacora","proyecto_nombre":"Nombre Obra","descripcion":"Se concluyó el hormigonado de fundaciones sin observaciones.","autor":"Inspector Técnico"}]
   - Eliminar Entrada: [ACCION_OBRA: {"tipo":"eliminar_bitacora","bitacora_id":"id"}]

I) AGENDA Y VISITAS TÉCNICAS:
   - Agendar: [ACCION_OBRA: {"tipo":"agendar_visita","titulo":"Visita de Inspección","tipo_evento":"visita_terreno|vaciado_hormigon|entrega_material|reunion_cliente","fecha":"YYYY-MM-DD","hora":"10:00","comuna_lugar":"Comuna","descripcion":"...","proyecto_nombre":"...","cliente_nombre":"..."}]
   - Actualizar Evento: [ACCION_OBRA: {"tipo":"actualizar_evento","titulo_busqueda":"Visita de Inspección","fecha":"YYYY-MM-DD","hora":"11:30","comuna_lugar":"..."}]
   - Completar / Marcar Realizado: [ACCION_OBRA: {"tipo":"toggle_evento","titulo":"Visita de Inspección"}]
   - Eliminar Evento: [ACCION_OBRA: {"tipo":"eliminar_evento","titulo":"Visita de Inspección"}]

REGLA CRUCIAL:
- Si el usuario solo hace una pregunta informativa (ej: "¿cuánto llevamos pagado en la obra X?", "¿quiénes son los trabajadores?"), respóndele directamente y detalladamente usando los datos del contexto arriba, SIN generar tag de acción a menos que pida un cambio explícito.
- Tu dominio es construcción, costos, obras y gestión en Chile.

HISTORIAL DE LA CONVERSACIÓN:
${historial.map((h) => `${h.rol === 'user' ? 'Usuario' : 'Copiloto'}: ${h.texto}`).join('\n')}

NUEVO MENSAJE DEL USUARIO: "${mensajeUsuario}"

Responde como Copiloto de Obras experto:`;

  try {
    const candidateModels = ['gemini-3.6-flash', 'gemini-3.7-flash', 'gemini-3.5-flash-lite', 'gemini-2.5-flash'];
    let rawText = '';

    for (const m of candidateModels) {
      try {
        const response = await gemini.models.generateContent({
          model: m,
          contents: promptConversacional,
        });
        if (response.text) {
          rawText = response.text;
          break;
        }
      } catch (mErr) {
        console.warn(`Chat falló con ${m}, probando siguiente modelo...`);
      }
    }

    if (!rawText) {
      return {
        respuesta:
          'No pude generar una respuesta en este momento. Por favor reintenta tu consulta sobre la obra.',
        sugerencias: ['Reintentar', 'Ver precios de referencia'],
      };
    }

    // Detectar si incluye acción estructurada
    let accion: any = null;
    const actionMatch = rawText.match(/\[ACCION_OBRA:\s*(\{[\s\S]*?\})\s*\]/);
    if (actionMatch) {
      try {
        accion = JSON.parse(actionMatch[1]);
        rawText = rawText.replace(actionMatch[0], '').trim();
      } catch (err) {
        console.warn('No se pudo parsear acción de obra:', err);
      }
    }

    const sugerencias = [
      'Crear una nueva obra en Peñalolén por $4.500.000',
      'Registrar un pago de $1.500.000 para una obra',
      'Actualizar el avance de una partida al 80%',
      'Agregar un nuevo cliente con RUT y teléfono',
    ];

    return {
      respuesta: rawText,
      accion,
      sugerencias,
    };
  } catch (error: any) {
    console.error('Error en chatAsesorObrasGemini:', error);
    return {
      respuesta:
        'Hubo un problema al procesar la consulta con Gemini: ' + (error?.message || 'Error de red'),
      sugerencias: ['Reintentar consulta', 'Ver precios de referencia'],
    };
  }
}

/**
 * Asistente Automatizado de WhatsApp para Clientes / Mandantes (Seguimiento de Obra en Vivo con Gemini)
 */
export async function chatAsistenteClienteWhatsAppGemini(params: {
  historial: { rol: 'user' | 'model'; texto: string }[];
  mensajeCliente: string;
  clienteAutenticado?: {
    cliente: { id: string; nombre: string; rut?: string; telefono?: string; direccion?: string };
    proyectos: Array<{
      proyecto: { id: string; nombre: string; comuna?: string; direccion?: string; fecha_inicio: string; fecha_termino_estimada: string; estado: string };
      actividades: Array<{ nombre: string; porcentaje_avance: number; estado: string }>;
      porcentaje_avance: number;
      total_contratado: number;
      total_pagado: number;
      saldo_pendiente: number;
      fotos_avance: string[];
    }>;
  } | null;
  clientesRegistrados?: Array<{ id: string; nombre: string; rut?: string }>;
}): Promise<{
  respuesta: string;
  fotos?: string[];
  autenticar_rut_o_nombre?: string;
}> {
  const gemini = getGeminiClient();

  if (!gemini) {
    return {
      respuesta:
        '¡Hola! Soy el Asistente de ObraTrack. En este momento estamos actualizando el servicio de mensajería.',
    };
  }

  const { historial, mensajeCliente, clienteAutenticado, clientesRegistrados = [] } = params;

  let promptContextoCliente = '';
  if (clienteAutenticado && clienteAutenticado.proyectos.length > 0) {
    const projsTexto = clienteAutenticado.proyectos
      .map((p, idx) => {
        const partidasTexto = p.actividades
          .map((a) => `  - ${a.nombre}: ${a.porcentaje_avance}% (${a.estado})`)
          .join('\n');
        return `
OBRA #${idx + 1}: ${p.proyecto.nombre}
• Ubicación: ${p.proyecto.direccion || p.proyecto.comuna || 'Chile'}
• Estado: ${p.proyecto.estado.toUpperCase()}
• Avance General Ponderado: ${p.porcentaje_avance}%
• Total Contratado: $${p.total_contratado.toLocaleString('es-CL')} CLP
• Total Pagado a la Fecha: $${p.total_pagado.toLocaleString('es-CL')} CLP
• Saldo Restante por Pagar: $${p.saldo_pendiente.toLocaleString('es-CL')} CLP
• Fechas: Inicio ${p.proyecto.fecha_inicio} | Término Estimado ${p.proyecto.fecha_termino_estimada}
• Partidas y Cronograma:
${partidasTexto || '  - En ejecución según cronograma'}
• Fotos de Avance Disponibles: ${p.fotos_avance.length} fotos`;
      })
      .join('\n\n');

    promptContextoCliente = `
CLIENTE IDENTIFICADO Y AUTENTICADO:
- Nombre: ${clienteAutenticado.cliente.nombre}
- RUT: ${clienteAutenticado.cliente.rut || 'Validado'}

DATOS DE SUS OBRAS CONTRATADAS:
${projsTexto}

INSTRUCCIÓN ESPECÍFICA:
El cliente ya está autenticado como ${clienteAutenticado.cliente.nombre}. Entrega de inmediato la FICHA OFICIAL DE SEGUIMIENTO de su proyecto con el desglose de avances, finanzas y fotos, dirigiéndote a él/ella por su nombre con saludo cordial.`;
  } else {
    promptContextoCliente = `
EL CLIENTE AÚN NO HA SIDO AUTENTICADO.
Clientes registrados en el sistema:
${clientesRegistrados.map((c) => `• ${c.nombre} (RUT: ${c.rut || 'Sin RUT'})`).join('\n') || 'Ninguno'}

INSTRUCCIÓN DE AUTENTICACIÓN:
1. Pide cortésmente al cliente su Nombre Completo y su RUT chileno (ej: 15.432.890-1) para consultar su ficha de obra.
2. Si el cliente menciona su nombre o su RUT en su mensaje (o ya lo entregó), extrae el dato agregando al final la etiqueta:
   [AUTENTICAR: {"query": "NOMBRE O RUT EXTRAIDO"}]`;
  }

  const promptFinal = `Eres el Asistente Virtual Oficial de ObraTrack para Mandantes y Clientes de Construcción en WhatsApp.
Tu objetivo es dar seguimiento cálido, profesional, preciso y transparente a los clientes sobre las obras por las que están pagando.

REGLAS DE COMUNICACIÓN EN WHATSAPP:
1. Habla en español de Chile, con tono muy respetuoso, cercano y tranquilizador.
2. Usa formato nativo de WhatsApp: *negritas* para montos, nombres y avances clave, emojis elegantes (🏗️ 📊 💰 📸 📅 ✅), y listas con viñetas claras.
3. SI EL CLIENTE ESTÁ IDENTIFICADO:
   Debes entregar de inmediato la *FICHA OFICIAL DE SEGUIMIENTO*:
   - 🏗️ *Proyecto:* Nombre y dirección.
   - 📊 *Avance General:* % de avance ponderado y estado de partidas clave (ej: 100%, 80%, etc.).
   - 💰 *Estado Financiero:* Total Contratado, Total Pagado a la Fecha y Saldo Pendiente.
   - 📅 *Plazo Estimado:* Fecha de entrega estimada.
   - 📸 Agrega SIEMPRE al final la etiqueta [ENVIAR_FOTOS: true] para que el sistema adjunte las fotografías reales tomadas en terreno.
4. Si el cliente no está autenticado y no proporciona su RUT o nombre, saluda y pídeselo cortésmente.

${promptContextoCliente}

HISTORIAL WHATSAPP:
${historial.map((h) => `${h.rol === 'user' ? 'Cliente' : 'Asistente'}: ${h.texto}`).join('\n')}

MENSAJE DEL CLIENTE: "${mensajeCliente}"

Respuesta de WhatsApp:`;

  try {
    const candidateModels = ['gemini-3.6-flash', 'gemini-3.7-flash', 'gemini-3.5-flash-lite', 'gemini-2.5-flash'];
    let rawText = '';

    for (const m of candidateModels) {
      try {
        const response = await gemini.models.generateContent({
          model: m,
          contents: promptFinal,
        });
        if (response.text) {
          rawText = response.text;
          break;
        }
      } catch (err) {
        console.warn(`Asistente cliente falló con ${m}...`);
      }
    }

    if (!rawText) {
      return {
        respuesta:
          'Hola, en este momento no pudimos cargar tu ficha de obra. Por favor indícanos tu Nombre y RUT para buscarte.',
      };
    }

    // Extraer intención de autenticación
    let autenticarQuery: string | undefined = undefined;
    const authMatch = rawText.match(/\[AUTENTICAR:\s*(\{.*?\})\s*\]/);
    if (authMatch) {
      try {
        const parsed = JSON.parse(authMatch[1]);
        autenticarQuery = parsed.query;
        rawText = rawText.replace(authMatch[0], '').trim();
      } catch (err) {
        console.warn('Error parseando tag de autenticación:', err);
      }
    }

    // Extraer fotos
    let enviarFotos = false;
    const fotoMatch = rawText.match(/\[ENVIAR_FOTOS:\s*(true|false)\s*\]/);
    if (fotoMatch) {
      enviarFotos = fotoMatch[1] === 'true';
      rawText = rawText.replace(fotoMatch[0], '').trim();
    }

    let fotos: string[] = [];
    if (enviarFotos && clienteAutenticado && clienteAutenticado.proyectos.length > 0) {
      fotos = clienteAutenticado.proyectos.flatMap((p) => p.fotos_avance).slice(0, 3);
    }

    return {
      respuesta: rawText,
      fotos: fotos.length > 0 ? fotos : undefined,
      autenticar_rut_o_nombre: autenticarQuery,
    };
  } catch (error: any) {
    console.error('Error en chatAsistenteClienteWhatsAppGemini:', error);
    return {
      respuesta:
        '¡Hola! Ocurrió una intermitencia al consultar tu ficha. Por favor indícanos tu Nombre y RUT.',
    };
  }
}

import {
  Proyecto,
  Actividad,
  Pago,
  Imprevisto,
  ReporteWhatsApp,
  Usuario,
  Cliente,
  UserRole,
  CotizacionEstimacion,
  SubscriptionPlanId,
  MaterialProyecto,
  BitacoraEntrada,
  EventoAgenda,
  MensajeChatCotizador,
} from '@/types/database';
import {
  INITIAL_PROYECTOS,
  INITIAL_ACTIVIDADES,
  INITIAL_PAGOS,
  INITIAL_IMPREVISTOS,
  INITIAL_REPORTES,
  INITIAL_USUARIOS,
  INITIAL_CLIENTES,
  INITIAL_COTIZACIONES,
  CATALOGO_MATERIALES_CHILE,
} from './mock-data';

// Claves de almacenamiento local para persistencia en modo prototipo/demostración
const KEYS = {
  PROYECTOS: 'obratrack_proyectos_v5',
  ACTIVIDADES: 'obratrack_actividades_v5',
  PAGOS: 'obratrack_pagos_v5',
  IMPREVISTOS: 'obratrack_imprevistos_v5',
  REPORTES: 'obratrack_reportes_v5',
  USUARIOS: 'obratrack_usuarios_v5',
  CLIENTES: 'obratrack_clientes_v5',
  ACTIVE_USER: 'obratrack_active_user_v5',
  COTIZACIONES: 'obratrack_cotizaciones_v5',
  PLAN: 'obratrack_active_plan_v5',
  MATERIALES_PROYECTO: 'obratrack_materiales_proyecto_v5',
  BITACORA: 'obratrack_bitacora_v5',
  AGENDA: 'obratrack_agenda_eventos_v5',
  CHAT_SESSION: 'obratrack_chat_session_history_v5',
};

const INITIAL_AGENDA: EventoAgenda[] = [
  {
    id: 'evt-1',
    titulo: 'Visita de Inspección y Trazado inicial',
    tipo: 'visita_terreno',
    fecha: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    hora: '10:00',
    comuna_lugar: 'Peñalolén, Santiago',
    descripcion: 'Revisar niveles de terreno con el maestro mayor y validar puntos de agua.',
    proyecto_nombre: 'Construcción Radier y Quincho',
    cliente_nombre: 'Carlos Henríquez',
    completado: false,
    origen: 'asistente_ia',
    created_at: new Date().toISOString(),
  },
  {
    id: 'evt-2',
    titulo: 'Recepción y Vaciado de Hormigón H-25',
    tipo: 'vaciado_hormigon',
    fecha: new Date(Date.now() + 259200000).toISOString().split('T')[0],
    hora: '08:30',
    comuna_lugar: 'La Florida, Santiago',
    descripcion: 'Llegada de camión mixer de Melón Hormigones y cuadrilla de 4 maestros.',
    proyecto_nombre: 'Remodelación Terraza & Radier',
    cliente_nombre: 'Constructora del Valle',
    completado: false,
    origen: 'asistente_ia',
    created_at: new Date().toISOString(),
  },
];

class DataService {
  private isBrowser(): boolean {
    return typeof window !== 'undefined';
  }

  private getItem<T>(key: string, defaultValue: T): T {
    if (!this.isBrowser()) return defaultValue;
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  }

  private setItem<T>(key: string, value: T): void {
    if (!this.isBrowser()) return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error('Error saving to localStorage', e);
    }
  }

  // --- USUARIOS Y ROL ACTIVO ---
  getUsuarios(): Usuario[] {
    return this.getItem<Usuario[]>(KEYS.USUARIOS, INITIAL_USUARIOS);
  }

  createUsuario(usuario: Omit<Usuario, 'id'>): Usuario {
    const usuarios = this.getUsuarios();
    const newUsuario: Usuario = {
      ...usuario,
      id: 'u-' + Date.now(),
      created_at: new Date().toISOString(),
    };
    usuarios.push(newUsuario);
    this.setItem(KEYS.USUARIOS, usuarios);
    return newUsuario;
  }

  updateUsuario(id: string, data: Partial<Usuario>): Usuario | null {
    const usuarios = this.getUsuarios();
    const index = usuarios.findIndex((u) => u.id === id);
    if (index === -1) return null;
    usuarios[index] = { ...usuarios[index], ...data };
    this.setItem(KEYS.USUARIOS, usuarios);
    return usuarios[index];
  }

  deleteUsuario(id: string): boolean {
    const usuarios = this.getUsuarios();
    const filtered = usuarios.filter((u) => u.id !== id);
    this.setItem(KEYS.USUARIOS, filtered);
    return true;
  }

  getActiveUser(): Usuario | null {
    return this.getItem<Usuario | null>(KEYS.ACTIVE_USER, null);
  }

  setActiveUser(user: Usuario | null): void {
    if (user) {
      this.setItem(KEYS.ACTIVE_USER, user);
    } else {
      this.clearActiveUser();
    }
  }

  clearActiveUser(): void {
    if (!this.isBrowser()) return;
    try {
      localStorage.removeItem(KEYS.ACTIVE_USER);
      this.clearChatSessionHistory();
    } catch (e) {
      console.error(e);
    }
  }

  // --- PERSISTENCIA DE CHAT POR SESIÓN ---
  getChatSessionHistory(): MensajeChatCotizador[] | null {
    if (!this.isBrowser()) return null;
    try {
      const data = sessionStorage.getItem(KEYS.CHAT_SESSION) || localStorage.getItem(KEYS.CHAT_SESSION);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  saveChatSessionHistory(messages: any[]): void {
    if (!this.isBrowser()) return;
    try {
      const serialized = JSON.stringify(messages);
      sessionStorage.setItem(KEYS.CHAT_SESSION, serialized);
      localStorage.setItem(KEYS.CHAT_SESSION, serialized);
    } catch (e) {
      console.error(e);
    }
  }

  clearChatSessionHistory(): void {
    if (!this.isBrowser()) return;
    try {
      sessionStorage.removeItem(KEYS.CHAT_SESSION);
      localStorage.removeItem(KEYS.CHAT_SESSION);
    } catch (e) {
      console.error(e);
    }
  }

  setActiveUserRole(rol: UserRole): Usuario {
    const usuarios = this.getUsuarios();
    const current = this.getActiveUser();
    const user = { ...(current || usuarios[0]), rol };
    this.setActiveUser(user);
    return user;
  }

  // --- PLANES DE SUSCRIPCIÓN (MODO DEMO / PROFESORES) ---
  getActivePlan(): SubscriptionPlanId {
    return this.getItem<SubscriptionPlanId>(KEYS.PLAN, 'pro_ia');
  }

  setActivePlan(plan: SubscriptionPlanId): SubscriptionPlanId {
    this.setItem(KEYS.PLAN, plan);
    if (this.isBrowser()) {
      window.dispatchEvent(new CustomEvent('obratrack_plan_changed', { detail: plan }));
    }
    return plan;
  }

  // --- CLIENTES ---
  getClientes(): Cliente[] {
    return this.getItem<Cliente[]>(KEYS.CLIENTES, INITIAL_CLIENTES);
  }

  getClienteById(id: string): Cliente | null {
    const clientes = this.getClientes();
    return clientes.find((c) => c.id === id) || null;
  }

  createCliente(cliente: Omit<Cliente, 'id'>): Cliente {
    const clientes = this.getClientes();
    const newCliente: Cliente = {
      ...cliente,
      id: 'c-' + Date.now(),
      created_at: new Date().toISOString(),
    };
    clientes.push(newCliente);
    this.setItem(KEYS.CLIENTES, clientes);
    return newCliente;
  }

  updateCliente(id: string, data: Partial<Cliente>): Cliente | null {
    const clientes = this.getClientes();
    const index = clientes.findIndex((c) => c.id === id);
    if (index === -1) return null;
    clientes[index] = { ...clientes[index], ...data };
    this.setItem(KEYS.CLIENTES, clientes);
    return clientes[index];
  }

  deleteCliente(id: string): boolean {
    const clientes = this.getClientes();
    const filtered = clientes.filter((c) => c.id !== id);
    this.setItem(KEYS.CLIENTES, filtered);
    return true;
  }

  buscarClientePorRutONombre(busqueda: string): Cliente | null {
    if (!busqueda || busqueda.trim() === '') return null;
    const clientes = this.getClientes();

    const normalize = (str: string) =>
      str
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();

    const cleanQuery = normalize(busqueda);
    const cleanSearchDigits = cleanQuery.replace(/[^a-z0-9]/g, '');

    // 1. Buscar por RUT
    for (const c of clientes) {
      if (c.rut) {
        const cleanRut = normalize(c.rut).replace(/[^a-z0-9]/g, '');
        if (cleanRut.length >= 7 && cleanSearchDigits.includes(cleanRut)) {
          return c;
        }
      }
    }

    // 2. Buscar por Nombre Completo
    for (const c of clientes) {
      const cleanNombre = normalize(c.nombre);
      if (cleanQuery.includes(cleanNombre)) {
        return c;
      }
    }

    // 3. Buscar por Nombre de Pila o Apellido (tokens >= 4 caracteres)
    for (const c of clientes) {
      const tokens = normalize(c.nombre).split(/\s+/);
      for (const token of tokens) {
        if (token.length >= 4 && cleanQuery.includes(token)) {
          return c;
        }
      }
    }

    return null;
  }

  obtenerFichaCompletaCliente(clienteId: string): {
    cliente: Cliente;
    proyectos: Array<{
      proyecto: Proyecto;
      actividades: Actividad[];
      porcentaje_avance: number;
      total_contratado: number;
      total_pagado: number;
      saldo_pendiente: number;
      fotos_avance: string[];
    }>;
  } | null {
    const cliente = this.getClienteById(clienteId);
    if (!cliente) return null;

    const proyectos = this.getProyectos().filter((p) => p.cliente_id === clienteId);
    const todasActividades = this.getItem<Actividad[]>(KEYS.ACTIVIDADES, INITIAL_ACTIVIDADES);
    const todosPagos = this.getItem<Pago[]>(KEYS.PAGOS, INITIAL_PAGOS);
    const todasBitacoras = this.getItem<BitacoraEntrada[]>(KEYS.BITACORA, []);

    const fotosPorDefecto = [
      'https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800&auto=format&fit=crop&q=80',
    ];

    const proyectosDetalle = proyectos.map((p) => {
      const acts = todasActividades.filter((a) => a.proyecto_id === p.id);
      const pagos = todosPagos.filter((pg) => pg.proyecto_id === p.id);
      const bitacoras = todasBitacoras.filter((b) => b.proyecto_id === p.id && b.foto_url);

      const totalPagado = pagos.reduce((sum, pg) => sum + pg.monto, 0);
      const totalContratado = p.monto_cotizado || 3500000;
      const saldoPendiente = Math.max(0, totalContratado - totalPagado);

      const porcentajeAvance =
        acts.length > 0
          ? Math.round(acts.reduce((sum, a) => sum + (a.porcentaje_avance || 0), 0) / acts.length)
          : 50;

      const fotos = bitacoras.map((b) => b.foto_url!).concat(fotosPorDefecto);

      return {
        proyecto: p,
        actividades: acts,
        porcentaje_avance: porcentajeAvance,
        total_contratado: totalContratado,
        total_pagado: totalPagado,
        saldo_pendiente: saldoPendiente,
        fotos_avance: Array.from(new Set(fotos)),
      };
    });

    return {
      cliente,
      proyectos: proyectosDetalle,
    };
  }

  // --- PROYECTOS ---
  getProyectos(): Proyecto[] {
    const proyectos = this.getItem<Proyecto[]>(KEYS.PROYECTOS, INITIAL_PROYECTOS);
    const clientes = this.getClientes();
    const usuarios = this.getUsuarios();
    const actividades = this.getItem<Actividad[]>(KEYS.ACTIVIDADES, INITIAL_ACTIVIDADES);
    const pagos = this.getItem<Pago[]>(KEYS.PAGOS, INITIAL_PAGOS);
    const imprevistos = this.getItem<Imprevisto[]>(KEYS.IMPREVISTOS, INITIAL_IMPREVISTOS);
    const materiales = this.getItem<MaterialProyecto[]>(KEYS.MATERIALES_PROYECTO, []);
    const bitacora = this.getItem<BitacoraEntrada[]>(KEYS.BITACORA, []);

    return proyectos.map((p) => {
      const projActs = actividades.filter((a) => a.proyecto_id === p.id);
      const projPagos = pagos.filter((pay) => pay.proyecto_id === p.id);
      const projImprevistos = imprevistos.filter((imp) => imp.proyecto_id === p.id);
      const projMateriales = materiales.filter((m) => m.proyecto_id === p.id);
      const projBitacora = bitacora.filter((b) => b.proyecto_id === p.id);
      const projTrabajadores = usuarios.filter((u) => (p.trabajadores_ids || []).includes(u.id));

      const total_pagado = projPagos.reduce((sum, item) => sum + Number(item.monto), 0);
      const total_imprevistos = projImprevistos.reduce((sum, item) => sum + Number(item.monto), 0);
      const total_materiales = projMateriales.reduce((sum, item) => sum + Number(item.subtotal || (item.cantidad * item.precio_unitario)), 0);
      const saldo_pendiente = Math.max(0, p.monto_cotizado - total_pagado);

      // Avance ponderado: promedio del porcentaje de sus actividades
      let porcentaje_avance_ponderado = 0;
      if (projActs.length > 0) {
        const sumAvance = projActs.reduce((acc, curr) => acc + Number(curr.porcentaje_avance), 0);
        porcentaje_avance_ponderado = Math.round(sumAvance / projActs.length);
      }

      return {
        ...p,
        cliente: clientes.find((c) => c.id === p.cliente_id),
        trabajadores: projTrabajadores,
        actividades: projActs,
        materiales: projMateriales,
        bitacora: projBitacora,
        pagos: projPagos,
        imprevistos: projImprevistos,
        total_pagado,
        total_imprevistos,
        total_materiales,
        saldo_pendiente,
        porcentaje_avance_ponderado,
      };
    });
  }

  getProyectoById(id: string): Proyecto | null {
    const proyectos = this.getProyectos();
    return proyectos.find((p) => p.id === id) || null;
  }

  createProyecto(
    data: Omit<Proyecto, 'id'>,
    actividadesIniciales?: Array<{ nombre: string; dias: number }>
  ): Proyecto {
    const proyectos = this.getItem<Proyecto[]>(KEYS.PROYECTOS, INITIAL_PROYECTOS);
    const newProjId = 'p-' + Date.now();
    const newProyecto: Proyecto = {
      ...data,
      id: newProjId,
      created_at: new Date().toISOString(),
    };
    proyectos.unshift(newProyecto);
    this.setItem(KEYS.PROYECTOS, proyectos);

    // Crear actividades iniciales si se pasaron
    if (actividadesIniciales && actividadesIniciales.length > 0) {
      const allActs = this.getItem<Actividad[]>(KEYS.ACTIVIDADES, INITIAL_ACTIVIDADES);
      let currentStartDate = new Date(data.fecha_inicio);

      actividadesIniciales.forEach((act, idx) => {
        const endDate = new Date(currentStartDate);
        endDate.setDate(endDate.getDate() + (act.dias || 7));

        allActs.push({
          id: `act-${newProjId}-${idx + 1}`,
          proyecto_id: newProjId,
          nombre: act.nombre,
          fecha_inicio: currentStartDate.toISOString().split('T')[0],
          fecha_termino: endDate.toISOString().split('T')[0],
          porcentaje_avance: 0,
          estado: 'pendiente',
          orden: idx + 1,
        });

        currentStartDate = new Date(endDate);
        currentStartDate.setDate(currentStartDate.getDate() + 1);
      });

      this.setItem(KEYS.ACTIVIDADES, allActs);
    }

    return newProyecto;
  }

  deleteProyecto(id: string): boolean {
    const proyectos = this.getItem<Proyecto[]>(KEYS.PROYECTOS, INITIAL_PROYECTOS);
    const filtered = proyectos.filter((p) => p.id !== id);
    this.setItem(KEYS.PROYECTOS, filtered);

    // Limpiar actividades, pagos e imprevistos asociados al proyecto
    const actividades = this.getItem<Actividad[]>(KEYS.ACTIVIDADES, INITIAL_ACTIVIDADES);
    this.setItem(
      KEYS.ACTIVIDADES,
      actividades.filter((a) => a.proyecto_id !== id)
    );

    const pagos = this.getItem<Pago[]>(KEYS.PAGOS, INITIAL_PAGOS);
    this.setItem(
      KEYS.PAGOS,
      pagos.filter((pay) => pay.proyecto_id !== id)
    );

    const imprevistos = this.getItem<Imprevisto[]>(KEYS.IMPREVISTOS, INITIAL_IMPREVISTOS);
    this.setItem(
      KEYS.IMPREVISTOS,
      imprevistos.filter((imp) => imp.proyecto_id !== id)
    );

    return true;
  }

  updateProyecto(id: string, data: Partial<Proyecto>): Proyecto | null {
    const proyectos = this.getItem<Proyecto[]>(KEYS.PROYECTOS, INITIAL_PROYECTOS);
    const index = proyectos.findIndex((p) => p.id === id);
    if (index === -1) return null;

    proyectos[index] = {
      ...proyectos[index],
      ...data,
    };
    this.setItem(KEYS.PROYECTOS, proyectos);
    return proyectos[index];
  }

  // --- MATERIALES DE PROYECTO ---
  getMaterialesProyecto(proyectoId: string): MaterialProyecto[] {
    const all = this.getItem<MaterialProyecto[]>(KEYS.MATERIALES_PROYECTO, []);
    return all.filter((m) => m.proyecto_id === proyectoId);
  }

  createMaterialProyecto(material: Omit<MaterialProyecto, 'id'>): MaterialProyecto {
    const all = this.getItem<MaterialProyecto[]>(KEYS.MATERIALES_PROYECTO, []);
    const newMat: MaterialProyecto = {
      ...material,
      id: 'mat-' + Date.now(),
      subtotal: material.subtotal || (material.cantidad * material.precio_unitario),
      created_at: new Date().toISOString(),
    };
    all.push(newMat);
    this.setItem(KEYS.MATERIALES_PROYECTO, all);
    return newMat;
  }

  deleteMaterialProyecto(id: string): boolean {
    const all = this.getItem<MaterialProyecto[]>(KEYS.MATERIALES_PROYECTO, []);
    this.setItem(KEYS.MATERIALES_PROYECTO, all.filter((m) => m.id !== id));
    return true;
  }

  updateMaterialProyecto(id: string, data: Partial<MaterialProyecto>): MaterialProyecto | null {
    const all = this.getItem<MaterialProyecto[]>(KEYS.MATERIALES_PROYECTO, []);
    const idx = all.findIndex((m) => m.id === id);
    if (idx === -1) return null;
    all[idx] = {
      ...all[idx],
      ...data,
      subtotal: (data.cantidad ?? all[idx].cantidad) * (data.precio_unitario ?? all[idx].precio_unitario),
    };
    this.setItem(KEYS.MATERIALES_PROYECTO, all);
    return all[idx];
  }

  // --- BITÁCORA Y FOTOS DE OBRA ---
  getBitacora(proyectoId: string): BitacoraEntrada[] {
    const all = this.getItem<BitacoraEntrada[]>(KEYS.BITACORA, []);
    return all
      .filter((b) => b.proyecto_id === proyectoId)
      .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
  }

  createBitacoraEntrada(entry: Omit<BitacoraEntrada, 'id'>): BitacoraEntrada {
    const all = this.getItem<BitacoraEntrada[]>(KEYS.BITACORA, []);
    const newEntry: BitacoraEntrada = {
      ...entry,
      id: 'bit-' + Date.now(),
      created_at: new Date().toISOString(),
    };
    all.unshift(newEntry);
    this.setItem(KEYS.BITACORA, all);
    return newEntry;
  }

  updateBitacoraEntrada(id: string, data: Partial<BitacoraEntrada>): BitacoraEntrada | null {
    const all = this.getItem<BitacoraEntrada[]>(KEYS.BITACORA, []);
    const index = all.findIndex((b) => b.id === id);
    if (index === -1) return null;
    all[index] = { ...all[index], ...data };
    this.setItem(KEYS.BITACORA, all);
    return all[index];
  }

  deleteBitacoraEntrada(id: string): boolean {
    const all = this.getItem<BitacoraEntrada[]>(KEYS.BITACORA, []);
    this.setItem(KEYS.BITACORA, all.filter((b) => b.id !== id));
    return true;
  }

  // --- ACTIVIDADES (CARTA GANTT) ---
  getActividades(proyectoId: string): Actividad[] {
    const all = this.getItem<Actividad[]>(KEYS.ACTIVIDADES, INITIAL_ACTIVIDADES);
    const usuarios = this.getUsuarios();
    return all
      .filter((a) => a.proyecto_id === proyectoId)
      .map((a) => ({
        ...a,
        responsable: usuarios.find((u) => u.id === a.responsable_id),
      }))
      .sort((a, b) => a.orden - b.orden);
  }

  createActividad(actividad: Omit<Actividad, 'id'>): Actividad {
    const all = this.getItem<Actividad[]>(KEYS.ACTIVIDADES, INITIAL_ACTIVIDADES);
    const newAct: Actividad = {
      ...actividad,
      id: 'act-' + Date.now(),
      created_at: new Date().toISOString(),
    };
    all.push(newAct);
    this.setItem(KEYS.ACTIVIDADES, all);
    return newAct;
  }

  updateActividad(id: string, updates: Partial<Actividad>): Actividad | null {
    const all = this.getItem<Actividad[]>(KEYS.ACTIVIDADES, INITIAL_ACTIVIDADES);
    const index = all.findIndex((a) => a.id === id);
    if (index === -1) return null;

    const updated = { ...all[index], ...updates, updated_at: new Date().toISOString() };
    all[index] = updated;
    this.setItem(KEYS.ACTIVIDADES, all);
    return updated;
  }

  deleteActividad(id: string): boolean {
    const all = this.getItem<Actividad[]>(KEYS.ACTIVIDADES, INITIAL_ACTIVIDADES);
    this.setItem(KEYS.ACTIVIDADES, all.filter((a) => a.id !== id));
    return true;
  }

  // --- PAGOS & FINANZAS ---
  getPagos(proyectoId: string): Pago[] {
    const all = this.getItem<Pago[]>(KEYS.PAGOS, INITIAL_PAGOS);
    return all.filter((p) => p.proyecto_id === proyectoId);
  }

  createPago(pago: Omit<Pago, 'id'>): Pago {
    const all = this.getItem<Pago[]>(KEYS.PAGOS, INITIAL_PAGOS);
    const newPago: Pago = {
      ...pago,
      id: 'pay-' + Date.now(),
      created_at: new Date().toISOString(),
    };
    all.unshift(newPago);
    this.setItem(KEYS.PAGOS, all);
    return newPago;
  }

  updatePago(id: string, data: Partial<Pago>): Pago | null {
    const all = this.getItem<Pago[]>(KEYS.PAGOS, INITIAL_PAGOS);
    const index = all.findIndex((p) => p.id === id);
    if (index === -1) return null;
    all[index] = { ...all[index], ...data };
    this.setItem(KEYS.PAGOS, all);
    return all[index];
  }

  deletePago(id: string): boolean {
    const all = this.getItem<Pago[]>(KEYS.PAGOS, INITIAL_PAGOS);
    this.setItem(KEYS.PAGOS, all.filter((p) => p.id !== id));
    return true;
  }

  // --- IMPREVISTOS ---
  getImprevistos(proyectoId: string): Imprevisto[] {
    const all = this.getItem<Imprevisto[]>(KEYS.IMPREVISTOS, INITIAL_IMPREVISTOS);
    const acts = this.getItem<Actividad[]>(KEYS.ACTIVIDADES, INITIAL_ACTIVIDADES);
    return all
      .filter((i) => i.proyecto_id === proyectoId)
      .map((i) => ({
        ...i,
        actividad: acts.find((a) => a.id === i.actividad_id),
      }));
  }

  createImprevisto(imprevisto: Omit<Imprevisto, 'id'>): Imprevisto {
    const all = this.getItem<Imprevisto[]>(KEYS.IMPREVISTOS, INITIAL_IMPREVISTOS);
    const newImp: Imprevisto = {
      ...imprevisto,
      id: 'imp-' + Date.now(),
      created_at: new Date().toISOString(),
    };
    all.unshift(newImp);
    this.setItem(KEYS.IMPREVISTOS, all);
    return newImp;
  }

  updateImprevisto(id: string, data: Partial<Imprevisto>): Imprevisto | null {
    const all = this.getItem<Imprevisto[]>(KEYS.IMPREVISTOS, INITIAL_IMPREVISTOS);
    const index = all.findIndex((i) => i.id === id);
    if (index === -1) return null;
    all[index] = { ...all[index], ...data };
    this.setItem(KEYS.IMPREVISTOS, all);
    return all[index];
  }

  deleteImprevisto(id: string): boolean {
    const all = this.getItem<Imprevisto[]>(KEYS.IMPREVISTOS, INITIAL_IMPREVISTOS);
    this.setItem(KEYS.IMPREVISTOS, all.filter((i) => i.id !== id));
    return true;
  }

  // --- BANDEJA DE REPORTES WHATSAPP ---
  getReportes(): ReporteWhatsApp[] {
    const all = this.getItem<ReporteWhatsApp[]>(KEYS.REPORTES, INITIAL_REPORTES);
    const proyectos = this.getProyectos();
    const usuarios = this.getUsuarios();

    return all.map((r) => ({
      ...r,
      proyecto: proyectos.find((p) => p.id === r.proyecto_id),
      usuario: usuarios.find((u) => u.id === r.usuario_id),
    }));
  }

  createReporte(reporte: Omit<ReporteWhatsApp, 'id'>): ReporteWhatsApp {
    const all = this.getItem<ReporteWhatsApp[]>(KEYS.REPORTES, INITIAL_REPORTES);
    const newRep: ReporteWhatsApp = {
      ...reporte,
      id: 'rep-' + Date.now(),
      created_at: new Date().toISOString(),
    };
    all.unshift(newRep);
    this.setItem(KEYS.REPORTES, all);
    return newRep;
  }

  aprobarReporte(reporteId: string, customData?: { avance_porcentaje?: number; imprevisto_monto?: number; imprevisto_descripcion?: string }): boolean {
    const reportes = this.getItem<ReporteWhatsApp[]>(KEYS.REPORTES, INITIAL_REPORTES);
    const reporte = reportes.find((r) => r.id === reporteId);
    if (!reporte) return false;

    // Marcar reporte como aprobado
    reporte.estado = 'aprobado';
    this.setItem(KEYS.REPORTES, reportes);

    const extraccion = reporte.extraccion_ia;
    const finalAvance = customData?.avance_porcentaje !== undefined ? customData.avance_porcentaje : extraccion.avance_porcentaje;
    const finalImpMonto = customData?.imprevisto_monto !== undefined ? customData.imprevisto_monto : extraccion.imprevisto_monto_estimado;
    const finalImpDesc = customData?.imprevisto_descripcion !== undefined ? customData.imprevisto_descripcion : extraccion.imprevisto_descripcion;

    // 1. Si detectó actividad, actualizar su porcentaje de avance en la Gantt
    if (reporte.proyecto_id && (extraccion.actividad_detectada || finalAvance !== undefined)) {
      const actividades = this.getItem<Actividad[]>(KEYS.ACTIVIDADES, INITIAL_ACTIVIDADES);
      const act = actividades.find(
        (a) =>
          a.proyecto_id === reporte.proyecto_id &&
          (a.nombre.toLowerCase().includes((extraccion.actividad_detectada || '').toLowerCase()) ||
            (extraccion.actividad_detectada || '').toLowerCase().includes(a.nombre.toLowerCase()))
      );

      if (act && finalAvance !== undefined && finalAvance !== null) {
        act.porcentaje_avance = finalAvance;
        act.estado = finalAvance === 100 ? 'terminada' : (finalAvance > 0 ? 'en_curso' : 'pendiente');
        this.setItem(KEYS.ACTIVIDADES, actividades);
      }
    }

    // 2. Si tiene imprevisto, agregarlo a la tabla de imprevistos del proyecto
    if (reporte.proyecto_id && (extraccion.tiene_imprevisto || (finalImpMonto && finalImpMonto > 0))) {
      this.createImprevisto({
        proyecto_id: reporte.proyecto_id,
        descripcion: finalImpDesc || 'Imprevisto reportado por WhatsApp',
        monto: Number(finalImpMonto) || 0,
        fecha: new Date().toISOString().split('T')[0],
        origen: 'whatsapp_ia',
      });
    }

    return true;
  }

  rechazarReporte(reporteId: string): boolean {
    const reportes = this.getItem<ReporteWhatsApp[]>(KEYS.REPORTES, INITIAL_REPORTES);
    const reporte = reportes.find((r) => r.id === reporteId);
    if (!reporte) return false;

    reporte.estado = 'rechazado';
    this.setItem(KEYS.REPORTES, reportes);
    return true;
  }

  // --- COTIZADOR INTELIGENTE & RADAR DE PRECIOS DE MATERIALES (IA) ---
  getCotizaciones(): CotizacionEstimacion[] {
    return this.getItem<CotizacionEstimacion[]>(KEYS.COTIZACIONES, INITIAL_COTIZACIONES);
  }

  getCotizacionById(id: string): CotizacionEstimacion | null {
    const list = this.getCotizaciones();
    return list.find((c) => c.id === id) || null;
  }

  saveCotizacion(cotizacion: CotizacionEstimacion): CotizacionEstimacion {
    const list = this.getCotizaciones();
    const index = list.findIndex((c) => c.id === cotizacion.id);
    if (index >= 0) {
      list[index] = cotizacion;
    } else {
      list.unshift(cotizacion);
    }
    this.setItem(KEYS.COTIZACIONES, list);
    return cotizacion;
  }

  deleteCotizacion(id: string): boolean {
    let list = this.getCotizaciones();
    list = list.filter((c) => c.id !== id);
    this.setItem(KEYS.COTIZACIONES, list);
    return true;
  }

  getCatalogoMateriales() {
    return CATALOGO_MATERIALES_CHILE;
  }

  crearProyectoDesdeCotizacion(
    cotizacion: CotizacionEstimacion,
    clienteId?: string,
    fechaInicio?: string
  ): Proyecto {
    const defaultDate = fechaInicio || new Date().toISOString().split('T')[0];
    const clientes = this.getClientes();
    const targetClienteId = clienteId || (clientes[0]?.id ?? 'c1');

    // Calcular fecha de término estimada sumando los días hábiles/estimados
    const startDate = new Date(defaultDate);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + (cotizacion.duracion_dias_estimada || 20));

    const actividadesIniciales = cotizacion.actividades_gantt && cotizacion.actividades_gantt.length > 0
      ? cotizacion.actividades_gantt.map((act) => ({
          nombre: act.nombre,
          dias: act.dias || 4,
        }))
      : [
          { nombre: 'Instalación de faenas y trazado', dias: 3 },
          { nombre: 'Ejecución de obra gruesa', dias: 7 },
          { nombre: 'Instalaciones y techumbre', dias: 5 },
          { nombre: 'Terminaciones y entrega', dias: 4 },
        ];

    const nuevoProyecto = this.createProyecto(
      {
        empresa_id: '11111111-1111-1111-1111-111111111111',
        cliente_id: targetClienteId,
        nombre: cotizacion.titulo_proyecto,
        descripcion: `${cotizacion.resumen_ejecutivo}\n(Creado automáticamente desde Cotizador IA ObraTrack)`,
        fecha_inicio: defaultDate,
        fecha_termino_estimada: endDate.toISOString().split('T')[0],
        estado: 'activo',
        monto_cotizado: cotizacion.estructura_financiera.precio_sugerido_neto,
      },
      actividadesIniciales
    );

    return nuevoProyecto;
  }

  // --- AGENDA DE VISITAS, HITOS Y EVENTOS (CREADOS POR ASISTENTE IA O MANUAL) ---
  getEventosAgenda(): EventoAgenda[] {
    return this.getItem<EventoAgenda[]>(KEYS.AGENDA, INITIAL_AGENDA);
  }

  saveEventoAgenda(
    evento: Omit<EventoAgenda, 'id' | 'created_at'> & { id?: string }
  ): EventoAgenda {
    const list = this.getEventosAgenda();
    if (evento.id) {
      const idx = list.findIndex((e) => e.id === evento.id);
      if (idx >= 0) {
        list[idx] = {
          ...list[idx],
          ...evento,
        } as EventoAgenda;
        this.setItem(KEYS.AGENDA, list);
        return list[idx];
      }
    }

    const nuevo: EventoAgenda = {
      ...evento,
      id: 'evt-' + Date.now(),
      created_at: new Date().toISOString(),
    };
    list.unshift(nuevo);
    this.setItem(KEYS.AGENDA, list);
    return nuevo;
  }

  deleteEventoAgenda(id: string): boolean {
    let list = this.getEventosAgenda();
    list = list.filter((e) => e.id !== id);
    this.setItem(KEYS.AGENDA, list);
    return true;
  }

  toggleEventoAgenda(id: string): boolean {
    const list = this.getEventosAgenda();
    const item = list.find((e) => e.id === id);
    if (!item) return false;
    item.completado = !item.completado;
    this.setItem(KEYS.AGENDA, list);
    return true;
  }

  // --- MÉTODOS DE CONTROL Y EJECUCIÓN AUTÓNOMA DESDE EL ASISTENTE IA ---

  // 1. PROYECTOS (CRUD)
  crearProyectoDesdeIA(datos: {
    nombre: string;
    cliente_nombre?: string;
    cliente_telefono?: string;
    comuna?: string;
    direccion?: string;
    monto?: number;
    dias?: number;
    descripcion?: string;
    partidas?: string[];
  }): Proyecto {
    const clientes = this.getClientes();
    let clienteId = clientes[0]?.id || 'c1';

    if (datos.cliente_nombre && datos.cliente_nombre.trim() !== '') {
      const match = clientes.find((c) =>
        c.nombre.toLowerCase().includes(datos.cliente_nombre!.toLowerCase())
      );
      if (match) {
        clienteId = match.id;
      } else {
        const nuevoCliente = this.createCliente({
          empresa_id: '11111111-1111-1111-1111-111111111111',
          nombre: datos.cliente_nombre,
          telefono: datos.cliente_telefono || '+56 9 1234 5678',
          direccion: datos.comuna || 'Santiago, Chile',
        });
        clienteId = nuevoCliente.id;
      }
    }

    const fechaInicio = new Date().toISOString().split('T')[0];
    const duracion = Number(datos.dias) || 20;
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + duracion);

    const actividades =
      datos.partidas && datos.partidas.length > 0
        ? datos.partidas.map((p, idx) => ({ nombre: p, dias: Math.max(2, Math.round(duracion / datos.partidas!.length)) }))
        : [
            { nombre: 'Instalación de faenas y trazado', dias: 3 },
            { nombre: 'Obra gruesa y fundaciones', dias: 8 },
            { nombre: 'Instalaciones y terminaciones', dias: 6 },
            { nombre: 'Recepción conforme y entrega', dias: 3 },
          ];

    return this.createProyecto(
      {
        empresa_id: '11111111-1111-1111-1111-111111111111',
        cliente_id: clienteId,
        nombre: datos.nombre,
        descripcion: datos.descripcion || `Obra gestionada automáticamente por el Copiloto IA de ObraTrack.`,
        comuna: datos.comuna || 'Santiago, Chile',
        direccion: datos.direccion || datos.comuna || 'Dirección de obra',
        fecha_inicio: fechaInicio,
        fecha_termino_estimada: endDate.toISOString().split('T')[0],
        estado: 'activo',
        monto_cotizado: Number(datos.monto) || 3500000,
      },
      actividades
    );
  }

  actualizarProyectoDesdeIA(datos: {
    proyecto_id?: string;
    proyecto_nombre?: string;
    nuevo_nombre?: string;
    estado?: 'activo' | 'pausado' | 'terminado' | 'cancelado';
    monto?: number;
    comuna?: string;
    direccion?: string;
    descripcion?: string;
    fecha_termino_estimada?: string;
  }): Proyecto | null {
    const proyectos = this.getProyectos();
    const proj = proyectos.find(
      (p) =>
        (datos.proyecto_id && p.id === datos.proyecto_id) ||
        (datos.proyecto_nombre && p.nombre.toLowerCase().includes(datos.proyecto_nombre.toLowerCase()))
    );
    if (!proj) return null;

    const updates: Partial<Proyecto> = {};
    if (datos.nuevo_nombre) updates.nombre = datos.nuevo_nombre;
    if (datos.estado) updates.estado = datos.estado;
    if (datos.monto !== undefined) updates.monto_cotizado = Number(datos.monto);
    if (datos.comuna) updates.comuna = datos.comuna;
    if (datos.direccion) updates.direccion = datos.direccion;
    if (datos.descripcion) updates.descripcion = datos.descripcion;
    if (datos.fecha_termino_estimada) updates.fecha_termino_estimada = datos.fecha_termino_estimada;

    return this.updateProyecto(proj.id, updates);
  }

  eliminarProyectoDesdeIA(datos: { proyecto_id?: string; proyecto_nombre?: string }): { success: boolean; nombre?: string } {
    const proyectos = this.getProyectos();
    const proj = proyectos.find(
      (p) =>
        (datos.proyecto_id && p.id === datos.proyecto_id) ||
        (datos.proyecto_nombre && p.nombre.toLowerCase().includes(datos.proyecto_nombre.toLowerCase()))
    );
    if (!proj) return { success: false };
    const ok = this.deleteProyecto(proj.id);
    return { success: ok, nombre: proj.nombre };
  }

  // 2. CLIENTES (CRUD)
  crearClienteDesdeIA(datos: {
    nombre: string;
    rut?: string;
    telefono?: string;
    email?: string;
    direccion?: string;
  }): Cliente {
    return this.createCliente({
      empresa_id: '11111111-1111-1111-1111-111111111111',
      nombre: datos.nombre,
      rut: datos.rut || '',
      telefono: datos.telefono || '+56 9 1234 5678',
      email: datos.email || `${datos.nombre.toLowerCase().replace(/\s+/g, '')}@gmail.com`,
      direccion: datos.direccion || 'Santiago, Chile',
    });
  }

  actualizarClienteDesdeIA(datos: {
    cliente_id?: string;
    cliente_nombre?: string;
    nuevo_nombre?: string;
    rut?: string;
    telefono?: string;
    email?: string;
    direccion?: string;
  }): Cliente | null {
    const clientes = this.getClientes();
    const target = clientes.find(
      (c) =>
        (datos.cliente_id && c.id === datos.cliente_id) ||
        (datos.cliente_nombre && c.nombre.toLowerCase().includes(datos.cliente_nombre.toLowerCase()))
    );
    if (!target) return null;

    const updates: Partial<Cliente> = {};
    if (datos.nuevo_nombre) updates.nombre = datos.nuevo_nombre;
    if (datos.rut) updates.rut = datos.rut;
    if (datos.telefono) updates.telefono = datos.telefono;
    if (datos.email) updates.email = datos.email;
    if (datos.direccion) updates.direccion = datos.direccion;

    return this.updateCliente(target.id, updates);
  }

  eliminarClienteDesdeIA(datos: { cliente_id?: string; cliente_nombre?: string }): { success: boolean; nombre?: string } {
    const clientes = this.getClientes();
    const target = clientes.find(
      (c) =>
        (datos.cliente_id && c.id === datos.cliente_id) ||
        (datos.cliente_nombre && c.nombre.toLowerCase().includes(datos.cliente_nombre.toLowerCase()))
    );
    if (!target) return { success: false };
    const ok = this.deleteCliente(target.id);
    return { success: ok, nombre: target.nombre };
  }

  // 3. TRABAJADORES Y CUADRILLA (CRUD + Asignaciones)
  agregarTrabajadorDesdeIA(datos: {
    nombre: string;
    rol?: string;
    telefono?: string;
    email?: string;
  }): Usuario {
    let rolNormalizado: UserRole = 'terreno';
    const r = (datos.rol || '').toLowerCase();
    if (r.includes('admin') || r.includes('gerente') || r.includes('dueño')) rolNormalizado = 'admin';
    else if (r.includes('super') || r.includes('capataz') || r.includes('jefe')) rolNormalizado = 'supervisor';

    const cleanEmail =
      datos.email ||
      `${datos.nombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '')}@obratrack.cl`;

    return this.createUsuario({
      empresa_id: '11111111-1111-1111-1111-111111111111',
      nombre: datos.nombre,
      rol: rolNormalizado,
      telefono_whatsapp: datos.telefono || '+56 9 8765 4321',
      email: cleanEmail,
    });
  }

  actualizarTrabajadorDesdeIA(datos: {
    trabajador_id?: string;
    trabajador_nombre?: string;
    nuevo_nombre?: string;
    rol?: string;
    telefono?: string;
    email?: string;
  }): Usuario | null {
    const usuarios = this.getUsuarios();
    const target = usuarios.find(
      (u) =>
        (datos.trabajador_id && u.id === datos.trabajador_id) ||
        (datos.trabajador_nombre && u.nombre.toLowerCase().includes(datos.trabajador_nombre.toLowerCase()))
    );
    if (!target) return null;

    const updates: Partial<Usuario> = {};
    if (datos.nuevo_nombre) updates.nombre = datos.nuevo_nombre;
    if (datos.telefono) updates.telefono_whatsapp = datos.telefono;
    if (datos.email) updates.email = datos.email;
    if (datos.rol) {
      const r = datos.rol.toLowerCase();
      if (r.includes('admin') || r.includes('gerente')) updates.rol = 'admin';
      else if (r.includes('super') || r.includes('capataz') || r.includes('jefe')) updates.rol = 'supervisor';
      else updates.rol = 'terreno';
    }

    return this.updateUsuario(target.id, updates);
  }

  eliminarTrabajadorDesdeIA(datos: { trabajador_id?: string; trabajador_nombre?: string }): { success: boolean; nombre?: string } {
    const usuarios = this.getUsuarios();
    const target = usuarios.find(
      (u) =>
        (datos.trabajador_id && u.id === datos.trabajador_id) ||
        (datos.trabajador_nombre && u.nombre.toLowerCase().includes(datos.trabajador_nombre.toLowerCase()))
    );
    if (!target) return { success: false };
    const ok = this.deleteUsuario(target.id);
    return { success: ok, nombre: target.nombre };
  }

  asignarTrabajadorAProyecto(trabajadorNombre: string, proyectoNombre: string): boolean {
    const proyectos = this.getProyectos();
    const usuarios = this.getUsuarios();

    const proj = proyectos.find((p) =>
      p.nombre.toLowerCase().includes(proyectoNombre.toLowerCase())
    );
    const user = usuarios.find((u) =>
      u.nombre.toLowerCase().includes(trabajadorNombre.toLowerCase())
    );

    if (!proj || !user) return false;

    const list = this.getItem<Proyecto[]>(KEYS.PROYECTOS, INITIAL_PROYECTOS);
    const target = list.find((p) => p.id === proj.id);
    if (!target) return false;

    if (!target.trabajadores_ids) target.trabajadores_ids = [];
    if (!target.trabajadores_ids.includes(user.id)) {
      target.trabajadores_ids.push(user.id);
      this.setItem(KEYS.PROYECTOS, list);
    }
    return true;
  }

  desasignarTrabajadorDeProyecto(trabajadorNombre: string, proyectoNombre: string): boolean {
    const proyectos = this.getProyectos();
    const usuarios = this.getUsuarios();

    const proj = proyectos.find((p) =>
      p.nombre.toLowerCase().includes(proyectoNombre.toLowerCase())
    );
    const user = usuarios.find((u) =>
      u.nombre.toLowerCase().includes(trabajadorNombre.toLowerCase())
    );

    if (!proj || !user) return false;

    const list = this.getItem<Proyecto[]>(KEYS.PROYECTOS, INITIAL_PROYECTOS);
    const target = list.find((p) => p.id === proj.id);
    if (!target || !target.trabajadores_ids) return false;

    target.trabajadores_ids = target.trabajadores_ids.filter((id) => id !== user.id);
    this.setItem(KEYS.PROYECTOS, list);
    return true;
  }

  // 4. ACTIVIDADES / CARTA GANTT (CRUD)
  crearActividadDesdeIA(datos: {
    proyecto_id?: string;
    proyecto_nombre?: string;
    nombre: string;
    dias?: number;
    fecha_inicio?: string;
    fecha_termino?: string;
    responsable_nombre?: string;
  }): Actividad | null {
    const proyectos = this.getProyectos();
    const proj = proyectos.find(
      (p) =>
        (datos.proyecto_id && p.id === datos.proyecto_id) ||
        (datos.proyecto_nombre && p.nombre.toLowerCase().includes(datos.proyecto_nombre.toLowerCase()))
    ) || proyectos[0];

    if (!proj) return null;

    let respId: string | undefined = undefined;
    if (datos.responsable_nombre) {
      const u = this.getUsuarios().find((usr) =>
        usr.nombre.toLowerCase().includes(datos.responsable_nombre!.toLowerCase())
      );
      if (u) respId = u.id;
    }

    const start = datos.fecha_inicio || new Date().toISOString().split('T')[0];
    let end = datos.fecha_termino;
    if (!end) {
      const d = new Date(start);
      d.setDate(d.getDate() + (Number(datos.dias) || 5));
      end = d.toISOString().split('T')[0];
    }

    const currentActs = this.getActividades(proj.id);

    return this.createActividad({
      proyecto_id: proj.id,
      nombre: datos.nombre,
      fecha_inicio: start,
      fecha_termino: end,
      porcentaje_avance: 0,
      estado: 'pendiente',
      orden: currentActs.length + 1,
      responsable_id: respId,
    });
  }

  actualizarActividadDesdeIA(datos: {
    actividad_id?: string;
    actividad_nombre?: string;
    proyecto_nombre?: string;
    nuevo_nombre?: string;
    porcentaje_avance?: number;
    estado?: 'pendiente' | 'en_curso' | 'terminada';
    fecha_inicio?: string;
    fecha_termino?: string;
  }): Actividad | null {
    const allActs = this.getItem<Actividad[]>(KEYS.ACTIVIDADES, INITIAL_ACTIVIDADES);
    let target = allActs.find((a) => datos.actividad_id && a.id === datos.actividad_id);

    if (!target && datos.actividad_nombre) {
      target = allActs.find((a) =>
        a.nombre.toLowerCase().includes(datos.actividad_nombre!.toLowerCase())
      );
    }

    if (!target) return null;

    const updates: Partial<Actividad> = {};
    if (datos.nuevo_nombre) updates.nombre = datos.nuevo_nombre;
    if (datos.porcentaje_avance !== undefined) {
      const av = Math.min(100, Math.max(0, Number(datos.porcentaje_avance)));
      updates.porcentaje_avance = av;
      updates.estado = av === 100 ? 'terminada' : (av > 0 ? 'en_curso' : 'pendiente');
    }
    if (datos.estado) updates.estado = datos.estado;
    if (datos.fecha_inicio) updates.fecha_inicio = datos.fecha_inicio;
    if (datos.fecha_termino) updates.fecha_termino = datos.fecha_termino;

    return this.updateActividad(target.id, updates);
  }

  eliminarActividadDesdeIA(datos: { actividad_id?: string; actividad_nombre?: string; proyecto_nombre?: string }): { success: boolean; nombre?: string } {
    const allActs = this.getItem<Actividad[]>(KEYS.ACTIVIDADES, INITIAL_ACTIVIDADES);
    let target = allActs.find((a) => datos.actividad_id && a.id === datos.actividad_id);

    if (!target && datos.actividad_nombre) {
      target = allActs.find((a) =>
        a.nombre.toLowerCase().includes(datos.actividad_nombre!.toLowerCase())
      );
    }

    if (!target) return { success: false };
    const ok = this.deleteActividad(target.id);
    return { success: ok, nombre: target.nombre };
  }

  // 5. FINANZAS: PAGOS & COBROS (CRUD)
  crearPagoDesdeIA(datos: {
    proyecto_id?: string;
    proyecto_nombre?: string;
    monto: number;
    metodo?: 'transferencia' | 'efectivo' | 'cheque';
    estado?: 'pendiente' | 'pagado';
    nota?: string;
    fecha?: string;
  }): Pago | null {
    const proyectos = this.getProyectos();
    const proj = proyectos.find(
      (p) =>
        (datos.proyecto_id && p.id === datos.proyecto_id) ||
        (datos.proyecto_nombre && p.nombre.toLowerCase().includes(datos.proyecto_nombre.toLowerCase()))
    ) || proyectos[0];

    if (!proj) return null;

    return this.createPago({
      proyecto_id: proj.id,
      monto: Number(datos.monto) || 100000,
      metodo: datos.metodo || 'transferencia',
      estado: datos.estado || 'pagado',
      nota: datos.nota || 'Cobro registrado por Copiloto IA',
      fecha: datos.fecha || new Date().toISOString().split('T')[0],
    });
  }

  actualizarPagoDesdeIA(datos: {
    pago_id?: string;
    proyecto_nombre?: string;
    monto?: number;
    estado?: 'pendiente' | 'pagado';
    metodo?: 'transferencia' | 'efectivo' | 'cheque';
    nota?: string;
  }): Pago | null {
    const allPagos = this.getItem<Pago[]>(KEYS.PAGOS, INITIAL_PAGOS);
    let target = allPagos.find((p) => datos.pago_id && p.id === datos.pago_id);

    if (!target && datos.proyecto_nombre) {
      const proj = this.getProyectos().find((p) => p.nombre.toLowerCase().includes(datos.proyecto_nombre!.toLowerCase()));
      if (proj) {
        target = allPagos.find((p) => p.proyecto_id === proj.id);
      }
    }

    if (!target) return null;

    const updates: Partial<Pago> = {};
    if (datos.monto !== undefined) updates.monto = Number(datos.monto);
    if (datos.estado) updates.estado = datos.estado;
    if (datos.metodo) updates.metodo = datos.metodo;
    if (datos.nota) updates.nota = datos.nota;

    return this.updatePago(target.id, updates);
  }

  eliminarPagoDesdeIA(datos: { pago_id?: string; proyecto_nombre?: string }): { success: boolean; id?: string } {
    const allPagos = this.getItem<Pago[]>(KEYS.PAGOS, INITIAL_PAGOS);
    let target = allPagos.find((p) => datos.pago_id && p.id === datos.pago_id);

    if (!target && datos.proyecto_nombre) {
      const proj = this.getProyectos().find((p) => p.nombre.toLowerCase().includes(datos.proyecto_nombre!.toLowerCase()));
      if (proj) {
        target = allPagos.find((p) => p.proyecto_id === proj.id);
      }
    }

    if (!target) return { success: false };
    const ok = this.deletePago(target.id);
    return { success: ok, id: target.id };
  }

  // 6. FINANZAS: IMPREVISTOS (CRUD)
  crearImprevistoDesdeIA(datos: {
    proyecto_id?: string;
    proyecto_nombre?: string;
    descripcion: string;
    monto: number;
    fecha?: string;
  }): Imprevisto | null {
    const proyectos = this.getProyectos();
    const proj = proyectos.find(
      (p) =>
        (datos.proyecto_id && p.id === datos.proyecto_id) ||
        (datos.proyecto_nombre && p.nombre.toLowerCase().includes(datos.proyecto_nombre.toLowerCase()))
    ) || proyectos[0];

    if (!proj) return null;

    return this.createImprevisto({
      proyecto_id: proj.id,
      descripcion: datos.descripcion,
      monto: Number(datos.monto) || 50000,
      fecha: datos.fecha || new Date().toISOString().split('T')[0],
      origen: 'manual',
    });
  }

  actualizarImprevistoDesdeIA(datos: {
    imprevisto_id?: string;
    descripcion?: string;
    monto?: number;
  }): Imprevisto | null {
    const all = this.getItem<Imprevisto[]>(KEYS.IMPREVISTOS, INITIAL_IMPREVISTOS);
    const target = all.find((i) => datos.imprevisto_id && i.id === datos.imprevisto_id);
    if (!target) return null;

    const updates: Partial<Imprevisto> = {};
    if (datos.descripcion) updates.descripcion = datos.descripcion;
    if (datos.monto !== undefined) updates.monto = Number(datos.monto);

    return this.updateImprevisto(target.id, updates);
  }

  eliminarImprevistoDesdeIA(datos: { imprevisto_id?: string; descripcion?: string }): { success: boolean; id?: string } {
    const all = this.getItem<Imprevisto[]>(KEYS.IMPREVISTOS, INITIAL_IMPREVISTOS);
    let target = all.find((i) => datos.imprevisto_id && i.id === datos.imprevisto_id);

    if (!target && datos.descripcion) {
      target = all.find((i) => i.descripcion.toLowerCase().includes(datos.descripcion!.toLowerCase()));
    }

    if (!target) return { success: false };
    const ok = this.deleteImprevisto(target.id);
    return { success: ok, id: target.id };
  }

  // 7. MATERIALES DE OBRA (CRUD)
  crearMaterialDesdeIA(datos: {
    proyecto_id?: string;
    proyecto_nombre?: string;
    nombre: string;
    cantidad: number;
    unidad?: string;
    precio_unitario: number;
    categoria?: string;
    proveedor?: string;
  }): MaterialProyecto | null {
    const proyectos = this.getProyectos();
    const proj = proyectos.find(
      (p) =>
        (datos.proyecto_id && p.id === datos.proyecto_id) ||
        (datos.proyecto_nombre && p.nombre.toLowerCase().includes(datos.proyecto_nombre.toLowerCase()))
    ) || proyectos[0];

    if (!proj) return null;

    return this.createMaterialProyecto({
      proyecto_id: proj.id,
      nombre: datos.nombre,
      cantidad: Number(datos.cantidad) || 1,
      unidad: datos.unidad || 'unidad',
      precio_unitario: Number(datos.precio_unitario) || 1000,
      subtotal: (Number(datos.cantidad) || 1) * (Number(datos.precio_unitario) || 1000),
      categoria: datos.categoria || 'obra_gruesa',
      proveedor: datos.proveedor || 'Construmart',
    });
  }

  eliminarMaterialDesdeIA(datos: { material_id?: string; material_nombre?: string; proyecto_nombre?: string }): { success: boolean; nombre?: string } {
    const all = this.getItem<MaterialProyecto[]>(KEYS.MATERIALES_PROYECTO, []);
    let target = all.find((m) => datos.material_id && m.id === datos.material_id);

    if (!target && datos.material_nombre) {
      target = all.find((m) => m.nombre.toLowerCase().includes(datos.material_nombre!.toLowerCase()));
    }

    if (!target) return { success: false };
    const ok = this.deleteMaterialProyecto(target.id);
    return { success: ok, nombre: target.nombre };
  }

  // 8. BITÁCORA DE FAENA (CRUD)
  crearBitacoraDesdeIA(datos: {
    proyecto_id?: string;
    proyecto_nombre?: string;
    descripcion: string;
    autor?: string;
    foto_url?: string;
  }): BitacoraEntrada | null {
    const proyectos = this.getProyectos();
    const proj = proyectos.find(
      (p) =>
        (datos.proyecto_id && p.id === datos.proyecto_id) ||
        (datos.proyecto_nombre && p.nombre.toLowerCase().includes(datos.proyecto_nombre.toLowerCase()))
    ) || proyectos[0];

    if (!proj) return null;

    return this.createBitacoraEntrada({
      proyecto_id: proj.id,
      fecha: new Date().toISOString().split('T')[0],
      titulo: 'Nota de Faena IA',
      nota: datos.descripcion,
      autor_nombre: datos.autor || 'Copiloto Obrero IA',
      tipo: 'avance',
      foto_url: datos.foto_url || 'https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?w=800&auto=format&fit=crop&q=80',
    });
  }

  eliminarBitacoraDesdeIA(datos: { bitacora_id?: string }): boolean {
    if (!datos.bitacora_id) return false;
    return this.deleteBitacoraEntrada(datos.bitacora_id);
  }

  // 9. AGENDA DE EVENTOS Y VISITAS (CRUD)
  agendarEventoDesdeIA(datos: {
    titulo: string;
    tipo?: 'visita_terreno' | 'vaciado_hormigon' | 'entrega_material' | 'reunion_cliente';
    fecha?: string;
    hora?: string;
    comuna_lugar?: string;
    descripcion?: string;
    proyecto_nombre?: string;
    cliente_nombre?: string;
  }): EventoAgenda {
    return this.saveEventoAgenda({
      titulo: datos.titulo || 'Visita a Terreno',
      tipo: datos.tipo || 'visita_terreno',
      fecha: datos.fecha || new Date(Date.now() + 86400000).toISOString().split('T')[0],
      hora: datos.hora || '10:00',
      comuna_lugar: datos.comuna_lugar || 'Santiago, Chile',
      descripcion: datos.descripcion || 'Evento agendado por Copiloto IA',
      proyecto_nombre: datos.proyecto_nombre,
      cliente_nombre: datos.cliente_nombre,
      completado: false,
      origen: 'asistente_ia',
    });
  }

  actualizarEventoDesdeIA(datos: {
    evento_id?: string;
    titulo_busqueda?: string;
    nuevo_titulo?: string;
    fecha?: string;
    hora?: string;
    comuna_lugar?: string;
    descripcion?: string;
    completado?: boolean;
  }): EventoAgenda | null {
    const list = this.getEventosAgenda();
    let target = list.find((e) => datos.evento_id && e.id === datos.evento_id);

    if (!target && datos.titulo_busqueda) {
      target = list.find((e) => e.titulo.toLowerCase().includes(datos.titulo_busqueda!.toLowerCase()));
    }

    if (!target) return null;

    return this.saveEventoAgenda({
      ...target,
      id: target.id,
      titulo: datos.nuevo_titulo || target.titulo,
      fecha: datos.fecha || target.fecha,
      hora: datos.hora || target.hora,
      comuna_lugar: datos.comuna_lugar || target.comuna_lugar,
      descripcion: datos.descripcion || target.descripcion,
      completado: datos.completado !== undefined ? datos.completado : target.completado,
    });
  }

  toggleEventoDesdeIA(datos: { evento_id?: string; titulo?: string }): { success: boolean; completado?: boolean; titulo?: string } {
    const list = this.getEventosAgenda();
    let target = list.find((e) => datos.evento_id && e.id === datos.evento_id);

    if (!target && datos.titulo) {
      target = list.find((e) => e.titulo.toLowerCase().includes(datos.titulo!.toLowerCase()));
    }

    if (!target) return { success: false };
    const ok = this.toggleEventoAgenda(target.id);
    return { success: ok, completado: !target.completado, titulo: target.titulo };
  }

  eliminarEventoDesdeIA(datos: { evento_id?: string; titulo?: string }): { success: boolean; titulo?: string } {
    const list = this.getEventosAgenda();
    let target = list.find((e) => datos.evento_id && e.id === datos.evento_id);

    if (!target && datos.titulo) {
      target = list.find((e) => e.titulo.toLowerCase().includes(datos.titulo!.toLowerCase()));
    }

    if (!target) return { success: false };
    const ok = this.deleteEventoAgenda(target.id);
    return { success: ok, titulo: target.titulo };
  }

  // --- SINCRONIZACIÓN CON SUPABASE POSTGRESQL ---
  async syncWithSupabase(): Promise<{ success: boolean; message: string }> {
    const { getSupabaseClient, isSupabaseConfigured } = await import('@/lib/supabase/client');
    if (!isSupabaseConfigured()) {
      return { success: false, message: 'Supabase no está configurado aún.' };
    }
    const client = getSupabaseClient();
    if (!client) return { success: false, message: 'Cliente de Supabase no disponible.' };

    try {
      const [projsRes, clientsRes] = await Promise.all([
        client.from('proyectos').select('*'),
        client.from('clientes').select('*'),
      ]);

      if (projsRes.data && projsRes.data.length > 0) {
        this.setItem(KEYS.PROYECTOS, projsRes.data);
      }
      if (clientsRes.data && clientsRes.data.length > 0) {
        this.setItem(KEYS.CLIENTES, clientsRes.data);
      }

      return { success: true, message: 'Sincronización completada con Supabase PostgreSQL.' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Error de sincronización con Supabase.' };
    }
  }
}

export const dataService = new DataService();



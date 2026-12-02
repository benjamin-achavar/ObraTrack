# ⚙️ Módulos Funcionales y Flujos de Negocio — ObraTrack

Este documento detalla el funcionamiento de cada módulo operativo de **ObraTrack** y las reglas de negocio diseñadas para el rubro de la construcción en Chile.

---

## 1. Cotizador Inteligente (`ObraBot`) y Presupuestos

### Flujo de Trabajo
1. **Ingreso de requerimiento:** El usuario describe la obra o partida mediante texto, nota de voz o imagen de referencia (en `/cotizador` o desde el asistente dentro de una obra).
2. **Cubicación y Análisis de Precios Unitarios (APU):** ObraBot estructura partidas, cantidades, unidades, mano de obra y materiales utilizando salidas validadas por esquema.
3. **Radar de Materiales en Chile:** Consulta precios reales publicados en ferreterías chilenas (**Easy**, **Dimaco**), cadenas regionales, ferreterías cercanas a la ubicación de la obra e historial propio de compras de la empresa.
4. **Cálculo Determinístico:** El sistema calcula subtotales, margen e **IVA (19% en Chile)** de forma determinística en el servidor (sin depender de aritmética aproximada de modelos generativos).
5. **Alternativas y Exportación:** Permite generar/comparar alternativas de presupuesto, importar presupuestos existentes, emitir cotizaciones en **PDF** y convertir cualquier presupuesto aprobado en una **Obra Activa en 1 clic** (creando partidas de Carta Gantt y listado de materiales automáticamente).

---

## 2. Gestión Integral de Obras y Reglas Constructivas

### Avance, Término Automático y Reapertura
- El **avance físico global** se pondera según los **montos contratados** de las partidas cuando todas tienen valor positivo; en caso contrario, utiliza promedio simple indicado explícitamente en el Estado de Pago. Nunca redondea artificialmente a `100%` si resta trabajo pendiente.
- Una obra con al menos una partida que alcanza el `100%` en todas sus partidas pasa automáticamente a estado **Terminada** (una obra sin partidas no se cierra automáticamente).
- Si se corrige un avance por debajo del `100%`, se agrega una nueva partida pendiente o se eliminan todas las partidas, la obra se reabre automáticamente a **En curso** dejando registro trazable en la **Bitácora**.

### Calendario Laboral, Carta Gantt y Entrega/Recepción
- **Calendario por obra:** Configurable por proyecto definiendo días hábiles de trabajo y fechas no laborales específicas (feriados regionales aplicables, días de lluvia o suspensiones).
- **Carta Gantt táctil:** Visualización y ajuste semanal de partidas en escritorio y dispositivos móviles.
- **Entrega y Recepción:** Una vez completadas las faenas, jefatura puede registrar el hito de entrega indicando mandante/representante, fecha, estado (*conforme* o *con observaciones*) y respaldo fotográfico, archivando automáticamente el acta en **Documentos**.

---

## 3. Control Financiero, Estados de Pago y Adicionales

- **Estados de Pago (EDP) en PDF:** Emisión formal de estados de pago respaldados por el avance real ponderado de partidas.
- **Cierre Diario PDF y Cartola Excel (`.xlsx`):** Generación de reportes diarios de cierre de faena y exportación contable completa de movimientos.
- **Órdenes de Cambio / Adicionales (`/cambios`):** Los adicionales ingresan como solicitudes pendientes y permiten **revisar y autorizar por separado** la modificación de monto de contrato, la extensión del plazo en días laborables y el desplazamiento de partidas afectadas.

---

## 4. Canal Bidireccional WhatsApp para Jefe de Obra (`/reportes`)

### Arquitectura de Dos Números
El jefe de obra utiliza su **aplicación y teléfono personal de WhatsApp** escribiendo al **número oficial del asistente ObraTrack** registrado en Meta WhatsApp Cloud API. No requiere vincular sesión por QR ni mantener ningún equipo encendido.

### Capacidades y Controles de Seguridad
- **Mismo motor transaccional que la web:** Permite preparar cotizaciones (disponibles inmediatamente en `/reportes` y `/presupuestos` con su PDF y estados *borrador, enviada, aprobada, rechazada o anulada*), crear obras, registrar avances, materiales, pagos, imprevistos, bitácora, solicitudes de cambio y documentos.
- **Control estricto por rol:**
  - **Administradores y Supervisores:** Gestión integral de su empresa por WhatsApp (en la web, solo administradores y cuentas Developer verificadas acceden al panel administrativo completo).
  - **Terreno:** Visualiza únicamente sus obras asignadas; puede reportar avances, bitácora, solicitudes de cambio y evidencias fotográficas.
  - **Regla de Asistencia Exclusiva de Jefatura:** El personal de terreno **no puede** registrar ni corregir su propia entrada, salida, ausencia o atraso por web ni por WhatsApp (una declaración textual, foto o ubicación en chat no acredita presencia física).
  - **Validación de identidad:** Números telefónicos no registrados o duplicados son rechazados automáticamente.
- **Despacho Auditado a Cuadrillas:** Envío controlado de avisos operativos y recordatorios con manejo de concurrencia y *debounce*.

---

## 5. CRM, Equipo RBAC y Suscripciones Flow Chile

- **CRM de Clientes (`/clientes`):** Registro con validación algorítmica de **RUT chileno (Módulo 11)** y vinculación directa a obras y cotizaciones.
- **Equipo y Especialidades (`/equipo`):** Administración de cuadrillas, especialidades de construcción y permisos granulares RBAC.
- **Planes y Facturación (`/planes` y `/precios`):** Gestión de planes **Gratis**, **Pro** y **Pro IA** en pesos chilenos (CLP) mediante **Flow Chile**, con reconciliación automática de pagos, medidores de cuota por empresa y exportación de respaldo completo en formato JSON.

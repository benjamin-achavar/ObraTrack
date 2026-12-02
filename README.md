<div align="center">

# 🏗️ ObraTrack — SaaS de Gestión de Obras, Cotización con IA y Trazabilidad

**Plataforma Cloud-Native, Multi-Tenant e instalable como PWA para contratistas, maestros y Mipymes de la construcción en Chile.**

[![Aplicación en Producción](https://img.shields.io/badge/Producción-obratrack--cl.vercel.app-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://obratrack-cl.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-15.5-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-18.3-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL_%2B_pgvector_%2B_RLS-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![ObraBot](https://img.shields.io/badge/ObraBot-OpenAI_Responses-FF6A00?style=for-the-badge&logo=openai&logoColor=white)](#capacidades-diferenciadoras-destacadas)
[![WhatsApp Cloud API](https://img.shields.io/badge/Meta_WhatsApp-Graph_API_v23-25D366?style=for-the-badge&logo=whatsapp&logoColor=white)](#capacidades-diferenciadoras-destacadas)
[![Flow Chile](https://img.shields.io/badge/Pagos_CLP-Flow_Chile-1E3A8A?style=for-the-badge)](#planes-de-suscripción-saas-clp)
[![PWA](https://img.shields.io/badge/PWA-Instalable-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white)](#arquitectura-general-del-sistema)
[![SonarQube Cloud](https://img.shields.io/badge/QA-SonarQube_Cloud-4E9BCD?style=for-the-badge&logo=sonarcloud&logoColor=white)](./docs/SEGURIDAD_Y_QA.md)
[![Licencia](https://img.shields.io/badge/Licencia-Software_Propietario-B91C1C?style=for-the-badge)](./LICENSE)

</div>

---

> 🌐 **Aplicación Oficial en Producción:** [**https://obratrack-cl.vercel.app**](https://obratrack-cl.vercel.app)  
> 🔒 **Nota de Propiedad Intelectual:** Este repositorio es una **vitrina exclusivamente documental** *(Closed Source)*. Contiene la descripción funcional, arquitectura y postura de seguridad y calidad del sistema, sin publicar código fuente ni paquetes descargables.

---

## 📑 Tabla de Contenidos

- [¿Qué es ObraTrack?](#qué-es-obratrack)
- [Vista Previa de la Plataforma](#vista-previa-de-la-plataforma)
- [Módulos Principales del SaaS](#módulos-principales-del-saas)
- [Capacidades Diferenciadoras Destacadas](#capacidades-diferenciadoras-destacadas)
- [Planes de Suscripción SaaS (CLP)](#planes-de-suscripción-saas-clp)
- [Arquitectura General del Sistema](#arquitectura-general-del-sistema)
- [Documentación Técnica Detallada](#documentación-técnica-detallada)
- [Calidad, Seguridad y Marco Normativo](#calidad-seguridad-y-marco-normativo)
- [Equipo de Desarrollo (INACAP 2026)](#equipo-de-desarrollo-inacap-2026)
- [Licencia](#licencia)

---

## Qué es ObraTrack

**ObraTrack** reemplaza planillas Excel aisladas, presupuestos informales y mensajes dispersos en WhatsApp por una **plataforma SaaS integral diseñada específicamente para la realidad operativa y normativa de la construcción en Chile**.

Centraliza todo el ciclo de vida de una obra: desde la **cubicación inteligente con IA y comparación real de precios de materiales** hasta la **conversión en 1 clic a obra activa**, pasando por la planificación en **Carta Gantt táctil**, **control financiero con Estados de Pago (EDP)**, **órdenes de cambio/adicionales**, **asistencia de cuadrillas**, **actas de entrega y recepción** y **operación en terreno mediante WhatsApp**.

---

## Vista Previa de la Plataforma

<p align="center">
  <img src="./docs/images/obratrack-landing.png" width="760" alt="ObraTrack — Landing y Cotización APU" />
</p>
<p align="center">
  <em>Landing oficial en producción (<a href="https://obratrack-cl.vercel.app">obratrack-cl.vercel.app</a>) con cotización APU en vivo y comparador de ferreterías chilenas</em>
</p>

<p align="center">
  <img src="./docs/images/obratrack-precios.png" width="375" alt="ObraTrack — Planes CLP" />
  <img src="./docs/images/obratrack-login.png" width="375" alt="ObraTrack — Portal de Acceso" />
</p>
<p align="center">
  <em>Planes transparentes en CLP (Flow Chile) · Portal de acceso por correo o RUT chileno</em>
</p>

---

## Módulos Principales del SaaS

| Módulo | Ruta Web | Capacidades Clave |
| :--- | :--- | :--- |
| **Centro de Mando** | `/dashboard` | KPIs ejecutivos sincronizados entre dispositivos (`CloudSync`), obras activas, avance físico ponderado, flujo de caja en CLP, agenda integrada, gráficos financieros y alertas de plazos. |
| **Cotizador IA & Presupuestos** | `/cotizador` · `/proyectos/[id]/presupuestos` | Cubicación asistida por **ObraBot**, generación de alternativas de presupuesto, importación de presupuestos, recálculo determinístico de IVA (19%), exportación PDF y **conversión en 1 clic a Obra activa** con Carta Gantt y materiales precargados. |
| **Panel de Obras y Georreferenciación** | `/proyectos` | Administración central de obras con selector de ubicación en **Google Maps**, geocodificación inversa en Chile, calendario laboral configurable (feriados/lluvia) y control de estados de proyecto. |
| **Carta Gantt, Entrega y Recepción** | `/proyectos/[id]/gantt` | Carta Gantt semanal táctil con ajuste de partidas, ponderación de avance por monto contratado, cierre automático al 100%, bitácora diaria y registro formal de **Entrega y Recepción** con fotografías y acta en Documentos. |
| **Finanzas & Estados de Pago** | `/proyectos/[id]/finanzas` | Control de ingresos, pagos, imprevistos, generación de **Estados de Pago PDF (EDP)**, cierre diario PDF y exportación de cartola contable en **Excel (`.xlsx`)**. |
| **Cambios, Asistencia, Documentos e IA** | `/proyectos/[id]/cambios` · `/asistencia` · `/documentos` · `/ia` | Gestión de adicionales con resolución independiente de monto y extensión de plazo, asistencia exclusiva de jefatura, repositorio privado de documentos y **Copiloto IA** dedicado por obra. |
| **Canal WhatsApp & Reportes** | `/reportes` | Bandeja auditada y conexión bidireccional con **Meta WhatsApp Cloud API (v23)** para procesar texto, notas de voz y fotografías de faena desde terreno. |
| **Clientes, Equipo y Suscripción** | `/clientes` · `/equipo` · `/planes` · `/precios` | CRM con validación de **RUT chileno (Módulo 11)**, gestión de especialidades y control RBAC (`admin`, `supervisor`, `terreno`), medidores reales de uso por empresa, pagos CLP vía **Flow Chile** y exportación íntegra en JSON. |

---

## Capacidades Diferenciadoras Destacadas

### 🤖 ObraBot IA — Asistente Multimodal + RAG
- **Motor unificado** compartido entre el cotizador general (`/cotizador`), el copiloto por obra (`/proyectos/[id]/ia`) y el chat flotante global, conservando contextos y presupuestos independientes.
- **Comprensión multimodal:** procesa texto, notas de voz transcritas e imágenes de faena mediante **OpenAI Responses API** con contratos estrictos de salida estructurada (`JSON Schema`).
- **Memoria contextual (`pgvector`):** recupera antecedentes relevantes de la obra, cotizaciones previas e historial conversacional con aislamiento estricto por empresa.

### 🧱 Radar de Precios de Materiales en Chile
- Comparador integrado de precios reales publicados en tiendas de construcción en Chile (**Easy**, **Dimaco** y cadenas regionales chilenas).
- Soporte para **ferreterías cercanas georreferenciadas** y consulta del **historial propio de compras de cada empresa**, alimentando cotizaciones y análisis de precios unitarios (APU) más precisos.

### 💬 Canal Bidireccional Meta WhatsApp Cloud API (v23)
- El jefe de obra escribe desde su **WhatsApp personal habitual** hacia el número oficial del asistente ObraTrack (sin vinculación por QR ni necesidad de mantener un PC encendido).
- Procesa instrucciones por **texto, audio o fotografía**: emite cotizaciones PDF consultables en `/reportes` y `/presupuestos`, registra avances/bitácora, gestiona adicionales y despacha avisos auditados a cuadrillas con control de concurrencia y *debounce*.

### 📐 Reglas Reales de Operación Constructiva en Chile
- **Ponderación física real:** el avance global se pondera por los montos contratados (o promedio simple explicitado en el EDP cuando corresponda), evitando falsos `100%` por redondeo.
- **Trazabilidad y control RBAC:** asistencia restringida exclusivamente a jefatura (`admin` y `supervisor`; el perfil `terreno` no puede auto-marcar presencia ni siquiera por WhatsApp); cualquier corrección de avance deja registro automático en Bitácora.

---

## Planes de Suscripción SaaS (CLP)

Integrados con pasarela de pagos chilena **Flow Chile**, validación de webhook criptográfica y medidores reales de consumo por *tenant*:

| Plan | Precio Mensual | Alcance Operativo |
| :--- | :---: | :--- |
| **Gratis** (`gratis`) | **$0 CLP** / mes | 1 obra activa, georreferenciación Google Maps, directorio de clientes, Carta Gantt táctil, control básico de pagos e imprevistos. |
| **Pro** (`pro`) | **$12.990 CLP** / mes | Obras ilimitadas, **Cotizador IA + APU**, comparador de precios de materiales en Chile, alternativas y conversión presupuesto a obra, Estados de Pago PDF (EDP), cierre diario PDF y exportación Excel (`.xlsx`). |
| **Pro IA** (`pro_ia`) | **$24.990 CLP** / mes | Todo el Plan Pro + **Canal bidireccional WhatsApp IA** (texto, notas de voz y fotos), memoria RAG y despacho de avisos multi-cuadrilla. |

---

## Arquitectura General del Sistema

```mermaid
flowchart LR
    subgraph Cliente["Cliente PWA (Mobile-First)"]
        UI["Next.js 15.5 App Router<br/>React 18.3 · TypeScript · Tailwind CSS"]
        Sync["CloudSync & Web Push<br/>Offline / Re-focus Sync"]
    end

    subgraph Edge["Capa Serverless & Seguridad Perimetral"]
        MW["Edge Middleware<br/>UUID/JWT Guard · CSP · HSTS · Anti-Open Redirect"]
        API["Route Handlers (/api/*)<br/>RBAC · HMAC-SHA256 · Undici"]
    end

    subgraph Integraciones["Servicios Externos"]
        AI["ObraBot IA<br/>OpenAI Responses & Transcripción"]
        WA["Meta WhatsApp Cloud API<br/>Graph API v23"]
        Flow["Flow Chile<br/>Suscripciones CLP"]
        Maps["Google Maps<br/>Geolocalización & Ferreterías"]
    end

    subgraph Data["Supabase Cloud (Multi-Tenant)"]
        PG["PostgreSQL 3FN + RLS (empresa_id)"]
        VEC["pgvector (RAG Contextual)"]
        AUTH["Supabase Auth (JWT) & Storage Privado"]
        CRON["pg_cron + pg_net (Colas & Avisos)"]
    end

    UI --> MW --> API
    Sync --> API
    API --> AI
    API --> WA
    API --> Flow
    API --> Maps
    API --> PG
    API --> VEC
    API --> AUTH
    CRON --> API
```

---

## Documentación Técnica Detallada

Explora el desglose completo de ingeniería del proyecto en la carpeta `docs/`:

- 🏛️ [**Arquitectura Cloud-Native & Multi-Tenant (`docs/ARQUITECTURA.md`)**](./docs/ARQUITECTURA.md) — Diseño por capas, aislamiento RLS por `empresa_id`, sincronización PWA `CloudSync`, memoria `pgvector` y flujos de integración.
- ⚙️ [**Módulos y Flujos de Negocio (`docs/MODULOS_Y_FLUJOS.md`)**](./docs/MODULOS_Y_FLUJOS.md) — Especificación funcional de cotizaciones, Carta Gantt, Estados de Pago, adicionales, entrega/recepción, asistencia y canal WhatsApp.
- 🛡️ [**Seguridad DevSecOps y QA (`docs/SEGURIDAD_Y_QA.md`)**](./docs/SEGURIDAD_Y_QA.md) — Controles criptográficos, RBAC, matriz de pruebas automatizadas (`node:test`, SQL `pgvector`, Playwright, JMeter, OWASP ZAP, SonarQube Cloud) y referencia normativa chilena.

---

## Calidad, Seguridad y Marco Normativo

- **Aseguramiento de Calidad Continuo:** Más de **70 suites de pruebas** unitarias y de integración (`node:test`), ~20 scripts de validación SQL nativa en contenedores `pgvector`, pruebas End-to-End (**Playwright**), evaluaciones de calidad de IA (`evals` + *golden sets*), pruebas de carga (**Apache JMeter**), análisis dinámico de vulnerabilidades (**OWASP ZAP**) y puerta de calidad continua en **SonarQube Cloud**.
- **Marco Normativo Chile:** Diseño alineado con referencias técnicas para la **Ley N° 21.719** (Protección de Datos Personales) y la **Ley N° 21.663** (Marco de Ciberseguridad), incorporando portabilidad íntegra de datos en formato JSON y eliminación en cascada controlada. *(La documentación técnica sirve de referencia operativa y no constituye una certificación legal).*

---

## Equipo de Desarrollo (INACAP 2026)

- **Benjamín Arriagada Achavar** — Arquitectura Cloud & Desarrollo Full-Stack ([@benjamin-achavar](https://github.com/benjamin-achavar))
- **Jorge André Castro Arteaga** — Ingeniería de Requerimientos & Aseguramiento de Calidad (QA)
- **Académica Guía:** Teresa Jesús Tapia Soto

---

## Licencia

Este proyecto es **Software Propietario (Closed Source)**. Todos los derechos están reservados. Consulta el archivo [LICENSE](./LICENSE) para más detalles.

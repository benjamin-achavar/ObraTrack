# 🏛️ Arquitectura del Sistema — ObraTrack SaaS

Este documento describe la arquitectura Cloud-Native, Multi-Tenant e instalable como PWA de **ObraTrack**, diseñada para operar de forma confiable tanto en oficina como en terreno con conectividad intermitente.

---

## 1. Diagrama de Capas y Flujos Principales

```mermaid
flowchart TB
    subgraph Client["1. Capa de Presentación (PWA / Navegador)"]
        App["Next.js 15.5 App Router + React 18.3 + TypeScript 5"]
        Theme["Tailwind CSS 3.4 (Modo Claro / Oscuro)"]
        Sync["CloudSync (Sincronización al recuperar foco/red)"]
        Push["Service Worker & Notificaciones Web Push"]
        Export["Generación Cliente/Server: jsPDF + ExcelJS + Recharts"]
    end

    subgraph Security["2. Guardia Perimetral & API Serverless"]
        MW["Edge Middleware (Validación UUID/JWT, Anti-Open Redirect, Headers)"]
        Routes["Next.js Route Handlers (/api/*)"]
        Crypto["HMAC-SHA256 (timingSafeEqual) & Validación Schema"]
    end

    subgraph Services["3. Motores de Negocio e Integraciones"]
        Bot["ObraBot IA (OpenAI Responses + Structured Outputs + Audio)"]
        Radar["Radar de Materiales Chile (Easy, Dimaco, Cadenas Regionales, Historial)"]
        WA["Meta WhatsApp Cloud API (Graph v23) + Debounce"]
        Flow["Flow Chile (Checkout, Retorno y Reconciliación CLP)"]
        Geo["Google Maps & Reverse Geocoding"]
    end

    subgraph Storage["4. Capa de Persistencia Multi-Tenant (Supabase)"]
        DB["PostgreSQL 3FN + Row Level Security (empresa_id)"]
        Vec["Extensión pgvector (RAG Obras & WhatsApp)"]
        Auth["Supabase Auth (JWT)"]
        Bucket["Supabase Storage Privado (Fotos, Actas, PDFs)"]
        Cron["pg_cron + pg_net (Despacho Asíncrono & Alertas)"]
    end

    Client --> MW --> Routes
    Routes --> Bot
    Routes --> Radar
    Routes --> WA
    Routes --> Flow
    Routes --> Geo
    Routes --> DB
    Routes --> Vec
    Routes --> Auth
    Routes --> Bucket
    Cron --> Routes
```

---

## 2. Frontend, Experiencia Mobile-First y PWA

- **Framework:** **Next.js `15.5`** con **App Router**, **React `18.3`** y **TypeScript `5`**.
- **Estilizado y Tipografía:** **Tailwind CSS `3.4`** con soporte persistente de tema claro/oscuro y fuentes autoalojadas (`next/font/local` — *Inter*, *Space Grotesk* e *IBM Plex Mono*) para eliminar dependencias externas críticas en carga inicial.
- **Instalabilidad PWA:** Manifiesto dinámico, íconos adaptativos y Service Worker (`sw.js`) con soporte para notificaciones **Web Push** (`web-push`).
- **Sincronización Multi-Dispositivo (`CloudSync`):** Componente transversal que detecta recuperación de conectividad o foco de pestaña para resincronizar el estado operativo de la empresa sin perder avances en terreno.
- **Visualización y Reportes:** Gráficos financieros con **Recharts**, generación de cotizaciones, cierres diarios y Estados de Pago en **PDF (`jsPDF` + `jspdf-autotable`)**, y exportación de cartolas en **Excel (`.xlsx` con `ExcelJS`)**.

---

## 3. Backend Serverless, Middleware y Seguridad Perimetral

- **Edge Middleware:** Valida formato estructural de sesión (UUID/JWT), protege rutas privadas, previene ataques de *Open Redirect* y aplica cabeceras de endurecimiento HTTP (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options`, `Permissions-Policy`).
- **Route Handlers (`/api/*`):** Endpoints especializados para:
  - Autenticación (`/api/auth/session`, `/api/auth/login-rut`, `/api/auth/validar-registro`).
  - Cotizador, presupuestos y ObraBot (`/api/cotizador/*`, `/api/presupuestos/*`, `/api/obrabot/*`, `/api/ia/*`).
  - Materiales y geocodificación (`/api/materiales/comparar`, `/api/geocode/reverse`).
  - Gestión integral de proyectos (`/api/proyectos/[id]/gestion`, `cuadrilla`, `cambios`, `cierre`, `chat`).
  - Canal WhatsApp (`/api/webhook/whatsapp`, `/api/whatsapp/*`).
  - Suscripciones Flow Chile (`/api/billing/checkout`, `webhook/flow`, `return/flow`, `reconcile`, `cancel`, `status`).
  - Sincronización, almacenamiento privado y notificaciones (`/api/supabase/*`, `/api/notificaciones/*`, `/api/auditoria/evento`).
- **Aislamiento de Secretos:** Las claves de OpenAI, Supabase Service Role, Meta WhatsApp y Flow Chile residen exclusivamente en variables privadas del servidor (nunca bajo prefijos públicos del cliente).

---

## 4. Persistencia Multi-Tenant en Supabase

- **Modelo Relacional en 3FN:** Esquema modular con migraciones aditivas versionadas y control estricto de integridad referencial.
- **Row Level Security (`RLS`):** Todas las tablas operativas aplican políticas de aislamiento por `empresa_id`, impidiendo la lectura o escritura cruzada entre empresas incluso ante consultas directas.
- **RAG y Memoria Semántica (`pgvector`):** Almacena representaciones vectoriales del contexto de obra, historial de chat y conversaciones de WhatsApp para respuestas contextualizadas sin mezclar información entre obras ni *tenants*.
- **Storage Privado y Auditoría:** Archivos sensibles (fotografías de faena, respaldos de recepción, documentos de obra) almacenados en buckets privados accesibles solo tras validación de permisos de empresa.
- **Automatización Programada:** Uso de `pg_cron` y `pg_net` para procesar colas de envío de avisos WhatsApp y recordatorios de notificaciones sin bloquear las peticiones HTTP del usuario.

---

## 5. Integraciones Externas

| Servicio | Propósito en ObraTrack |
| :--- | :--- |
| **OpenAI Responses & Transcripción** | Motor de razonamiento de ObraBot con salidas estructuradas JSON Schema, visión sobre fotos de faena y transcripción de audios de terreno. |
| **Meta WhatsApp Cloud API (Graph v23)** | Recepción y envío bidireccional de mensajes, audios, imágenes y documentos PDF hacia jefatura y cuadrillas. |
| **Flow Chile** | Procesamiento de suscripciones recurrentes en pesos chilenos (CLP), retorno de pago y reconciliación por webhook firmado. |
| **Google Maps Platform** | Selección interactiva de coordenadas de obra, geocodificación inversa en Chile y búsqueda de ferreterías cercanas. |
| **Vercel** | Alojamiento Serverless, Edge Middleware, despliegue continuo y cron jobs programados. |

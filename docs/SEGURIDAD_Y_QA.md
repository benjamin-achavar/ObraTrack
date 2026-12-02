# 🛡️ Seguridad DevSecOps, Calidad (QA) y Normativa — ObraTrack

Este documento resume los controles de seguridad, la estrategia de pruebas automatizadas y las referencias normativas implementadas durante el desarrollo de **ObraTrack**.

---

## 1. Controles de Seguridad y Privacidad

### Seguridad Perimetral y Criptografía
- **Cabeceras HTTP de Endurecimiento:** Configuración de `Content-Security-Policy` (CSP), `Strict-Transport-Security` (HSTS), `X-Frame-Options`, `Permissions-Policy` y protección en Edge Middleware contra *Open Redirect* y tokens estructuralmente inválidos.
- **Verificación de Webhooks:** Validación criptográfica de firmas mediante **HMAC-SHA256** con comparación en tiempo constante (`timingSafeEqual`) para webhooks de canales externos y pagos.
- **Separación Estricta de Secretos:** Ninguna credencial sensible de OpenAI, Supabase Service Role, Meta WhatsApp o Flow Chile se expone en el cliente ni en variables `NEXT_PUBLIC_*`.

### Aislamiento Multi-Tenant y Control de Acceso (RBAC)
- **Row Level Security (RLS) en PostgreSQL:** Todas las consultas y mutaciones están restringidas al `empresa_id` autenticado mediante políticas RLS auditadas.
- **RBAC por Rol (`admin`, `supervisor`, `terreno`):**
  - Verificación de permisos en servidor para cada ruta y herramienta de ObraBot.
  - Restricción de asistencia exclusivamente a jefatura (`admin` / `supervisor`).
  - Bloqueo de acceso en WhatsApp para números no registrados o duplicados.
- **Enmascaramiento y Ciclo de Vida de Datos:** Auditoría de enmascaramiento de montos y datos sensibles en interfaz, eliminación en cascada controlada de cuenta (`delete_account_cascade`) y **portabilidad íntegra de datos en formato JSON**.

---

## 2. Matriz de Aseguramiento de Calidad (QA)

El proyecto integra verificación automatizada multicapa antes de cada despliegue a producción:

| Capa de Verificación | Herramienta / Tecnología | Cobertura Principal |
| :--- | :--- | :--- |
| **Pruebas Unitarias y de Integración** | `node:test` (>70 suites) | Reglas de negocio chilenas (RUT, IVA 19%, avance ponderado), RBAC, flujos de cotización, WhatsApp, billing Flow, sincronización `CloudSync`, exportación PDF/Excel, enmascaramiento y seguridad. |
| **Pruebas SQL Nativas & RLS** | PostgreSQL + `pgvector` (~20 scripts SQL) | Validación de migraciones aditivas, políticas RLS multi-tenant, RAG de ObraBot/WhatsApp, debouncing y eliminación en cascada en contenedor desechable. |
| **Pruebas End-to-End (E2E)** | **Playwright** | Flujos completos de navegación, autenticación y operación de interfaz web en navegador real. |
| **Evaluación de Calidad IA** | `evals` + *Golden Sets* | Verificación determinística y semántica de respuestas, invocación de herramientas y precisión de cotizaciones generadas por ObraBot. |
| **Pruebas de Carga y Estrés** | **Apache JMeter** | Comportamiento bajo concurrencia en endpoints críticos y webhooks. |
| **Seguridad Dinámica (DAST)** | **OWASP ZAP** | Escaneo automatizado de vulnerabilidades web, cabeceras y superficies expuestas. |
| **Análisis Estático (SAST)** | **SonarQube Cloud** & **ESLint / TypeScript** | Control continuo de deuda técnica, *code smells*, cobertura, tipado estricto (`tsc --noEmit`) y reglas de seguridad. |

---

## 3. Marco Normativo de Referencia (Chile)

ObraTrack documenta controles técnicos alineados con las exigencias emergentes en Chile:

- **Ley N° 21.719 (Protección de Datos Personales):** Principios de minimización, aislamiento por empresa, portabilidad de datos en formato JSON y flujo de eliminación de cuenta en cascada.
- **Ley N° 21.663 (Ley Marco de Ciberseguridad):** Endurecimiento perimetral, trazabilidad de eventos de auditoría, autenticación robusta y gestión de incidentes/respaldos.

> *Aviso:* Los procedimientos y referencias normativas documentadas en este repositorio respaldan la operación técnica del sistema y están sujetos a acreditación jurídica y operativa según el contexto de cada organización; la documentación por sí sola no constituye una certificación legal de cumplimiento.

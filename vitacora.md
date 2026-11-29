# vitacora.md — Estado, Fases del Proyecto y Bitácora de Avances

> **Lectura rápida para cualquier IA**: Este archivo te dice exactamente en qué fase está el proyecto, qué ya se construyó, qué fue lo último realizado y qué errores evitar. Mantener actualizado usando `npm run ai:phase` y `npm run ai:log`.

---

## 1. Estado Actual del Proyecto
<!-- AUTO:PHASE:START -->
- **Fase Activa**: Fase 4 — Memoria IA, Super Admin Multi-Ruta, API Externa Masiva v1 y Optimización de Velocidad
- **Estado**: Completada (100%)
- **Última Actualización**: 2026-11-22
- **Próximo Paso Sugerido**: Fase 5 — Analítica de clics por enlace, Webhooks salientes API y Dominios Personalizados
<!-- AUTO:PHASE:END -->

---

## 2. Mapa de Fases del Proyecto (Roadmap)

| Fase | Nombre | Estado | Hitos Clave Entregados |
| :--- | :--- | :--- | :--- |
| **Fase 1** | **MVP SaaS LinkBio VE** | ✅ Completada | Auth Google/Credenciales, Turso DB, editor split-screen + `PhonePreview`, Cloudflare R2, pagos VES/USD con tasa BCV y roles `ADMIN`/`SUPER_ADMIN`. |
| **Fase 2** | **Escalamiento Comercial y Control Admin** | ✅ Completada | Multi-perfil según `max_landing_pages`, eliminación de perfiles secundarios, suscripciones multimes con descuentos, tickets canjeables, PRO Ilimitado y deshabilitación de perfiles con motivo. |
| **Fase 3** | **Estudio Visual PRO y Bloques Avanzados** | ✅ Completada | Catálogo central `design-catalog.ts` (+31 gradientes móviles PRO, +35 estilos de botones animados/iluminados, 20 estilos tipográficos PRO, 17 fuentes Google con preview, 14 efectos de texto), Drag & Drop de enlaces, bloques `Título`/`Texto` y enlaces `+18`. |
| **Fase 4** | **Memoria IA, Super Admin Multi-Vista, API Masiva v1 y Velocidad** | ✅ Completada | Toolkit `agent.md`/`recursos.md`/`vitacora.md`/`scripts/ai-memory.mjs`; `/super-admin/*` dividido en 9 rutas independientes con layout persistente; Zona API Externa (`/super-admin/api_externa`) + `/api/v1/*` masivo + prompt maestro para otra IA; eliminación de cuellos de botella de navegación (JWT sin DB query, caché RAM TTL, queries paralelas y carga diferida). |
| **Fase 5** | **Analítica, Webhooks y Crecimiento** | ⏳ Pendiente (Propuesta) | Métricas de visitas y clics por botón, webhooks salientes cuando un perfil es creado/editado, dominios personalizados y exportación CSV masiva. |

---

## 3. Decisiones Arquitectónicas y Trampas ya Resueltas (NO REINTRODUCIR)
1. **Cero queries DB en `callbacks.session` (`src/lib/auth.ts`)**: Antes cada navegación y cada API route hacía un `SELECT slug` remoto en Turso dentro de `getServerSession()`. Ahora `slug` viaja dentro del JWT.
2. **Sin cascadas secuenciales de `fetch()`**: `/super-admin` hacía 9 `await fetch(...)` en serie. Ahora cada ruta (`/super-admin/pagos`, `/usuarios`, `/perfiles`, etc.) solo pide sus propios datos y comparte un único `GET /api/super-admin/summary` persistente.
3. **BCV protegido con caché + timeout**: `/api/bcv` usa caché RAM de 30 min, `AbortSignal.timeout(2500)` y escritura a Turso no bloqueante para que la red externa nunca trabe la navegación.
4. **Dashboard con ruta crítica limpia**: `/dashboard` renderiza apenas termina `/api/landing` y carga pagos/bancos/BCV/descuentos en segundo plano sin bloquear el editor.
5. **Auto-migración paralela e idempotente**: `ensurePaymentColumns()` usa promesa compartida (`__linkbioSchemaPromise`) y `Promise.allSettled()` + índices SQLite.

---

## 4. Bitácora Cronológica de Intervenciones
<!-- NUEVAS ENTRADAS VITACORA AQUÍ -->

### [2026-11-29] — Responsive Móvil en Tus Enlaces Configurados del Dashboard
- **Solicitud**: Ajustar la sección Tus Enlaces Configurados y la navegación del dashboard para evitar textos cortados o montados en teléfonos
- **Archivos modificados/creados**:
  - `src/app/dashboard/page.tsx`
  - `src/components/PhonePreview.tsx`
- **DB / API**: Sin cambios en esquema DB ni endpoints API
- **Validación**: npx tsc --noEmit -> exit 0; npm run build -> exit 0 (22/22 routes)


### [2026-11-29] — Texto Adaptativo en 2 Líneas para Botones de Enlace
- **Solicitud**: Adaptar textos largos de botones hasta 2 líneas con autoajuste de tamaño de fuente sin cambiar el alto uniforme de los botones
- **Archivos modificados/creados**:
  - `src/components/LandingBlocksRenderer.tsx`
- **DB / API**: Sin cambios en esquema DB ni endpoints API
- **Validación**: npx tsc --noEmit -> exit 0; npm run build -> exit 0 (22/22 routes)


### [2026-11-29] — Favicon Automático como Primera Opción en Sitios Web
- **Solicitud**: Mostrar el favicon del sitio web como primera opción en Sitio Web Personal y nuevos enlaces web (con fallback a Globo genérico)
- **Archivos modificados/creados**:
  - `src/lib/favicon.ts`
  - `src/app/api/favicon/route.ts`
  - `src/components/WebsiteFavicon.tsx`
  - `src/components/IconCatalog.tsx`
  - `src/components/SocialIcons.tsx`
  - `src/components/LandingBlocksRenderer.tsx`
  - `src/lib/social-catalog.ts`
  - `src/app/dashboard/page.tsx`
  - `AI_CONTEXT.md`
  - `recursos.md`
- **DB / API**: Sin cambios en esquema DB; nuevo endpoint GET /api/favicon
- **Validación**: npx tsc --noEmit -> exit 0; verify-favicon.ts + verify-social-catalog.ts -> pass; npm run build -> exit 0 (22/22 routes)


### [2026-11-29] — Redes Sociales Personales en Información de Perfil
- **Solicitud**: Agregar edición de redes sociales personales en Información de Perfil (TikTok, Instagram, WhatsApp, Facebook, Telegram, GitHub, GitLab y 17 más), ocultando íconos vacíos y enlazando los llenos
- **Archivos modificados/creados**:
  - `src/db/schema.ts`
  - `src/lib/social-catalog.ts`
  - `src/components/IconCatalog.tsx`
  - `src/components/SocialIcons.tsx`
  - `src/components/PhonePreview.tsx`
  - `src/app/[slug]/page.tsx`
  - `src/app/dashboard/page.tsx`
  - `AI_CONTEXT.md`
  - `recursos.md`
- **DB / API**: theme_config_json.social_links ampliado en SocialLinksConfig (sin cambios DDL)
- **Validación**: npx tsc --noEmit -> exit 0; verify-social-catalog.ts (24 redes) -> pass; npm run build -> exit 0 (22/22 routes)


### [2026-11-22] — Herramientas Memoria IA, Super Admin Multi-Ruta, API Externa Masiva v1 y Optimización de Navegación
- **Solicitud**: Crear agent.md/recursos.md/vitacora.md y CLI ai:*, separar /super-admin en rutas dedicadas, habilitar zona API Externa masiva + prompt IA, y eliminar retardos de navegación
- **Archivos modificados/creados**:
  - `agent.md`
  - `recursos.md`
  - `vitacora.md`
  - `API_INTEGRATION_PROMPT.md`
  - `scripts/ai-memory.mjs`
  - `src/lib/cache.ts`
  - `src/lib/auth.ts`
  - `src/lib/external-api.ts`
  - `src/lib/external-api-prompt.ts`
  - `src/db/schema.ts`
  - `src/db/index.ts`
  - `src/app/providers.tsx`
  - `src/app/page.tsx`
  - `src/app/dashboard/page.tsx`
  - `src/app/[slug]/page.tsx`
  - `src/app/api/bcv/route.ts`
  - `src/app/api/landing/route.ts`
  - `src/app/api/super-admin/summary/route.ts`
  - `src/app/api/super-admin/api-keys/route.ts`
  - `src/app/api/v1/*`
  - `src/components/super-admin/SuperAdminShell.tsx`
  - `src/app/super-admin/**`
- **DB / API**: Tablas api_keys y api_logs + índices SQLite en ensurePaymentColumns(); nuevos endpoints /api/super-admin/summary, /api/super-admin/api-keys, /api/v1/health, /api/v1/profiles, /api/v1/profiles/bulk, /api/v1/profiles/[slug]
- **Validación**: npx tsc --noEmit -> exit 0; npm run build -> exit 0 (22/22 routes)


### [2026-11-16] — Catálogo Visual PRO Ampliado, Drag & Drop, Bloques Título/Texto y +18
- **Resumen**: Drag-and-drop en enlaces, bloques `title`/`text`, advertencia `+18`, catálogo unificado `design-catalog.ts` con +20 gradientes móviles, +20 botones animados, 20 estilos tipográficos PRO, vista previa real de Google Fonts y +10 efectos visuales de texto.
- **Validación**: `npx tsc --noEmit` OK · `npm run build` OK.

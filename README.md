# Dashboard Financiero React — Banco Caribe Digital

[![CI](https://github.com/codeuserbelike/dashboard-financiero-react/actions/workflows/ci.yml/badge.svg)](https://github.com/codeuserbelike/dashboard-financiero-react/actions/workflows/ci.yml)

[![Live Demo](https://img.shields.io/badge/Demo_en_Vivo-GitHub_Pages-10b981?style=for-the-badge&logo=githubpages&logoColor=white)](https://codeuserbelike.github.io/dashboard-financiero-react/)

Dashboard ejecutivo de analítica financiera, monitoreo de canales bancarios (SLA/latencia) y alertas de riesgo operativo construido con **React + TypeScript (modo estricto)**, **Tailwind CSS**, **Recharts** y **Vitest**.

> **Nota sobre los datos:** Toda la información mostrada corresponde a **Banco Caribe Digital**, una entidad ficticia con un conjunto de datos **100% sintéticos y determinísticos** creados exclusivamente con fines demostrativos y de portafolio.

---

## Características principales

- **Tres vistas ejecutivas interactivas:**
  1. **Resumen Ejecutivo:** 4 tarjetas KPI con variación mes a mes (`MoM`) — *Transacciones*, *Tasa de Éxito*, *Cartera Activa* y *PAR30 Cartera* —, gráfico combinado de tendencia mensual (volumen + tasa de aprobación) y distribución de transacciones por canal.
  2. **Canales y SLA:** Gráfico comparativo de latencia **P95 vs. Meta SLA** por canal (`App Móvil`, `Web`, `Corresponsal`, `ATM`, `Sucursal`) y tabla operativa con ordenamiento por cualquier columna e indicadores `En Meta` / `En Alerta`.
  3. **Alertas y Riesgo:** Calidad de cartera por producto crediticio (`PAR30` vs. `PAR90`), tabla filtrable de alertas por severidad (`Alta`, `Media`, `Baja`) y búsqueda en tiempo real, más un **panel lateral interactivo (drawer)** con diagnóstico técnico y recomendación operativa.
- **Filtros globales sincronizados:** Selector de canal (pills) y periodo (`Año Completo`, `Q1`–`Q4`) que recalculan métricas y gráficos de forma reactiva.
- **Modo Oscuro / Claro:** Diseño ejecutivo en tonos *slate* con acentos *cyan* y *emerald*, con interruptor dinámico de tema.
- **Lógica analítica desacoplada y probada:** Módulo puro en TypeScript (`src/utils/metrics.ts`) cubierto con pruebas unitarias y de componentes en **Vitest + React Testing Library**.

---

## Arquitectura de componentes

```mermaid
flowchart TD
  App["App.tsx (estado global: tab, canal, periodo, tema)"]
  Data["src/data/financialData.ts (datos sintéticos tipados)"]
  Utils["src/utils/metrics.ts (cálculos KPI, filtros, ordenamiento)"]

  Data --> Utils
  Utils --> App

  App --> Header["Header.tsx (navegación por tabs + tema)"]
  App --> FilterBar["FilterBar.tsx (canal + periodo)"]
  App --> Overview["OverviewTab.tsx"]
  App --> Channels["ChannelsSlaTab.tsx"]
  App --> Alerts["AlertsRiskTab.tsx"]

  Overview --> KpiCard["KpiCard.tsx (x4)"]
  Alerts --> Drawer["AlertDetailDrawer.tsx"]
```

---

## Stack tecnológico

| Capa | Tecnología | Uso |
| :--- | :--- | :--- |
| UI & Estado | **React 18** + **TypeScript 5 (strict)** | Componentes funcionales tipados y hooks (`useState`, `useMemo`, `useEffect`) |
| Build & Dev | **Vite 6** | Empaquetado rápido y servidor de desarrollo |
| Estilos | **Tailwind CSS v4** | Diseño responsive, tema oscuro/claro y consistencia visual |
| Visualización | **Recharts** + **Lucide React** | Gráficos interactivos responsivos e iconografía |
| Testing & CI | **Vitest** + **Testing Library** + **GitHub Actions** | Pruebas unitarias, pruebas de UI y validación automática en cada push |

---

## Cómo ejecutar el proyecto

Requisitos previos: **Node.js 22 LTS** (o superior) y **npm**.

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar servidor de desarrollo
npm run dev

# 3. Verificar tipos de TypeScript
npx tsc --noEmit

# 4. Ejecutar pruebas (Vitest)
npm test

# 5. Generar build de producción
npm run build
```

---

## Estructura del proyecto

```text
dashboard-financiero-react/
├── .github/workflows/ci.yml     # Pipeline CI (typecheck, test, build)
├── index.html
├── package.json
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
├── vite.config.ts
├── README.md
├── GUIA_APRENDIZAJE.md          # Guía de estudio React/TS (puente desde Vue 3)
└── src/
    ├── App.tsx                  # Contenedor principal y estado global
    ├── App.test.tsx             # Pruebas de integración de vistas y drawer
    ├── main.tsx
    ├── index.css                # Configuración Tailwind v4 + variante dark
    ├── test/setup.ts            # Setup Testing Library + polyfill ResizeObserver
    ├── types/analytics.ts       # Interfaces y union types del dominio bancario
    ├── data/financialData.ts    # Dataset sintético (12 meses x 5 canales + alertas)
    ├── utils/
    │   ├── metrics.ts           # Funciones puras de cálculo, filtrado y ordenamiento
    │   └── metrics.test.ts      # Pruebas unitarias de métricas financieras
    └── components/
        ├── Header.tsx
        ├── FilterBar.tsx
        ├── KpiCard.tsx
        ├── OverviewTab.tsx
        ├── ChannelsSlaTab.tsx
        ├── AlertsRiskTab.tsx
        └── AlertDetailDrawer.tsx
```

---

## Próximos pasos sugeridos

- **Integración con backend REST:** Reemplazar `src/data/financialData.ts` por llamadas a una API en **Spring Boot** o **FastAPI** usando `fetch` o **TanStack Query** (caché, reintentos y estados de carga/error).
- **Exportación de reportes:** Agregar descarga de la tabla de canales y alertas en formato CSV/Excel.
- **Autenticación y roles:** Incorporar control de acceso por perfil (Analista de Riesgo vs. Dirección de Canales) mediante JWT/OAuth2.


# Guía de Aprendizaje — Dashboard Financiero en React + TypeScript

Esta guía está diseñada para que domines cada archivo de `dashboard-financiero-react` y puedas explicarlo con seguridad en una entrevista técnica, conectando lo que ya sabes en **Vue 3** (como en `park-net-frontend`) con **React + TypeScript**.

---

## 1. Mapa rápido: de Vue 3 a React + TypeScript

Si ya trabajaste con Vue 3 (`<script setup>`), ya conoces el 80% del modelo mental. La diferencia principal es que en React todo es JavaScript/TypeScript puro (JSX en lugar de plantillas HTML con directivas):

| Concepto | En Vue 3 (`park-net-frontend`) | En este proyecto (React + TypeScript) | Dónde verlo |
| :--- | :--- | :--- | :--- |
| Estado reactivo | `const tab = ref('overview')` | `const [activeTab, setActiveTab] = useState<DashboardTab>('overview')` | `src/App.tsx` |
| Estado derivado | `computed(() => filtrar(...))` | `useMemo(() => filterMonthlyRecords(...), [selectedPeriod, selectedChannel])` | `src/App.tsx`, `OverviewTab.tsx` |
| Efectos secundarios | `watch(isDark, (val) => ...)` | `useEffect(() => { ... }, [isDark])` | `src/App.tsx` |
| Props tipadas | `defineProps<{ title: string }>()` | `interface KpiCardProps { title: string; ... }` | `src/components/KpiCard.tsx` |
| Eventos hijo → padre | `emit('tab-change', tab)` | Prop callback `onTabChange: (tab: DashboardTab) => void` | `src/components/Header.tsx` |
| Render condicional | `v-if="activeTab === 'overview'"` | `{activeTab === 'overview' && <OverviewTab ... />}` | `src/App.tsx` |
| Listas | `v-for="item in list" :key="item.id"` | `{list.map((item) => <tr key={item.id}>...</tr>)}` | `ChannelsSlaTab.tsx`, `AlertsRiskTab.tsx` |
| Estado global simple | Pinia store | "Lifting state up" en `App.tsx` + props (suficiente para 3 vistas sin sobre-ingeniería) | `src/App.tsx` |

> **Regla clave de React:** Nunca mutes el estado directamente (`array.sort()` o `obj.x = 1`). Siempre crea una copia nueva (`[...channels].sort(...)` o `setIsDark(prev => !prev)`). Por eso `sortChannelsByMetric` usa `[...channels].sort(...)`.

---

## 2. Recorrido archivo por archivo

### `src/types/analytics.ts` — El contrato de datos
Define todos los tipos del dominio bancario:
- **Union types literales** (`ChannelName`, `PeriodFilter`, `AlertSeverity`, `SlaStatus`): evitan errores de escritura en tiempo de compilación. Si alguien escribe `'App Movil'` sin tilde, TypeScript falla antes de ejecutar.
- **Interfaces** (`MonthlyChannelRecord`, `ChannelSummary`, `CreditProductPortfolio`, `RiskAlert`): documentan exactamente qué campos tiene cada registro y permiten autocompletado en todo el editor.

### `src/data/financialData.ts` — Datos sintéticos determinísticos
Genera 60 registros (`12 meses × 5 canales`), el portafolio de crédito por producto (`Vivienda`, `Libre Inversión`, `Tarjeta de Crédito`, `Vehículo`, `Microcrédito`) y 6 alertas realistas.
- **¿Por qué determinístico (sin `Math.random()`)?** Porque los gráficos, métricas y pruebas automatizadas producen siempre los mismos números reproducibles en cualquier máquina y en CI.

### `src/utils/metrics.ts` — Lógica analítica pura
Separa las matemáticas y transformaciones de los componentes visuales:
- `computeGlobalSuccessRate(records)`: calcula la tasa de éxito **ponderada por volumen** (`sum(exitosas) / sum(totales) * 100`), no un promedio simple de porcentajes (detalle importante en analítica financiera).
- `computeMoMVariation(current, previous)`: calcula la variación porcentual mes a mes y protege contra división por cero (`previous === 0`).
- `aggregateChannelSummaries(records)`: agrupa registros mensuales por canal usando un `Map`, calcula el promedio de latencia P95 y evalúa si está `'En Meta'` o `'En Alerta'` frente a `slaTargetMs`.
- `sortChannelsByMetric(channels, sortKey, direction)`: ordena de forma **inmutable** (`[...channels].sort(...)`).
- `filterAlerts(alerts, options)`: combina filtro por severidad, canal y búsqueda case-insensitive en título, ID, categoría o resumen.

### `src/App.tsx` — Contenedor principal
Centraliza el estado compartido (`activeTab`, `selectedChannel`, `selectedPeriod`, `isDark`):
- Aplica/quita la clase `.dark` en `document.documentElement` mediante `useEffect` para que Tailwind CSS v4 cambie el tema.
- Usa `useMemo` para recalcular `filteredRecords` solo cuando cambia el periodo o el canal.

### Componentes de interfaz (`src/components/`)
- **`Header.tsx`**: barra superior con branding de *Banco Caribe Digital*, pestañas con `role="tab"` y `aria-selected` (buena práctica de accesibilidad que además facilita los tests), contador de alertas abiertas y botón de tema oscuro/claro.
- **`FilterBar.tsx`**: pills para elegir canal y `<select>` para trimestre (`Q1`–`Q4` o `Año Completo`).
- **`KpiCard.tsx`**: tarjeta reutilizable con badge de variación `MoM`. Incluye la prop `invertDeltaColor`: en métricas como **PAR30** (cartera vencida > 30 días), bajar es positivo (verde) y subir es negativo (rojo).
- **`OverviewTab.tsx`**: muestra las 4 tarjetas KPI, un `ComposedChart` de Recharts (área para volumen en millones + línea en segundo eje Y para tasa de éxito %) y un `BarChart` horizontal por canal.
- **`ChannelsSlaTab.tsx`**: gráfico comparativo de barras (`p95LatencyMs` vs `slaTargetMs`) y tabla interactiva con ordenamiento ascendente/descendente al hacer clic en los encabezados.
- **`AlertsRiskTab.tsx` + `AlertDetailDrawer.tsx`**: gráfico de `PAR30` vs `PAR90` por producto, filtros locales de severidad y búsqueda, y un drawer modal accesible (`role="dialog"`, `aria-modal="true"`) al hacer clic en cualquier alerta.

### Pruebas (`src/utils/metrics.test.ts` y `src/App.test.tsx`)
- **`metrics.test.ts`**: pruebas unitarias puras (rápidas y sin DOM) que validan fórmulas y casos borde (arreglo vacío, división por cero, inmutabilidad).
- **`App.test.tsx`**: pruebas de integración de UI con `@testing-library/react` y `@testing-library/user-event` que simulan a un usuario real cambiando de pestaña, buscando `"Microcrédito"` y abriendo el panel de detalle.
- **`src/test/setup.ts`**: registra matchers de `jest-dom` (`toBeInTheDocument()`) y agrega un polyfill liviano de `ResizeObserver` requerido por `ResponsiveContainer` de Recharts en `jsdom`.

---

## 3. Preguntas típicas de entrevista (basadas en este código)

1. **¿Por qué separaste `src/utils/metrics.ts` de los componentes React?**
   *Respuesta:* Para cumplir con el principio de responsabilidad única. Las funciones puras (sin estado ni DOM) son muy fáciles de probar con Vitest, se pueden reutilizar en varias vistas (`OverviewTab` y `ChannelsSlaTab`) y mantienen los componentes enfocados solo en presentación e interacción.

2. **¿Por qué calculaste la tasa de éxito ponderada y no el promedio simple de las tasas mensuales?**
   *Respuesta:* Porque cada canal y mes tiene volúmenes muy distintos (`App Móvil` mueve millones de transacciones y `Sucursal` cientos de miles). Un promedio simple daría el mismo peso a ambos y distorsionaría el KPI real del banco.

3. **¿Para qué usaste `useMemo` en `App.tsx` y `OverviewTab.tsx`?**
   *Respuesta:* Para memorizar resultados derivados costosos (filtrado de registros y agregaciones para gráficos) y evitar recalcularlos en renders donde las dependencias no cambiaron (por ejemplo, al cambiar el tema oscuro/claro o abrir el drawer de una alerta).

4. **¿Qué ventaja te da TypeScript en modo `strict` en un dashboard financiero?**
   *Respuesta:* Detecta errores antes de producción: valores `undefined` en meses faltantes (`latestMonth?.par30Rate ?? 0`), nombres de canales inválidos gracias a los union types (`ChannelName`), y contratos claros en props y funciones de cálculo.

5. **¿Por qué no usaste Redux o Zustand en este proyecto?**
   *Respuesta:* Porque el estado compartido es pequeño (4 variables: pestaña activa, canal, periodo y tema). Elevar el estado a `App.tsx` mantiene el código simple, legible y sin dependencias innecesarias. Si el proyecto creciera con múltiples módulos y caché de API, agregaría **TanStack Query** para estado de servidor.

6. **¿Cómo funciona `sortChannelsByMetric` sin romper la reactividad de React?**
   *Respuesta:* `Array.prototype.sort()` muta el arreglo original en memoria. Al hacer `[...channels].sort(...)` devolvemos una nueva referencia, garantizando inmutabilidad y evitando efectos secundarios inesperados.

7. **¿Qué significa `PAR30` y por qué `KpiCard` tiene `invertDeltaColor`?**
   *Respuesta:* `PAR30` (*Portfolio at Risk > 30 days*) mide el porcentaje de la cartera de crédito con mora superior a 30 días. A diferencia de las transacciones o la cartera activa, un aumento en PAR30 es desfavorable; `invertDeltaColor` invierte la semántica visual para que una caída en mora se muestre en verde.

8. **¿Cómo probaste los componentes con Recharts en Vitest?**
   *Respuesta:* Vitest corre en `jsdom`, que no implementa `ResizeObserver` (usado por `ResponsiveContainer` de Recharts). En `src/test/setup.ts` definí un mock mínimo de `ResizeObserver` y luego probé flujos reales de usuario con `Testing Library` (`getByRole`, `getByLabelText`, `userEvent.click`, `userEvent.type`).

9. **¿Cómo conectarías este dashboard a un backend real (Spring Boot o FastAPI)?**
   *Respuesta:* Crearía una capa `src/services/analyticsApi.ts` con funciones tipadas que consuman endpoints como `GET /api/v1/channels/metrics?period=Q4&channel=App%20M%C3%B3vil` y `GET /api/v1/alerts`, manejando estados de `loading`, `error` y caché con `TanStack Query`, sin tener que reescribir los componentes visuales ni las interfaces de `src/types/analytics.ts`.

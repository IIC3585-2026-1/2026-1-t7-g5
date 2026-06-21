# Crypto Dashboard con islas

## Arquitectura

Las responsabilidades se distribuyen de la siguiente manera:

- **Astro — océano estático:** obtiene los datos iniciales durante el build y genera el layout, header, footer y listado de activos como HTML estático.
- **Vue — isla de configuración:** se hidrata inmediatamente con `client:load` y maneja la búsqueda y selección mediante estado reactivo y `v-model`.
- **Svelte — isla de datos en tiempo real:** se hidrata con `client:visible`, consulta precios cada cinco segundos y muestra su variación de 24 horas.
- **Tailwind CSS:** define el diseño responsive y los estilos visuales.

Flujo:

Astro obtiene los activos - Vue cambia la selección - emite crypto-changed
- Svelte recibe la selección - consulta precios - actualiza tarjetas y gráficos

## API utilizada

Utilizamos la API de [CoinGecko](https://docs.coingecko.com/) porque permite consultar metadatos, imágenes, precios y variaciones porcentuales usando identificadores consistentes, sin exigir autenticación.

Se consumen dos endpoints:

- [`/coins/markets`](https://docs.coingecko.com/reference/coins-markets): Astro obtiene los datos principales durante la generación estática.
- [`/simple/price`](https://docs.coingecko.com/reference/simple-price): Svelte consulta el precio en USD y la variación de 24 horas de los activos seleccionados.

Se compararon distintas APIs, considerando facilidad de integración, datos disponibles y documentación. Su API sin clave aplica límites variables por IP, el polling puede recibir temporalmente error `429`. La aplicación muestra el error y vuelve a intentar en el siguiente ciclo.

Como respaldo ante un `429` durante la demo, el video [`API 200.mp4`](./API%20200.mp4) muestra el polling funcionando con respuestas exitosas.

## Archivos principales

| Archivo | Responsabilidad |
| --- | --- |
| `src/pages/index.astro` | Página principal. Obtiene los datos iniciales e integra las islas con `client:load` y `client:visible`. |
| `src/layouts/Layout.astro` | Documento HTML base, metadatos, estilos globales y composición de header, contenido y footer. |
| `src/components/Header.astro` | Encabezado y navegación estáticos. |
| `src/components/Footer.astro` | Pie de página estático. |
| `src/components/CryptoList.astro` | Genera la grilla estática de criptomonedas. |
| `src/components/CryptoCard.astro` | Representa nombre, símbolo, imagen y ranking de cada activo. |
| `src/components/CryptoSelector.vue` | Búsqueda, checkboxes y selección reactiva. Emite `crypto-changed` cuando cambia la configuración. |
| `src/components/LiveCryptoPrices.svelte` | Escucha la selección, realiza polling, maneja carga y errores, y escribe precios y variaciones de 24 horas. Limpia el intervalo y listeners en `onDestroy`. |
| `src/lib/coingecko.ts` | Cliente del endpoint de mercados y datos de respaldo para respuestas `429` durante el build. |
| `src/lib/crypto-events.ts` | Elemento compartido del evento y almacenamiento temporal de la última selección. |
| `src/styles/global.css` | Importación de Tailwind, paleta y estilos base. |
| `astro.config.mjs` | Integraciones de Vue, Svelte y Tailwind con Astro/Vite. |
| `svelte.config.js` | Preprocesamiento de los componentes Svelte. |
| `tsconfig.json` | Configuración de TypeScript basada en Astro. |
| `public/` | Recursos estáticos copiados directamente al build |

## Instalación y ejecución

Se requiere Node.js 22.12 o superior.

```bash
nvm use 22
npm ci
npm run dev
```

La app estará en `http://localhost:4321`.

## Uso de IA

El trabajo se dividió en tarjetas de Jira para implementar y revisar incrementalmente la base Astro/Vue, el polling de Svelte, la hidratación con `client:visible`, la comunicación por eventos y el gráfico de variación de 24 horas.

Se utilizó inteligencia artificial como herramienta de apoyo en las siguientes tareas:

- Comparar alternativas de APIs públicas y encontrar la API que finalmente utilizamos.
- Comprender contenidos del curso y generar resúmenes sobre Astro y arquitectura de islas.
- Descomponer el trabajo en tareas pequeñas para reflejarlas en tarjetas de Jira.
- Apoyar la escritura y revisión de código.

# Actualización de Parcela — 29 de noviembre de 2026

Comparación de la carpeta entregada `ACTUALIZADO` con la rama oficial `main`, tomando como base el commit `d0b5b5d`. La entrega contenía 13 archivos modificados, cinco archivos nuevos de código o evidencia y un video de 68 segundos. Todos los archivos versionados de la base siguen presentes en la entrega.

## Cambios incorporados

| Área | Antes | Ahora | Archivos principales |
| --- | --- | --- | --- |
| Flujo de ahorro | Metas y movimientos simulados en el navegador | Creación, aporte y retiro con firma mediante el proveedor de Phantom en Devnet | `apps/web/src/app.tsx` |
| Cliente de red | Prueba local del programa | Lectura de metas y bóvedas, instrucciones desde el IDL, actividad, estados de confirmación y recuperación de intentos pendientes | `apps/web/src/devnet.ts`, `apps/web/src/parcela-idl.json` |
| Datos de la meta | Saldo y movimientos guardados localmente | Saldo y actividad consultados en la red; nombre, cultivo y frecuencia por wallet y lote en el navegador | `apps/web/src/goal.ts` |
| Evidencia | Guía para desplegar y conectar | Registros de creación, aporte y retiro en Devnet y script de prueba reproducible | `doc/evidencia-*.json`, `packages/solana-client/prove-devnet.mjs` |
| Emprendimientos | Simulador de negocios ficticios | Textos que identifican los escenarios como ilustrativos | `apps/web/src/ventures.tsx` |
| Dependencias | React y Three.js en la web | Cliente Solana, Buffer, bs58 y tipos de Node incorporados a la web | `apps/web/package.json`, `pnpm-lock.yaml` |
| Documentación | Estado previo centrado en la simulación | Estado actualizado del flujo en Devnet y pruebas registradas | `doc/DEVNET.md`, `doc/INFORME-DEL-PROYECTO.md`, `doc/PLAN-DE-CONSTRUCCION.md` |

El programa Rust, la cartografía, los iconos y el motor del terreno conservan el contenido de la base. La actualización integra el programa existente con la web.

## Mejoras realizadas al integrar la entrega

| Mejora | Resultado |
| --- | --- |
| Sección **Ver demo** | Video con controles, reproducción manual, portada, descarga, resumen y tres comprobantes en Explorer |
| Archivo de video | MP4 H.264/AAC de 1920 × 1080, 68 segundos; metadatos al inicio para facilitar la reproducción progresiva |
| Carga del video | A demanda, sin reproducción automática; fuera de la precaché de la PWA |
| README | Banner SVG, etiquetas del stack, problema, solución, público, funcionalidades, tablas, tres diagramas Mermaid, instalación y créditos |
| Configuración pública | `.env.example` con el RPC y el mint de USDC de prueba de seis decimales |
| Guía y programa | Ruta local genérica, referencias al historial oficial y estado del programa alineado con la entrega |
| Pruebas de reglas | Cuatro pruebas de importes, etapas y retiros, cuidado mensual y preferencias separadas por wallet y lote |

### Instalación reproducible

La instalación inicial rechazó tres versiones por la antigüedad mínima exigida por pnpm. Se consultaron sus metadatos oficiales, se comprobó la compatibilidad con los rangos de los paquetes consumidores y se ajustaron sus entradas del lockfile:

| Dependencia transitiva | Versión de la entrega | Versión integrada |
| --- | --- | --- |
| `caniuse-lite` | `1.0.30001829` | `1.0.30001828` |
| `cross-spawn` | `7.1.1` | `7.0.6` |
| `lru-cache` | `11.5.4` | `11.5.3` |

La instalación con lockfile congelado pasó la política de dependencias. El workspace usa `.pnpm-store` y declara `allowBuilds: false` para las extensiones nativas opcionales `bigint-buffer`, `bufferutil` y `utf-8-validate`. La aplicación conserva sus alternativas JavaScript. Esta declaración es compatible con [pnpm desde la versión 10.26](https://github.com/pnpm/pnpm.io/blob/main/versioned_docs/version-10.x/settings.md#allowbuilds).

## Validación de esta revisión

| Comprobación | Resultado |
| --- | --- |
| Instalación con `--frozen-lockfile` | Completada tras ajustar las tres versiones |
| Tipos y compilación de producción | Completados con TypeScript, Vite y generación del service worker |
| Pruebas de reglas de ahorro | Cuatro pruebas aprobadas |
| Video en navegador | Duración de 68 segundos, carga sin error, reproducción y pausa comprobadas, sin autoplay |
| Diseño responsive | Demo revisada a 1440 px y 320 px, sin desbordamiento horizontal |
| Simulador | Escenario base de Yungas Tostado: Bs 108 por Bs 100; escenario adverso: Bs 36 |
| README | Enlaces locales existentes, tres bloques Mermaid y SVG válido |
| IDL y registros | Misma dirección del programa en el IDL y en ambos archivos de evidencia |
| Consulta adicional de Devnet | El RPC público respondió HTTP 429; los registros entregados quedan disponibles para revisión en Explorer |

Vite advierte que dos paquetes JavaScript superan 500 kB. La escena 3D ya se carga mediante una importación dinámica. La prueba con la extensión Phantom instalada, las firmas desde dispositivos físicos y la ejecución de la prueba del programa contra un validador local quedan para la verificación de dispositivo y red.

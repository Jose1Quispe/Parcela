<p align="center">
  <img src="doc/assets/banner.svg" alt="Parcela — Tu ahorro también crece" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Solana-Devnet-9945FF?style=flat-square" alt="Solana Devnet" />
  <img src="https://img.shields.io/badge/Anchor-1.2.2-5C7CFA?style=flat-square" alt="Anchor 1.2.2" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?style=flat-square" alt="TypeScript 6" />
  <img src="https://img.shields.io/badge/Node.js-24_LTS-339933?style=flat-square" alt="Node.js 24 LTS" />
  <img src="https://img.shields.io/badge/pnpm-10.33-F69220?style=flat-square" alt="pnpm 10.33" />
  <img src="https://img.shields.io/badge/PWA-3D-D9ED9B?style=flat-square" alt="PWA con escena 3D" />
</p>

<p align="center">
  <strong>Parcela ayuda a estudiantes a ahorrar para una meta mediante un cultivo digital que crece con el saldo confirmado de su bóveda en Solana Devnet.</strong>
</p>

Proyecto para **Dev3pack Global Hackathon 2026**, desde La Paz, Bolivia. Esta versión usa **tokens de prueba**. Emprendimientos es un simulador con negocios ficticios y cifras ilustrativas.

## 🎬 Demo

[![Demostración de Parcela: crear una meta, aportar y retirar en Devnet](apps/web/public/demo/parcela-demo.jpg)](apps/web/public/demo/parcela-demo.mp4)

**[Ver el video de 1 min 08 s](apps/web/public/demo/parcela-demo.mp4)**. En la aplicación, pulsa **Ver demo**: el video tiene controles, reproducción manual, un resumen del recorrido y enlaces a los comprobantes. No necesitas conectar una wallet para verlo.

La grabación muestra una meta de 10 tokens SPL de prueba, un aporte de 3 y un retiro de 1. Se realizó en Chromium con un firmante de desarrollo; las transacciones se enviaron a Devnet. El flujo de usuario de la app solicita firmas a Phantom. La prueba con la extensión instalada y con teléfonos físicos se realiza por separado.

| Evidencia del recorrido grabado | Resultado | Comprobante |
| --- | --- | --- |
| Crear una meta | Bóveda y objetivo en Devnet | [Creación](https://explorer.solana.com/tx/2ZVxd4v6AjffrG3iu4qwacRMUjUuHbK3oDif5m1AYa56crSSib5ok1NJwZEA2GvcseNQUhcKsu1ifPntPzvgHvQC?cluster=devnet) |
| Aportar 3 | Avance del 30 % y etapa Brote | [Aporte](https://explorer.solana.com/tx/3BKZQKdmQEvDw627FgKf6SojMw2D2YLa2APTnfbFsRbGPj8k6cQYJUhWVoNzAtfobqxCTCtY5iYTXRNR4TCZXvP5?cluster=devnet) |
| Retirar 1 | Saldo de 2, avance del 20 % y etapa Semilla | [Retiro](https://explorer.solana.com/tx/21ykuBtqnnkTP37JmSgFCM55X4Z98SX5VY1q83VAqkWYV6ZgaSKVKroWh7HixUc81FMMMGFKFkQ9UFktc9LZiLGh?cluster=devnet) |

Registros completos: [evidencia-web-devnet.json](doc/evidencia-web-devnet.json) y [evidencia-devnet.json](doc/evidencia-devnet.json).

## 🌱 Problema y solución

Apartar dinero varias veces para una laptop, materiales o un viaje exige constancia. Para estudiantes con ingresos irregulares, el dinero de una meta puede mezclarse con el gasto diario y el avance deja de ser visible.

**Parcela vincula una meta con una bóveda y una parcela visual.** Cada aporte confirmado hace avanzar el cultivo; un retiro ajusta el saldo y su etapa. El usuario también ve los importes, el porcentaje y la actividad, sin depender de interpretar la escena.

| Necesidad | Cómo la resolvemos |
| --- | --- |
| Reservar fondos para una compra | Una meta y su cuenta de tokens, con el dueño registrado en el programa |
| Entender cuánto falta | Saldo de la bóveda, objetivo, porcentaje y etapa del cultivo |
| Retomar el hábito | Café, maíz o cacao y una señal de cuidado según la frecuencia de aportes |
| Recuperar fondos | Retiro con firma del dueño hacia su propia cuenta de tokens |
| Comprobar los movimientos | Actividad confirmada y enlaces públicos a Solana Explorer |

La hipótesis es que ver crecer el cultivo anima a volver a aportar. El piloto propuesto compara esta experiencia con una barra de progreso y mide el segundo aporte en un día distinto durante 14 días. Esa mejora de hábito todavía debe validarse.

## 👥 Público objetivo

| Público | Necesidad y participación |
| --- | --- |
| Estudiantes universitarios de La Paz | Ahorrar con aportes pequeños para una laptop, materiales de estudio o un viaje |
| Universidades y comunidades estudiantiles | Organizar un piloto y observar comprensión, activación y uso repetido |
| Cooperativas y fintechs | Evaluar una experiencia de ahorro por metas para ofrecer a sus usuarios |

El modelo propuesto es **B2B2C**: acceso sin cargo para el estudiante y un piloto o licencia para la institución. La disposición a pagar y los resultados del piloto siguen por validar.

## 🧩 Qué incluye esta versión

| Módulo | Comportamiento actual |
| --- | --- |
| Mis parcelas | Seis lotes por wallet, creación de metas, aportes y retiros en Devnet |
| Wallet | Conexión con el proveedor de Phantom y firma explícita de cada operación |
| Escena 3D | Terreno de Quri-Ñawi, tres cultivos, selección de lotes y vista satelital de respaldo |
| Progreso y cuidado | Etapa calculada desde el saldo; ritmo semanal, quincenal o mensual con tres días de margen |
| Actividad | Movimientos de la bóveda y comprobantes en Explorer |
| Vista pública | Consulta de una meta de ejemplo sin conectar una wallet |
| Emprendimientos | Tres negocios ficticios y escenarios adverso, base y favorable, en bolivianos |
| Demo | Video integrado, resumen del recorrido y enlaces a sus transacciones |
| PWA | Manifiesto, iconos y caché de la interfaz; operaciones y saldos actualizados requieren conexión |

| Avance de la meta | Etapa |
| --- | --- |
| Menos del 25 % | Semilla |
| Desde 25 % hasta menos de 50 % | Brote |
| Desde 50 % hasta menos de 100 % | Desarrollo |
| Desde 100 % | Cosecha |

Un retiro puede hacer que el cultivo vuelva a una etapa anterior. Superar la meta conserva Cosecha y muestra el saldo completo. El video se carga a demanda y queda fuera de la precaché de la PWA.

## 🏗️ Arquitectura

```mermaid
flowchart LR
    U[Estudiante] --> WEB[React + TypeScript / PWA]
    WEB --> WALLET[Phantom]
    WALLET -->|Transacción firmada| WEB
    WEB <-->|Cuentas, envío y confirmación| RPC[RPC de Solana Devnet]
    RPC --> PROGRAM[Programa Parcela / Anchor]
    PROGRAM --> GOAL[Meta PDA]
    PROGRAM --> TOKEN[SPL Token Program]
    TOKEN --> VAULT[Bóveda ATA de la meta]
    WEB --> SCENE[Three.js / cultivo y progreso]
    WEB --> LOCAL[localStorage / nombre, cultivo y frecuencia]
    WEB --> EXPLORER[Solana Explorer]
    WEB --> VIDEO[Video demo / archivo MP4]
```

El prototipo usa una web estática, sin backend propio ni base de datos. La wallet conserva las claves; el programa verifica la autoridad y las cuentas de tokens.

| Dato | Fuente y responsabilidad |
| --- | --- |
| Dueño, identificador, mint y monto objetivo | Cuenta `Goal` del programa, derivada con `goal`, dueño e identificador |
| Saldo | ATA del token con la PDA de la meta como autoridad |
| Nombre, cultivo y frecuencia | Navegador, asociados a la wallet y al lote |
| Etapa y porcentaje | Derivados del saldo y del objetivo en la interfaz |
| Actividad y confirmación | RPC de Devnet; deduplicación por firma |
| Intento pendiente | Firma y vigencia conservadas para comprobar el envío antes de reintentar |

### Flujo de un aporte

```mermaid
sequenceDiagram
    actor Usuario
    participant Web as Parcela
    participant Wallet as Phantom
    participant Red as Solana Devnet
    participant Boveda as Bóveda de la meta
    Usuario->>Web: Indica el monto
    Web->>Wallet: Solicita firma del aporte
    Wallet-->>Web: Transacción firmada
    Web->>Red: Envía y conserva la firma
    Red->>Boveda: Ejecuta la transferencia validada
    Web->>Red: Consulta confirmación y saldo
    Red-->>Web: Estado y saldo disponible
    Web-->>Usuario: Actualiza cultivo, actividad y enlace a Explorer
```

## 🧭 Casos de uso

```mermaid
flowchart TB
    VISITA[Visitante] --> DEMO[Ver la demo]
    VISITA --> PUBLICA[Consultar una meta pública]
    VISITA --> SIM[Comparar escenarios de emprendimientos]
    DUENO[Estudiante con wallet] --> CONECTAR[Conectar Phantom]
    CONECTAR --> CREAR[Crear meta y elegir cultivo]
    CONECTAR --> APORTAR[Aportar tokens de prueba]
    CONECTAR --> RETIRAR[Retirar a su propia wallet]
    CONECTAR --> CONSULTAR[Consultar saldo y actividad]
    CREAR --> FIRMA[Firma y validación del programa]
    APORTAR --> FIRMA
    RETIRAR --> FIRMA
```

| Caso | Requisito | Resultado |
| --- | --- | --- |
| Ver demo o meta pública | Navegador y conexión | Comprender el recorrido sin conectar una wallet |
| Crear meta | Phantom, SOL de Devnet y un lote libre | Objetivo y bóveda registrados; nombre y preferencias guardados localmente |
| Aportar | Tokens de prueba del mint de la meta y SOL para comisiones | Transferencia a la bóveda y actualización del cultivo |
| Retirar | Firma del dueño y saldo suficiente | Tokens devueltos a la cuenta del dueño |
| Recargar o cambiar de wallet | RPC disponible | Consulta de las cuentas de la wallet seleccionada |
| Comparar emprendimientos | Monto y escenario | Cálculo ilustrativo, sin transferir fondos |

## 🛠️ Stack y estructura

| Capa | Tecnología |
| --- | --- |
| Interfaz | React 19, TypeScript 6 y Vite 8 |
| Escena | Three.js y cartografía de Quri-Ñawi |
| Wallet y red | Proveedor de Phantom, `@solana/web3.js` 1.99 y RPC de Devnet |
| Programa | Rust, Anchor 1.2.2 y SPL Token Program clásico |
| PWA | `vite-plugin-pwa` y Workbox |
| Monorepo | Node.js 24, pnpm workspaces y lockfiles de pnpm y Cargo |

```text
Parcela/
├── apps/web/
│   ├── public/            # Video demo, portada, fuentes, iconos y cartografía
│   ├── src/
│   │   ├── app.tsx        # Wallet, navegación y operaciones de ahorro
│   │   ├── devnet.ts      # Cuentas, instrucciones, historial y confirmación
│   │   ├── goal.ts        # Preferencias, montos, etapas y cuidado
│   │   ├── demo.tsx       # Reproductor y comprobantes de la demo
│   │   ├── terrain*.ts*   # Escena 3D y su integración con React
│   │   ├── ventures.tsx   # Simulador de emprendimientos
│   │   └── parcela-idl.json
│   └── test/              # Pruebas de reglas de ahorro
├── packages/solana-client/
│   ├── test-vault.mjs     # Prueba de integración con validador local
│   └── prove-devnet.mjs   # Registro reproducible de operaciones de prueba
├── programs/parcela/     # Programa Anchor
├── doc/                  # Guías, arquitectura, banner y evidencia pública
├── .env.example          # Configuración pública de la web
├── Anchor.toml
├── Cargo.toml
├── pnpm-workspace.yaml
└── README.md
```

## 🚀 Ejecutar el proyecto

Necesitas **Node.js 24** y **pnpm 10.33.0**. Para compilar el programa también necesitas Rust, Anchor y Agave; en Windows se usa Ubuntu en WSL2 para esa parte.

```bash
git clone https://github.com/Jose1Quispe/Parcela.git
cd Parcela
pnpm install --frozen-lockfile
pnpm dev
```

Abre la dirección local que imprime Vite, normalmente `http://localhost:5173`. En PowerShell puedes usar `pnpm.cmd` en lugar de `pnpm`.

La configuración por defecto apunta a Devnet. Si necesitas cambiar el RPC, copia `.env.example` a `.env.local` y reinicia Vite.

| Variable | Valor por defecto / uso |
| --- | --- |
| `VITE_PARCELA_RPC_URL` | `https://api.devnet.solana.com`; debe apuntar a Solana Devnet |
| `VITE_PARCELA_MINT` | USDC de prueba de Circle: `4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU`; el cliente usa tokens de seis decimales |

Las variables `VITE_` son públicas. Las claves privadas y los keypairs permanecen fuera del repositorio. El ID del programa se obtiene del IDL incluido en la web.

### Comandos de verificación

| Comando | Propósito |
| --- | --- |
| `pnpm check` | Comprobar tipos de la web |
| `pnpm --filter @parcela/web test` | Probar importes, etapas, persistencia y cuidado |
| `pnpm build` | Generar la PWA estática en `apps/web/dist/` |
| `pnpm preview` | Servir la compilación y revisar el service worker |
| `pnpm test:program` | Probar la bóveda contra un validador local con el programa desplegado |

Las instrucciones de `anchor build`, generación de IDL y arranque del validador están en [DEVNET.md](doc/DEVNET.md#compilación-y-prueba-local). El script `prove:devnet` del cliente realiza operaciones en Devnet con una cuenta de prueba indicada por `PARCELA_DEVNET_KEYPAIR`; no hace falta ejecutarlo para ver la app o el video.

### Probar con tu wallet

1. Habilita Solana Devnet en Phantom y conecta la cuenta desde Parcela.
2. Consigue [SOL de prueba](https://faucet.solana.com/) para comisiones y [USDC de prueba](https://faucet.circle.com/) para los aportes.
3. Crea una meta de 10, aporta 3 y retira 1. Firma cada operación.
4. Comprueba el saldo de 2 y abre los comprobantes en Explorer.

El RPC público puede aplicar límites. La instalación y la firma en teléfonos físicos siguen pendientes de validación. La interfaz puede almacenarse en caché, pero consultar saldos, firmar y enviar operaciones requiere conexión.

## 🔎 Red y documentación

| Recurso | Dirección o enlace |
| --- | --- |
| Repositorio oficial | [Jose1Quispe/Parcela](https://github.com/Jose1Quispe/Parcela) |
| Programa en Devnet | [`AuaJN5yYnswdxNh8PBiFf7w9HGU1Uv1mCB7T6f75C7rD`](https://explorer.solana.com/address/AuaJN5yYnswdxNh8PBiFf7w9HGU1Uv1mCB7T6f75C7rD?cluster=devnet) |
| Meta pública de ejemplo | [`UbGgLamG4NqCzDG4ffRqfYAdeTda1togCCK74mph8gB`](https://explorer.solana.com/address/UbGgLamG4NqCzDG4ffRqfYAdeTda1togCCK74mph8gB?cluster=devnet) |
| Producto y arquitectura | [Informe del proyecto](doc/INFORME-DEL-PROYECTO.md) |
| Estado e hitos | [Plan de construcción](doc/PLAN-DE-CONSTRUCCION.md) |
| Recorrido de revisión | [Guía de revisión](doc/GUIA-DE-REVISION.md) |
| Comparación de esta entrega | [Cambios y validación del 29 de noviembre](doc/ACTUALIZACION-2026-11-29.md) |
| Programa, wallets y evidencia | [Guía de Devnet](doc/DEVNET.md) |
| Escenarios y supuestos | [Emprendimientos](doc/EMPRENDIMIENTOS.md) |

## Créditos

Proyecto presentado por **[Jose Luis Quispe Vargas](https://github.com/Jose1Quispe)**. La cartografía se adapta de Quri-Ñawi. La imagen satelital usa [EOxCloudless de EOX IT Services GmbH](https://cloudless.eox.at), con datos Copernicus Sentinel modificados de 2016, bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Los ríos proceden de colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), bajo ODbL. La tipografía Inter conserva su [licencia](apps/web/public/fonts/LICENSE-inter.txt).

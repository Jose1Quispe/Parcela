# Parcela — Informe del proyecto

**Proyecto en una frase.** Parcela ayuda a estudiantes a ahorrar para una meta concreta mediante un cafetal digital que crece con cada avance confirmado de su ahorro.

**Etapa.** Propuesta de producto y especificación del prototipo para Dev3pack Global Hackathon 2026.

El [plan de construcción del monorepo local](PLAN-DE-CONSTRUCCION.md) amplía la propuesta con una PWA, selección de cultivos, escena 3D y reglas de cuidado. El cafetal único sigue siendo el primer recorrido para comprobar el ahorro de punta a punta.

## Índice

1. [Problema y usuarios](#problema-y-usuarios)
2. [Solución y experiencia](#solución-y-experiencia)
3. [Alcance del prototipo](#alcance-del-prototipo)
4. [Arquitectura y datos](#arquitectura-y-datos)
5. [Stack tecnológico y recursos](#stack-tecnológico-y-recursos)
6. [Pruebas y criterios de entrega](#pruebas-y-criterios-de-entrega)
7. [Modelo de negocio y validación](#modelo-de-negocio-y-validación)
8. [Plan de construcción y presentación](#plan-de-construcción-y-presentación)
9. [Estructura del monorepo](#estructura-del-monorepo)

## Problema y usuarios

Ahorrar para una laptop, materiales de estudio o un viaje requiere apartar dinero varias veces. Para un estudiante que recibe ingresos irregulares, el dinero disponible para gastar y el reservado para una meta pueden terminar en el mismo lugar. Una nota, una planilla o el saldo de la cuenta ayudan a llevar el registro, pero exigen volver a calcular cuánto falta o revisar otra pantalla.

El primer público son estudiantes universitarios de La Paz que tienen una compra concreta en mente y pueden hacer aportes pequeños a lo largo del mes. La hipótesis es que **separar los fondos y hacer visible cada avance** aumenta la probabilidad de volver a aportar. En una entrevista importa conocer cómo resolvieron su última meta y cuándo dejaron de aportar. La preferencia por el diseño del cafetal se mide aparte del hábito.

| Persona | Qué quiere resolver | Resultado esperado |
| --- | --- | --- |
| Estudiante que ahorra para una compra | Saber cuánto reservó, cuánto falta y cómo recuperar los fondos si los necesita | Puede aportar, consultar y retirar con claridad |
| Universidad o comunidad estudiantil | Probar una herramienta de ahorro con un grupo accesible | Puede organizar un piloto y observar su uso |
| Cooperativa o fintech | Conseguir que más usuarios mantengan una meta de ahorro activa | Puede licenciar la experiencia si mejora la frecuencia de aportes |

Qapital ya ofrece ahorro automatizado y metas con seguimiento visual. La diferencia que Parcela debe demostrar es si el cafetal hace que el avance se recuerde y que la persona decida volver a aportar. [Ahorro por metas en Qapital](https://www.qapital.com/saving/)

## Solución y experiencia

Cada meta tiene un monto objetivo, un saldo y una parcela. La escena muestra el avance del saldo disponible en relación con el monto objetivo. La persona puede leer la cantidad ahorrada y la que falta sin interpretar la ilustración. Al retirar, el cafetal refleja el nuevo saldo y la app conserva el movimiento en la actividad.

1. **Crear una meta.** La persona conecta su wallet, escribe un nombre como «Mi primera laptop» y define el monto. La app identifica claramente que está en una red de prueba.
2. **Aportar.** El usuario indica cuánto quiere apartar, revisa el origen y el destino y firma en su wallet. La app muestra el estado pendiente hasta comprobar la transacción.
3. **Ver el avance.** La app consulta el saldo de la bóveda y actualiza el cafetal. En la actividad aparece el movimiento con un enlace a Solana Explorer.
4. **Retirar.** El dueño firma el retiro hacia su propia wallet. Al confirmarse, se actualizan el saldo, el monto faltante y la etapa del cafetal.

| Saldo frente a la meta | Etapa del cafetal | Qué ve la persona |
| --- | --- | --- |
| Desde 0 % hasta menos de 25 % | Semilla | Tierra preparada y primeras semillas |
| Desde 25 % hasta menos de 50 % | Brote | Brotes visibles en los surcos |
| Desde 50 % hasta menos de 100 % | Floración | Plantas desarrolladas y flores |
| Desde 100 % | Cosecha | Cafetal maduro y meta alcanzada |

Con una meta de 10 unidades de prueba, un aporte de 3 cambia la parcela de semilla a brote. Un retiro posterior de 1 deja 2 en la meta y actualiza la etapa a semilla. La pantalla sigue mostrando el retiro en el historial y explica el cambio de saldo en lenguaje común. Si la persona supera la meta, la cosecha se mantiene y se muestra el saldo completo.

La dirección visual toma la lectura isométrica por lotes de Arvora y Caféra como referencia. La escena de Parcela será un cafetal propio inspirado en los Yungas, con surcos, plantas y cambios de altura reconocibles a escala móvil. Para el prototipo basta una escena 2.5D con capas ilustradas y transiciones ligeras. Los controles se pueden usar con teclado y el nombre de la etapa y el porcentaje están disponibles para el lector de pantalla. La escena respeta la preferencia de movimiento reducido.

## Alcance del prototipo

| Prioridad | Alcance |
| --- | --- |
| Entrega principal | Una app web adaptable, una meta activa visible, una wallet compatible, un activo de prueba, aporte, retiro, saldo, cuatro etapas y actividad reciente |
| Evidencia técnica | Programa de Anchor en Devnet, dirección del programa, bóveda vinculada a la meta y firmas de transacciones consultables en Explorer |
| Después del primer piloto | Varias metas, recordatorios, aportes recurrentes y sincronización de nombres de metas entre dispositivos |
| Evolución financiera | Integración con una entidad para operar con fondos reales. Los rendimientos requerirían un producto financiero específico. Cualquier crédito futuro usaría activos elegibles como respaldo y reglas de garantía claras |

La parcela es la representación del saldo. En el prototipo, las plantas corresponden a etapas visuales calculadas por la app y el único activo que se transfiere es el token de prueba.

**Ruta de contingencia.** Si el programa propio no alcanza a desplegarse, dos cuentas de prueba controladas por la misma persona pueden demostrar la transferencia y el retorno con el Token Program de Solana. La app explicaría que se trata de dos wallets y el retiro requeriría firmar con la cuenta destino del aporte. Esta ruta demuestra el concepto visual y la lectura de transacciones, con un alcance técnico menor. Para usarla en la entrega, se debe comprobar qué dirección de programa acepta el formulario de Dev3pack. [Formulario y requisitos en la FAQ](https://hack.dev3pack.xyz/faq)

## Arquitectura y datos

El navegador presenta la meta y prepara las instrucciones. La wallet conserva las claves y solicita la firma. El programa en Solana crea la bóveda y verifica la autoridad para los movimientos hechos desde Parcela. El programa usa el SPL Token Program para mover el activo. El servicio RPC entrega el estado de la bóveda y las firmas, y la interfaz calcula la etapa del cafetal a partir del saldo leído.

```mermaid
flowchart LR
    U["Estudiante"] --> W["App web de Parcela"]
    W -->|"Solicita firma"| P["Wallet del usuario"]
    P -->|"Devuelve transacción firmada"| W
    W -->|"Envía y consulta"| R["RPC de Solana Devnet"]
    R --> G["Programa Parcela en Anchor"]
    G --> D["Cuenta de meta PDA"]
    G -->|"Solicita transferencia"| S["SPL Token Program"]
    S --> T["Bóveda de la meta"]
    R -->|"Saldo y confirmación"| W
    W --> V["Cafetal y actividad"]
    W -->|"Enlace de transacción"| E["Solana Explorer"]
```

### Datos de la meta y de la bóveda

| Dato | Ubicación y responsabilidad |
| --- | --- |
| Dueño, identificador aleatorio de 16 bytes, monto objetivo, mint y bump | Cuenta `Goal` del programa. Su dirección derivada, o PDA, se calcula con el prefijo `goal`, la wallet del dueño y el identificador. El monto se guarda como `u64` |
| Saldo disponible | Cuenta de tokens asociada, o ATA, del mint permitido, con la PDA de la meta como autoridad. Se consulta en la red |
| Nombre de la meta | Almacenamiento local del navegador, asociado a la wallet y la meta. Al abrirla desde otro dispositivo, se puede localizar por dueño y mostrar un nombre genérico |
| Etapa y avance | Derivados en la interfaz a partir del saldo y del objetivo. Se compara el saldo con los umbrales mediante aritmética entera en unidades mínimas. Para dibujar la barra, el progreso se limita a 100 % |
| Actividad reciente | Transacciones ejecutadas sin error y confirmadas o finalizadas, vinculadas a la bóveda. Se consultan mediante RPC y se deduplican por firma. Si el RPC no devuelve una operación histórica, la cuenta de tokens sigue siendo la fuente del saldo |

La cuenta de meta y la bóveda son públicas. Los nombres personalizados y demás datos personales se guardan fuera de la cadena. Un tercero puede transferir directamente al ATA de la bóveda. El saldo los incluye y la actividad los puede mostrar como transferencias externas. Esto mantiene el progreso ligado a fondos disponibles aun cuando el depósito no pasó por la interfaz de Parcela. [Direcciones derivadas](https://solana.com/docs/core/pda) · [Cuentas de tokens](https://solana.com/docs/tokens/basics/create-token-account) · [Consulta de firmas por dirección](https://solana.com/docs/rpc/http/getsignaturesforaddress)

### Instrucciones del programa

| Instrucción | Responsabilidad |
| --- | --- |
| `initialize_goal` | Validar firma, objetivo mayor a cero y mint permitido. Crear la PDA de la meta y preparar su ATA canónica de forma idempotente. Si la cuenta de meta ya existe, el cliente vuelve a leerla antes de ofrecer un nuevo intento |
| `deposit` | Exigir la firma del dueño. Transferir un monto positivo desde su ATA hacia la ATA de la meta. Validar la relación entre firmante, meta, mint y cuentas |
| `withdraw` | Exigir la firma del dueño y comprobar el saldo suficiente. La PDA autoriza la transferencia desde la bóveda hacia la ATA del mismo dueño. El destino y el mint se derivan o validan en el programa |

El programa usa el SPL Token Program clásico y un único mint permitido por despliegue. Las pruebas locales pueden usar un mint de prueba propio. En Devnet se propone USDC de prueba de Circle, previa verificación del mint y fondeo de la wallet. La demo usa un aporte pequeño para acomodar los límites del faucet. En la interfaz el activo se rotula con su red y su condición de prueba. [Direcciones oficiales de USDC](https://developers.circle.com/stablecoins/usdc-contract-addresses) · [Faucet de Circle](https://faucet.circle.com/)

### Confirmación y fallos de red

La interfaz distingue **pendiente de firma**, **enviada**, **confirmada**, **fallida** y **confirmación por verificar**. Tras el envío conserva la firma y consulta su estado. Al confirmar, vuelve a leer el saldo de la bóveda con el mismo nivel de compromiso, `confirmed`. Actualiza el cafetal cuando obtiene ese saldo. Si hay una demora entre confirmación y lectura de saldo, muestra el último saldo conocido como tal mientras actualiza.

Si hay un timeout, el cliente consulta la firma y la vigencia de la transacción antes de ofrecer otro envío. Los botones evitan dobles clics durante la operación. Si la persona cambia de wallet mientras espera, la interfaz recarga la meta del nuevo dueño y evita mezclar saldos. La cadena ejecuta cada transacción de forma atómica y los retiros concurrentes que excedan el saldo disponible deben fallar. La app identifica comisión insuficiente, saldo de tokens insuficiente, firma rechazada y errores de RPC. [Transacciones de Solana](https://solana.com/docs/core/transactions) · [Compromiso y límites de RPC](https://solana.com/docs/rpc)

## Stack tecnológico y recursos

| Capa | Elección para el prototipo | Motivo |
| --- | --- | --- |
| Web | React, TypeScript, Vite y CSS | Una app estática con un flujo corto, fácil de desplegar y probar |
| Escena | Componentes React, ilustración por capas y transiciones CSS | Cuatro estados reconocibles en móvil, con una alternativa de texto y movimiento reducido |
| Wallet | Solana Wallet Adapter con una wallet compatible para la demo | Firma explícita del usuario y conexión con el cliente de Anchor |
| Cliente de Solana | `@anchor-lang/core`, `@solana/web3.js` v1 y `@solana/spl-token` | Lee cuentas y prepara instrucciones usando el IDL generado por Anchor. Se fijarán versiones compatibles en el lockfile |
| Programa | Rust, Anchor y SPL Token Program | Implementa las reglas de creación, aporte y retiro con cuentas verificables |
| Entorno y gestión | Node.js 24 LTS, pnpm workspaces, Git, Solana CLI y Anchor CLI | Coordina la app y el programa desde un repo. En Windows se propone WSL2 para la cadena de herramientas de Anchor |
| Despliegue | Hosting estático como Vercel y programa en Solana Devnet | Permite probar la web desde otro dispositivo y verificar transacciones públicamente |
| Pruebas | Vitest para reglas de la interfaz, pruebas locales del programa y comandos de comprobación del monorepo | Comprueba el cálculo de avance, las firmas, los límites y la compilación |

El prototipo se puede servir como app estática. Las reglas de retiro viven en el programa y el nombre se guarda localmente, así que esta versión puede operar sin API propia ni base de datos. Si el piloto necesita métricas compartidas o sincronización, se añade esa capacidad cuando se defina el uso de los datos.

- **Accesos.** Acceso a la carpeta local y al servidor HTTPS si se habilita una prueba para celulares. Preparar una wallet de demo con SOL de Devnet para comisiones y tokens de prueba para aportar, y una wallet de despliegue con SOL de Devnet suficiente para publicar el programa. [Cómo obtener SOL de Devnet](https://solana.com/developers/cookbook/development/airdrops-and-faucets)
- **Configuración pública.** Cluster, URL RPC pública, ID del programa y mint de la demo en `.env.example` y el README. Las variables `VITE_` llegan al navegador. Las frases de recuperación, claves y credenciales privadas quedan fuera de ellas y del repo.
- **Preparación.** Fijar versiones de Node, pnpm, Rust, Solana CLI y Anchor. Generar el IDL y los tipos desde el programa, consumirlos desde el cliente y probar que concuerdan con la versión desplegada. Preparar las cuentas de demo y confirmar el acceso público a la web.

[Guía de Vite](https://vite.dev/guide/) · [Instalación de Anchor](https://www.anchor-lang.com/docs/installation) · [Compatibilidad del cliente TypeScript](https://www.anchor-lang.com/docs/clients/typescript) · [Workspace de pnpm](https://pnpm.io/workspaces) · [Versiones LTS de Node.js](https://nodejs.org/en/about/previous-releases)

## Pruebas y criterios de entrega

| Caso | Comportamiento esperado |
| --- | --- |
| Crear y recargar | La meta se recupera por wallet. En el mismo navegador conserva su nombre y el saldo proviene de Devnet |
| Aportar 3 a una meta de 10 | La confirmación y la consulta de saldo muestran 3, 7 restantes y la etapa Brote. Explorer abre esa firma en Devnet |
| Retirar 1 luego del aporte | La wallet dueña recibe 1 y la app muestra saldo 2 y etapa Semilla |
| Firmante incorrecto o cuenta destino distinta | El programa rechaza la operación. Los saldos se conservan |
| Cero, precisión excesiva, mint distinto o retiro superior al saldo | El cliente controla entradas y el programa hace cumplir montos y cuentas al ejecutar. Los errores no avanzan el cafetal |
| Timeout, doble clic y dos retiros concurrentes | La app consulta el intento original. El saldo final refleja únicamente movimientos confirmados y los retiros se sujetan al saldo disponible |
| Otra wallet, recarga o transferencia directa | Se muestra el saldo de la meta correcta. Los aportes externos al ATA se reflejan en el saldo al volver a consultar |
| Teléfono y teclado | El usuario puede aportar y retirar con controles accesibles. La etapa y el saldo se entienden con la escena estática |

Para dar por terminada la demo, otra persona debe poder abrir el enlace público, repetir el flujo con instrucciones del README y encontrar al menos un aporte y un retiro en Explorer. Las pruebas cubrirán los umbrales exactos de 25 %, 50 % y 100 %, el cálculo en unidades mínimas y el saldo por encima del objetivo.

## Modelo de negocio y validación

El modelo propuesto es **B2B2C**. El estudiante usa la experiencia sin cargo y una cooperativa o fintech paga por ofrecerla dentro de su producto si el hábito de aportar mejora. La universidad o comunidad puede facilitar el piloto y el contacto con estudiantes. El primer cobro que conviene validar es un piloto de alcance fijo con una institución, seguido de una licencia mensual que crece con las metas activas. El precio se decide con datos de uso, costos de integración y disposición a pagar.

| Hipótesis | Cómo probarla | Dato para decidir |
| --- | --- | --- |
| Los estudiantes pierden constancia al ahorrar para gastos concretos | Entrevistar a cinco estudiantes sobre una meta reciente y pedirles que expliquen su método actual | Cuántos pueden contar un caso en el que dejaron de aportar y qué ocurrió |
| El cafetal ayuda a volver a aportar | Comparar la escena con una barra de progreso usando el mismo flujo y los mismos recordatorios durante 14 días. Empezar con fondos de prueba y tratar el piloto como exploratorio | Porcentaje de quienes hicieron un primer aporte y completaron un segundo en una fecha distinta |
| El comprador obtiene valor suficiente | Mostrar el recorrido y el resultado del piloto a dos posibles entidades y pedir una propuesta de prueba con responsable, plazo y presupuesto | Existencia de un comprador dispuesto a pagar y costo de incorporar el módulo |

**Activación.** El indicador inicial es el porcentaje de personas que completan un primer aporte tras crear una meta. **Hábito.** El indicador principal es el segundo aporte en un día distinto durante los primeros 14 días. Una demo con tokens de prueba puede mostrar comprensión y uso repetido. Para medir ahorro efectivo se requeriría un piloto posterior con un proveedor y fondos reales.

La economía del producto depende de la licencia, el costo de incorporar y atender a cada institución, el tráfico RPC y la fricción de usar una wallet. El interés y el crédito quedan fuera de los ingresos del modelo inicial. Si la wallet dificulta el primer aporte, el piloto debe medir en qué paso ocurre y cuánto afecta la activación.

## Plan de construcción y presentación

| Bloque | Trabajo | Evidencia para avanzar |
| --- | --- | --- |
| 1. Flujo en la red | Preparar entorno y wallets. Crear una meta, aportar y retirar con un script local. Desplegar en Devnet cuando pase la prueba | Firmas verificables y saldo correcto en ambos movimientos |
| 2. Experiencia web | Conectar wallet, cliente y saldo. Aplicar las cuatro etapas. Mostrar estado de operación y actividad | El recorrido funciona desde la app y sobrevive una recarga |
| 3. Pruebas y publicación | Probar errores, revisar móvil, publicar web, registrar IDs y actualizar el README | Otra persona repite el recorrido desde un navegador limpio |
| 4. Entrega de hackathon, si se decide postular | Preparar imágenes, grabar demo, revisar enlaces y confirmar equipo y envío en el panel | Envío confirmado y enlaces accesibles para el jurado |

Repartir el trabajo en **producto y escena**, **programa e integración** y **pruebas y entrega**. Si el equipo es de una sola persona, empezar por una firma comprobable, seguir con la versión básica de la pantalla y dedicar el último bloque a grabar y entregar. La escena 2.5D se puede desarrollar en paralelo con datos de ejemplo y luego conectar al saldo real de Devnet.

| Tiempo | Qué mostrar |
| --- | --- |
| 0:00–0:20 | «Estoy ahorrando para mi primera laptop» y la parcela en Semilla |
| 0:20–1:15 | El dueño aporta 3 de 10, firma y muestra saldo, Brote y transacción en Explorer |
| 1:15–2:00 | El dueño retira 1, comprueba el movimiento y explica quién puede hacerlo |
| 2:00–2:30 | Usuario inicial, hipótesis del segundo aporte y propuesta de piloto |

Dev3pack admite Devnet y pide un repositorio público y un video demostrativo de menos de tres minutos. Preparar el enlace a la app, el repo, las imágenes y la dirección del programa. El cierre público es el **29 de noviembre de 2026** y la hora exacta se confirma en el dashboard. El README debería identificar a los autores, el trabajo previo y lo construido durante el evento. [FAQ oficial de Dev3pack](https://hack.dev3pack.xyz/faq) · [Dashboard](https://app.dev3pack.xyz/hackathon/start)

## Estructura del monorepo

**Un repositorio Git con pnpm workspaces y un workspace de Anchor en la raíz.** El programa, su cliente y la app cambian juntos. Así, una modificación de las instrucciones, del IDL y de la pantalla que las consume puede revisarse en el mismo cambio. Cada pieza tiene sus propias herramientas de compilación y prueba.

```text
Parcela/
├── doc/
│   └── INFORME-DEL-PROYECTO.md
├── apps/
│   └── web/
│       ├── package.json
│       ├── index.html
│       ├── vite.config.ts
│       └── src/
│           ├── main.tsx
│           ├── app/
│           ├── features/
│           │   ├── goals/
│           │   ├── farm/
│           │   └── activity/
│           ├── assets/
│           └── styles/
├── packages/
│   └── solana-client/
│       ├── package.json
│       └── src/
│           ├── index.ts
│           ├── accounts.ts
│           ├── transactions.ts
│           └── generated/
│               ├── parcela.json
│               └── parcela.ts
├── programs/
│   └── parcela/
│       ├── Cargo.toml
│       └── src/
│           ├── lib.rs
│           ├── state.rs
│           └── instructions/
│               ├── mod.rs
│               ├── initialize_goal.rs
│               ├── deposit.rs
│               └── withdraw.rs
├── tests/
│   └── parcela.ts
├── scripts/
│   └── sync-idl.mjs
├── .env.example
├── .gitignore
├── .node-version
├── Anchor.toml
├── Cargo.toml
├── Cargo.lock
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── LICENSE
└── README.md
```

- `apps/web` contiene el producto. Mantiene junto a la escena el cálculo de etapa y sus pruebas unitarias.
- `packages/solana-client` concentra las operaciones que comparten la app, las pruebas y cualquier script de demo. Lee metas y saldos, prepara transacciones y consume el IDL y los tipos generados.
- `programs/parcela` contiene las reglas on-chain. `tests` prueba el programa con cuentas y activos locales.
- `scripts/sync-idl.mjs` copia los artefactos requeridos desde la salida de Anchor a la carpeta del cliente. El repo conserva esos artefactos exportados para que la web se compile por sí sola. La comprobación local verifica que coincidan con el programa.
- `README.md` explica instalación, configuración, prueba local, resultado en Devnet y enlaces. El `package.json` raíz ofrece comandos como `pnpm dev`, `pnpm check` y `pnpm test:program`. El equipo añade la licencia del código y deja constancia de los permisos de sus recursos gráficos.

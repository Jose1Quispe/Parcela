# Parcela — Informe del proyecto

**Proyecto en una frase.** Parcela hace visible el ahorro por metas mediante cultivos que crecen en lotes digitales.

**Estado al 29 de noviembre de 2026.** Prototipo web y PWA con seis lotes y un simulador de emprendimientos bolivianos. El programa de ahorro en Anchor compila y pasó la prueba en un validador local. Quedan pendientes el despliegue en Devnet, la integración con Phantom y las pruebas en teléfonos físicos.

La [guía de revisión](GUIA-DE-REVISION.md) reúne el arranque en Windows, el recorrido de prueba, la bitácora y los próximos pasos.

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

Cada meta tiene un monto objetivo, un saldo y una parcela. Los seis lotes se pueden seleccionar desde el mapa o sus botones. El comportamiento actual se puede probar en Windows con cantidades simuladas y actividad guardada por lote en el navegador.

1. **Crear una meta.** La persona elige un lote libre, escribe un nombre como «Mi primera laptop», define el monto y elige café, maíz o cacao con frecuencia semanal, quincenal o mensual.
2. **Aportar.** El botón **Simular aporte** registra un movimiento en ese lote. El saldo y el cultivo avanzan.
3. **Ver el avance.** El panel muestra la cantidad ahorrada, la que falta y la última actividad. **Simular atraso** permite ver cómo se seca la parcela con el mismo saldo.
4. **Retirar.** El botón **Simular retiro** actualiza el saldo y la etapa. La app comprueba que el monto sea positivo y esté dentro del saldo del lote.

| Saldo frente a la meta | Etapa del cultivo | Qué ve la persona |
| --- | --- | --- |
| Desde 0 % hasta menos de 25 % | Semilla | Tierra preparada y primeras semillas |
| Desde 25 % hasta menos de 50 % | Brote | Brotes visibles en los surcos |
| Desde 50 % hasta menos de 100 % | Desarrollo | Plantas más altas y follaje más desarrollado |
| Desde 100 % | Cosecha | Cultivo maduro y meta alcanzada |

Con una meta de 10 unidades de prueba, un aporte de 3 cambia la parcela de semilla a brote. Un retiro posterior de 1 deja 2 en la meta y actualiza la etapa a semilla. La pantalla sigue mostrando el retiro en el historial y explica el cambio de saldo en lenguaje común. Si la persona supera la meta, la cosecha se mantiene y se muestra el saldo completo.

La escena Three.js conserva la textura satelital y los ríos de Quri-Ñawi sobre una superficie plana. La cuadrícula de lotes con caminos toma como referencia Arvora. El mapa tiene controles de cámara y un fondo satelital de respaldo. Los selectores de lote, la etapa y el saldo también están disponibles como controles y texto HTML.

**Emprendimientos** ofrece un cálculo separado en bolivianos. Incluye tres negocios ficticios con metas de Bs 1.000, Bs 2.000 y Bs 3.000, fichas y escenarios adverso, base y favorable. El cálculo usa ventas, costos, plazo y proporción del excedente asignada al fondo de devolución. Los derechos asociados a un token y el uso de un saldo como garantía son propuestas para evaluar. [Simulador, tokenización y fondos reales](EMPRENDIMIENTOS.md)

## Alcance del prototipo

| Prioridad | Alcance |
| --- | --- |
| Interfaz disponible | Web adaptable con seis lotes, aportes y retiros simulados, actividad, tres cultivos y simulador de negocios ficticios |
| PWA disponible en compilación | Manifiesto, iconos y precaché. La reapertura sin conexión se verificó en Chromium |
| Evidencia técnica actual | Programa de Anchor y prueba de integración con tokens de prueba en un validador local |
| Integración pendiente | Desplegar en Devnet, conectar Phantom, actualizar el ahorro desde la bóveda y verificar las firmas en Explorer |
| Después del primer piloto | Recordatorios, aportes recurrentes, sincronización de nombres y controles para pausar u ocultar el cuidado visual |
| Evolución financiera | Integración con una entidad para operar con fondos reales. Los rendimientos requerirían un producto financiero específico. Cualquier crédito futuro usaría activos elegibles como respaldo y reglas de garantía claras |

La parcela representa el saldo. En la interfaz actual ese dato viene de movimientos simulados. En las pruebas del programa se transfieren tokens locales mediante SPL.

## Arquitectura y datos

Hoy la web lee las metas y sus movimientos del almacenamiento del navegador. Three.js recibe el cultivo, el avance y el estado de cuidado por lote. El simulador de Emprendimientos usa datos ficticios incluidos en la app. El programa Anchor se prueba por separado mediante un cliente que lee el IDL generado y se conecta al validador local.

El flujo de Devnet previsto se muestra abajo. El navegador prepara las instrucciones y la wallet solicita la firma. El programa crea la bóveda y usa el SPL Token Program para mover el activo. La interfaz calculará la etapa del cultivo a partir del saldo confirmado por RPC.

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
    W --> V["Cultivo y actividad"]
    W -->|"Enlace de transacción"| E["Solana Explorer"]
```

### Datos de la meta y de la bóveda

| Dato | Ubicación y responsabilidad |
| --- | --- |
| Dueño, identificador aleatorio de 16 bytes, monto objetivo, mint y bump | Cuenta `Goal` del programa. Su dirección derivada, o PDA, se calcula con el prefijo `goal`, la wallet del dueño y el identificador. El monto se guarda como `u64` |
| Saldo disponible | Cuenta de tokens asociada, o ATA, del mint permitido, con la PDA de la meta como autoridad. Se consulta en la red |
| Nombre de la meta | Almacenamiento local del navegador. Para la integración se propone asociarlo a la wallet y a la cuenta de meta |
| Etapa y avance | Derivados en la interfaz a partir del saldo y del objetivo. Se compara el saldo con los umbrales mediante aritmética entera en unidades mínimas. Para dibujar la barra, el progreso se limita a 100 % |
| Actividad reciente | Lista local simulada hoy. En Devnet se propone consultar por RPC las transacciones confirmadas de la bóveda y deduplicarlas por firma |

La cuenta de meta y la bóveda son públicas. Los nombres personalizados y demás datos personales se guardan fuera de la cadena. Un tercero puede transferir directamente al ATA de la bóveda. El saldo los incluye y la actividad los puede mostrar como transferencias externas. Esto mantiene el progreso ligado a fondos disponibles aun cuando el depósito no pasó por la interfaz de Parcela. [Direcciones derivadas](https://solana.com/docs/core/pda) · [Cuentas de tokens](https://solana.com/docs/tokens/basics/create-token-account) · [Consulta de firmas por dirección](https://solana.com/docs/rpc/http/getsignaturesforaddress)

### Instrucciones del programa

| Instrucción | Responsabilidad |
| --- | --- |
| `initialize_goal` | Validar firma y objetivo mayor a cero. Guardar el mint SPL clásico elegido, crear la PDA de la meta y preparar su ATA si hace falta |
| `deposit` | Exigir la firma del dueño. Transferir un monto positivo desde su ATA hacia la ATA de la meta. Validar la relación entre firmante, meta, mint y cuentas |
| `withdraw` | Exigir la firma del dueño y comprobar el saldo suficiente. La PDA autoriza la transferencia desde la bóveda hacia la ATA del mismo dueño. El destino y el mint se derivan o validan en el programa |

El programa usa el SPL Token Program clásico y comprueba en cada movimiento que el mint coincida con el registrado para la meta. La prueba local genera su propio mint. La integración de Devnet usará el mint de prueba seleccionado en la app, con USDC de prueba de Circle como opción para el primer recorrido. [Direcciones oficiales de USDC](https://developers.circle.com/stablecoins/usdc-contract-addresses) · [Faucet de Circle](https://faucet.circle.com/)

### Confirmación y fallos de red

Para la futura conexión con wallet, la interfaz deberá distinguir **pendiente de firma**, **enviada**, **confirmada**, **fallida** y **confirmación por verificar**. Tras el envío conservará la firma y consultará su estado. Al confirmar, volverá a leer el saldo de la bóveda con compromiso `confirmed` antes de actualizar el cultivo.

Si hay un timeout, el cliente deberá consultar la firma y la vigencia de la transacción antes de ofrecer otro envío. El cambio de wallet deberá recargar los datos del nuevo dueño. Los casos de error previstos incluyen doble clic, comisión insuficiente, saldo de tokens insuficiente, firma rechazada y errores de RPC. [Transacciones de Solana](https://solana.com/docs/core/transactions) · [Compromiso y límites de RPC](https://solana.com/docs/rpc)

## Stack tecnológico y recursos

| Capa | Elección para el prototipo | Motivo |
| --- | --- | --- |
| Web | React, TypeScript, Vite y CSS | Una app estática con un flujo corto, fácil de desplegar y probar |
| Escena | Three.js con carga diferida, terreno plano y cultivos instanciados | Seis lotes visibles en una maqueta y respaldo satelital |
| PWA | Vite PWA con manifiesto y precaché | Carga web adaptable y reapertura sin conexión |
| Wallet | Phantom y adaptador compatible previstos para la integración | Firma explícita del usuario y conexión con el cliente de Anchor |
| Cliente de Solana | `@anchor-lang/core`, `@solana/web3.js` v1 y `@solana/spl-token` | El cliente de prueba carga el IDL y ejecuta instrucciones en el validador local |
| Programa | Rust, Anchor y SPL Token Program | Implementa las reglas de creación, aporte y retiro con cuentas verificables |
| Entorno y gestión | Node.js 24, pnpm workspaces y Git local en Windows. AVM, Anchor 1.2.2 y Agave 4.1.2 en Ubuntu | La web se puede revisar en Windows y el programa se compila en WSL2 |
| Despliegue | Vista local hoy. HTTPS para probar la instalación en teléfonos y Devnet para las pruebas en red | La app y el programa se prueban por separado en la siguiente fase |
| Pruebas | Comprobación de tipos, compilación web, navegador y prueba de integración del programa | Verifica la interfaz, los movimientos locales de prueba y el rechazo de retiros indebidos |

La web actual se sirve como app estática y usa almacenamiento del navegador. El próximo cliente requerirá configurar el cluster, la URL RPC pública, el Program ID, el IDL y el mint de prueba. Las claves y frases de recuperación se conservan en su wallet o fuera del repositorio. [Preparación del programa y cuentas](DEVNET.md)

[Guía de Vite](https://vite.dev/guide/) · [Instalación de Anchor](https://www.anchor-lang.com/docs/installation) · [Compatibilidad del cliente TypeScript](https://www.anchor-lang.com/docs/clients/typescript) · [Workspace de pnpm](https://pnpm.io/workspaces) · [Versiones LTS de Node.js](https://nodejs.org/en/about/previous-releases)

## Pruebas y criterios de entrega

En Chromium se verificaron el mapa y sus controles, recarga, seis lotes, conservación de una meta de la versión anterior, aportes y retiros simulados, escenarios de Emprendimientos y reapertura sin conexión. La prueba del programa creó una meta, depositó y retiró tokens locales. También comprobó los rechazos por firmante distinto, monto cero y saldo insuficiente.

Los casos de la tabla corresponden a la integración con Devnet pendiente:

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

La demo conectada quedará verificada cuando otra persona pueda repetir el flujo, contrastar el saldo de la app y encontrar un aporte y un retiro en Explorer. También se prueban los umbrales del cultivo, el cálculo en unidades mínimas y el saldo por encima del objetivo.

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
| 1. Flujo en la red | El flujo local ya pasó. Fondear la wallet de prueba y desplegar en Devnet | Programa consultable en Devnet |
| 2. Experiencia web | Revisión de la interfaz actual e integración de wallet y saldo confirmado | El recorrido se puede repetir desde la app y en Explorer |
| 3. Pruebas y publicación | Verificar errores y probar la instalación y firma en teléfonos físicos | Otra persona completa el recorrido desde un navegador limpio |
| 4. Entrega de hackathon, si se decide postular | Preparar imágenes, grabar demo, revisar enlaces y confirmar equipo y envío en el panel | Envío confirmado y enlaces accesibles para el jurado |

El [plan de construcción](PLAN-DE-CONSTRUCCION.md) desglosa los hitos. El guion siguiente corresponde a la versión conectada a Devnet.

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
│   ├── GUIA-DE-REVISION.md
│   ├── INFORME-DEL-PROYECTO.md
│   ├── PLAN-DE-CONSTRUCCION.md
│   ├── DEVNET.md
│   └── EMPRENDIMIENTOS.md
├── apps/
│   └── web/
│       ├── package.json
│       ├── index.html
│       ├── vite.config.ts
│       ├── tsconfig.json
│       ├── public/
│       │   ├── fonts/
│       │   ├── geo/
│       │   └── icons/
│       └── src/
│           ├── app.tsx
│           ├── goal.ts
│           ├── main.tsx
│           ├── styles.css
│           ├── terrain-scene.ts
│           ├── terrain.tsx
│           └── ventures.tsx
├── packages/
│   └── solana-client/
│       ├── package.json
│       └── test-vault.mjs
├── programs/
│   ├── README.md
│   └── parcela/
│       ├── Cargo.toml
│       └── src/lib.rs
├── .gitignore
├── .node-version
├── Anchor.toml
├── Cargo.toml
├── Cargo.lock
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
└── README.md
```

- `apps/web` contiene los flujos simulados, la escena, el cálculo de etapas y la configuración PWA.
- `packages/solana-client/test-vault.mjs` prueba la bóveda con el IDL que genera Anchor en `target/idl/`.
- `programs/parcela/src/lib.rs` contiene las instrucciones y el estado del programa.
- El `package.json` raíz ofrece `pnpm dev`, `pnpm check`, `pnpm build` y `pnpm test:program`. El [README](../README.md) explica el arranque.

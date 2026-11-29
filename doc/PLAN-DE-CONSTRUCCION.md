# Parcela — Plan de construcción local

**Punto de partida.** El monorepo contiene el informe, una plantilla React con TypeScript y Vite, y espacio para el cliente de Solana y el programa Anchor. Git guarda el historial en la carpeta local. La primera entrega funcional será una meta de ahorro que se puede probar en el navegador. A partir de ese recorrido se probarán la instalación en el celular, los movimientos en Devnet y la escena 3D.

## Qué se necesita antes de empezar

| Componente | Qué preparar | Cuándo se necesita |
| --- | --- | --- |
| Git, Node.js y pnpm en Windows | Ya están disponibles. La plantilla usa Node.js 24 y pnpm 10 | Desde ahora |
| Editor y navegador | Usar el editor habitual y Chrome o Edge para desarrollar. Tener un Android y un iPhone disponibles antes de cerrar la prueba móvil | Desde ahora para navegador. Para el dispositivo real, desde la fase PWA |
| Ubuntu en WSL2 | La distribución ya está instalada. Abrirla para preparar el entorno de Rust | Antes del primer programa |
| Herramientas de Solana | Ubuntu ya reconoce rustup, Rust y Cargo. Queda instalar Solana CLI de Agave, AVM y Anchor CLI, y verificar las herramientas de compilación que pide Anchor | Fase de programa y wallet |
| Wallets de prueba | Preparar una wallet de CLI para el programa y otra wallet compatible para ensayar como usuario. Fondearlas con SOL de Devnet y obtener USDC de prueba para los aportes | Fase de programa y wallet |
| HTTPS para probar en el teléfono | Preparar una URL de prueba con certificado confiable para el dispositivo. El código y Git pueden seguir en la carpeta local | Fase PWA |
| Material visual | Definir formas, colores y etapas de los tres cultivos. Preparar modelos propios o con licencia para la escena 3D | Fase de cultivos |

Usa Node y pnpm de Windows para la app web y Ubuntu para Rust, Agave y Anchor. Desde Ubuntu se puede entrar a la misma carpeta mediante su ruta bajo `/mnt/c/`. Mantén un solo checkout. Usa las dependencias de Node desde el sistema donde las instalaste, porque Vite tiene binarios distintos para Windows y Linux. [Instalación de WSL](https://learn.microsoft.com/en-us/windows/wsl/install) · [Instalación oficial de Anchor](https://www.anchor-lang.com/docs/installation)

## Primer arranque

Abre PowerShell en la carpeta raíz de Parcela:

```powershell
git status --short --branch
git log --oneline
pnpm.cmd install --frozen-lockfile --store-dir .pnpm-store
pnpm.cmd dev
```

Vite imprime la URL local. Para comprobar los tipos y generar el sitio estático, ejecuta `pnpm.cmd check` y `pnpm.cmd build`. Para ver la compilación en el navegador, usa `pnpm.cmd preview`. El archivo `pnpm-lock.yaml` fija las dependencias de las reinstalaciones y Git conserva el historial de sus cambios.

Para preparar la fase Anchor, abre Ubuntu con `wsl -d Ubuntu`. Sigue esta secuencia:

1. Revisa los paquetes de compilación de Linux de la guía de Anchor y completa los que falten. Rust ya está disponible en Ubuntu.
2. Instala AVM con el procedimiento oficial de Anchor. Selecciona una versión estable de Anchor CLI y la versión de Agave que recomienda. Usa AVM para resolver esa combinación o instala esa versión de Agave con su guía oficial. [Anchor y AVM](https://www.anchor-lang.com/docs/references/avm) · [Solana CLI de Agave](https://docs.anza.xyz/cli/install)
3. Verifica las herramientas con los comandos de abajo. Al crear el programa, registra las versiones de CLI, crates y cliente que compilaron.
4. Crea una wallet de pruebas de CLI fuera de la carpeta del proyecto y prepara la wallet del usuario. Se usan para funciones distintas. La primera paga el despliegue y la segunda firma aportes y retiros.

```bash
rustc --version
cargo --version
solana --version
avm --version
anchor --version
```

Prueba primero contra un validador local. En Devnet, comprueba que el RPC, el programa, el mint y las wallets apunten a la misma red. La app y el README mostrarán el cluster y las direcciones públicas. Las claves de la CLI y de la wallet se guardan fuera del repositorio. [Configuración de Anchor](https://www.anchor-lang.com/docs/references/anchor-toml) · [SOL de Devnet](https://solana.com/developers/cookbook/development/airdrops-and-faucets) · [USDC de prueba](https://faucet.circle.com/)

## Construcción fase por fase

### Fase 0 Monorepo y plantilla web

Levantar React, TypeScript y Vite desde la raíz. Confirmar que compila y que `git log` muestra la primera versión. Guardar el informe y este plan junto al código para que cualquier cambio de producto pueda quedar en un commit local.

### Fase 1 Una meta con datos de ejemplo

Crear la pantalla para elegir un objetivo, el monto y la frecuencia de aporte. Mostrar saldo, monto restante, cafetal y actividad. Separar las reglas de avance de la escena para que el mismo modelo visual reciba luego valores de Devnet. La fase termina cuando otra persona puede crear una meta y entender qué cambia al simular un aporte o retiro. La pantalla debe identificar los datos simulados.

### Fase 2 PWA en el celular

Añadir un manifiesto, iconos adecuados, modo de apertura independiente y un *service worker* con `vite-plugin-pwa`. La caché sirve la interfaz y los recursos de la escena. Si se muestra un saldo anterior sin conexión, debe llevar la hora de la última lectura y un aviso visible. Las firmas y movimientos requieren conexión y se comprueban contra la red. La instalación se verifica en Chrome de Android y con «Añadir a pantalla de inicio» en iPhone. [Instalabilidad de una PWA](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable) · [Vite PWA](https://vite-pwa-org.netlify.app/guide/)

`localhost` sirve para probar en la computadora. Una dirección IP de la red local por HTTP puede servir para revisar el diseño desde el celular. Para probar la instalación y el *service worker* en el teléfono, prepara un origen HTTPS confiable. La web compilada se puede servir desde un equipo propio por HTTPS y el repositorio sigue siendo local.

### Fase 3 Programa y wallet

Crear el workspace Anchor en la raíz. Probar `initialize_goal`, `deposit` y `withdraw` con un mint de prueba en local. Después, desplegar en Devnet y conectar la app mediante `packages/solana-client`. La fase termina cuando una cuenta puede aportar, recargar, comprobar el saldo y retirar a su wallet, con ambas firmas disponibles en Explorer. Otra cuenta debe quedar impedida de retirar esos fondos. [Arquitectura del prototipo](INFORME-DEL-PROYECTO.md#arquitectura-y-datos)

Probar la firma en móvil por separado de la instalación. Phantom ofrece conexión a través de su navegador integrado en el teléfono. Android también tiene la ruta de Mobile Wallet Adapter con wallets compatibles. Antes de ofrecer «Aportar desde la PWA instalada» en iPhone o Android, verificar que el flujo pueda iniciar la firma, volver a la app y recuperar el estado de la transacción. Cuando el acceso directo no esté disponible, la experiencia puede indicar cómo abrir Parcela desde la wallet compatible. [Conexión móvil de Phantom](https://help.phantom.com/articles/connect-your-phantom-wallet-to-apps-29995498642195) · [Mobile Wallet Adapter para web](https://github.com/solana-mobile/solana-mobile-doc-site/blob/main/docs/mobile-wallet-adapter/web-installation.md)

### Fase 4 Cultivos y escena 3D

Agregar la elección de **café, maíz o cacao** al crear la meta. Hacer primero el café en 3D como referencia y sumar los otros dos después de probar la escena en un teléfono. El saldo y las acciones de la app quedan en controles HTML. La escena consume los mismos estados de ahorro y cuidado en los tres cultivos.

Probar Three.js con React Three Fiber v9 sobre React 19. Usar una cámara isométrica, un terreno común y modelos GLB específicos por cultivo. Cargar solo el cultivo seleccionado. Una vista isométrica estática y los indicadores de texto acompañan dispositivos donde WebGL no está disponible o donde la escena pierda fluidez. Respetar la preferencia de movimiento reducido. [Compatibilidad de React Three Fiber](https://r3f.docs.pmnd.rs/getting-started/installation)

### Fase 5 Revisión y piloto

Probar la app desde navegador y en modo instalado. Verificar depósito, retiro, recuperación tras recarga, red equivocada, falta de conexión y reanudación del cultivo. Invitar a un grupo pequeño a probar la escena y una barra de avance con el mismo flujo de aportes para observar cuál facilita volver. Los ensayos de esta fase usan Devnet.

## Cómo crecen y se cuidan los cultivos

El aspecto de cada parcela se calcula con **dos estados independientes**. Madurez representa cuánto dinero hay apartado. Cuidado representa el ritmo que la persona decidió seguir.

| Estado | De dónde sale | Qué cambia |
| --- | --- | --- |
| Madurez | Saldo confirmado dividido entre el total de la meta | Semilla, brote, desarrollo o cosecha. Los umbrales son 25 %, 50 % y 100 %. El retiro actualiza la etapa si el saldo cruza un umbral |
| Cuidado | Tiempo desde el último aporte propio confirmado, según la frecuencia elegida | Saludable dentro del plazo. Si pasa la fecha más un margen de tres días, aparece suelo seco y una parte de las hojas se inclina. Un nuevo aporte confirmado recupera el aspecto saludable |

La frecuencia puede ser semanal, quincenal o mensual. El conteo empieza con el primer aporte confirmado. El calendario se muestra con la zona horaria del dispositivo. Si el usuario pausa la meta, la escena conserva su etapa y muestra «Meta en pausa» con un aspecto neutro. Al retomar o cambiar la frecuencia, se calcula la siguiente fecha a partir de ese cambio. Si falta información actual para determinar el cuidado, la app conserva el último estado conocido y muestra cuándo se actualizó. El estado de cuidado modifica la escena y la indicación de ritmo. El saldo continúa dependiendo de los movimientos confirmados.

| Cultivo | Qué se reconoce al crecer | Señal visual de cuidado pendiente |
| --- | --- | --- |
| Café | Arbusto bajo, flores blancas y cerezas rojas | Hojas más caídas y suelo seco entre los arbustos |
| Maíz | Tallos que ganan altura y luego muestran mazorcas | Algunas hojas se curvan y pierden intensidad |
| Cacao | Árbol joven, copa amplia y mazorcas en el tronco | Puntas de hojas caídas y tierra más clara |

**Ejemplo.** Una persona elige café y un aporte semanal. Al alcanzar el 30 % ve brotes. Si se salta un aporte y pasa el margen, una parte de las hojas se inclina. El 30 % sigue visible. Cuando hace un nuevo aporte confirmado, el aspecto se recupera y la madurez se calcula con el saldo actualizado. Si decide desactivar el cuidado visual, la parcela sigue mostrando el avance de la meta.

Las pruebas del calendario tienen que cubrir el primer aporte, el día exacto del umbral, una pausa, la reanudación, un cambio de frecuencia, un retiro y una recarga sin conexión. El piloto debe comprobar si el cambio visual anima a volver o genera presión. El usuario puede ocultarlo desde los ajustes.

## Cuándo está lista la primera versión

- La persona puede abrir Parcela desde un navegador y desde el icono instalado en un teléfono de prueba.
- Puede seleccionar un cultivo, crear una meta y entender saldo, monto faltante y etapa tanto con la escena 3D como con la vista estática.
- Al aportar o retirar en Devnet, la interfaz actualiza el saldo después de la confirmación y ofrece un enlace verificable.
- Puede entender qué hacer si el teléfono pierde conexión o si debe abrir una wallet compatible para firmar.
- La bitácora local conserva los cambios de cada fase. Si se decide postular a una convocatoria, se revisan por separado sus requisitos de publicación, código abierto y demo. [FAQ de Dev3pack](https://hack.dev3pack.xyz/faq)

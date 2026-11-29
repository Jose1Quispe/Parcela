# Parcela en Solana Devnet

El programa Anchor de ahorro por metas está desplegado en Solana Devnet. El RPC confirmó que la cuenta es ejecutable y que el despliegue, la creación de una meta, el aporte de 3 y el retiro de 1 se finalizaron. La bóveda conservó 2 tokens SPL de prueba. [Programa en Explorer](https://explorer.solana.com/address/AuaJN5yYnswdxNh8PBiFf7w9HGU1Uv1mCB7T6f75C7rD?cluster=devnet)

La PWA consulta balances y actividad en Devnet. Desde Windows, abre la app según la [guía de revisión](GUIA-DE-REVISION.md#abrir-parcela-en-windows). Sin wallet, puedes consultar una meta pública. Para crear tu propia meta, habilita Solana Devnet en Phantom, conecta tu cuenta y consigue SOL y USDC de prueba. Cada movimiento requiere una firma y la app muestra su comprobante en Explorer. El nombre del cultivo, su frecuencia y el nombre de la meta se guardan en el navegador. [Faucet de SOL](https://faucet.solana.com/) · [Faucet de USDC](https://faucet.circle.com/)

## Herramientas

| Herramienta | Qué hace |
| --- | --- |
| Rust y Cargo | Rust es el lenguaje del programa. Cargo gestiona sus dependencias, compilaciones y pruebas |
| Agave y Solana CLI | Agave proporciona herramientas de Solana. El comando `solana` consulta redes y cuentas, y publica e inspecciona programas |
| AVM | Anchor Version Manager. Instala y selecciona la versión de Anchor que usa cada proyecto y puede resolver su versión compatible de Agave |
| Anchor CLI | El comando `anchor` inicializa, compila, prueba y despliega el programa. Genera el IDL, el archivo que describe al cliente cómo invocar sus instrucciones |

Windows tiene Node y pnpm. Ubuntu en WSL2 tiene Rust, Cargo, AVM, Anchor CLI 1.2.2 y Agave 4.1.2. Los comandos de Anchor se ejecutan desde Ubuntu. En una terminal que todavía no reconozca las rutas de instalación, usa la exportación de la sección de compilación. [Instalación de Anchor](https://www.anchor-lang.com/docs/installation) · [Referencia de AVM](https://www.anchor-lang.com/docs/references/avm) · [Solana CLI de Agave](https://docs.anza.xyz/cli/install)

## Qué cuenta se usa en cada paso

| Cuenta o archivo | Para qué sirve |
| --- | --- |
| Wallet de despliegue de prueba | Una cuenta generada localmente con `solana-keygen`. Guarda SOL de Devnet para publicar el programa. La configuración de Anchor selecciona esta cuenta como pagador y autoridad de actualización inicial en el flujo previsto |
| Keypair del programa | Identifica la dirección del programa en el despliegue inicial. Anchor lo genera en `target/deploy`. Su **Program ID**, la dirección pública, se comparte con la app |
| Wallet del usuario | Phantom en Edge puede firmar después las acciones de usuario. La app le pide aprobar cada transacción y trabaja con la dirección pública |
| Bóveda de la meta | Cuenta de tokens cuya autoridad es una dirección derivada del programa. El retiro requiere la firma del dueño y se dirige a su cuenta de tokens |

La wallet de despliegue y el keypair del programa se conservan localmente, fuera del historial de Git. Para fondear una cuenta se usa únicamente su dirección pública. La frase de recuperación y la clave privada de Phantom se quedan en Phantom. [Despliegue de programas en Solana](https://solana.com/docs/programs/deploying)

## De cero a una transacción comprobable

1. **Entorno preparado.** Se instalaron Agave, AVM y Anchor CLI. Puedes confirmar las versiones con `solana --version`, `avm --version` y `anchor --version`.
2. **Compilación verificada.** El programa está en `programs/parcela` y sus archivos Cargo y Anchor están en la raíz de Parcela. `anchor build` generó el binario y el IDL. `Anchor.toml` apunta a local por defecto.
3. **Reglas probadas en local.** `initialize_goal` creó la meta y su bóveda, `deposit` recibió tokens, y `withdraw` los devolvió a la cuenta del dueño. La prueba rechazó el retiro firmado por otra wallet, el retiro por encima del saldo y el aporte de cero.
4. **Fondear las cuentas en Devnet.** Solicitar SOL de prueba a un faucet web oficial con las direcciones públicas. El pagador necesita SOL para desplegar y el usuario necesita SOL para comisiones. Solicitar además USDC de prueba de Circle en la red **Solana Devnet** para la wallet que ensaya los aportes. El RPC público ya no procesa el comando `solana airdrop`. En un validador local se puede usar `solana airdrop` y crear un mint de prueba para las pruebas. [Faucet de Solana](https://faucet.solana.com/) · [Guía de faucets](https://solana.com/developers/cookbook/development/airdrops-and-faucets) · [Faucet de Circle](https://faucet.circle.com/)
5. **Desplegar.** Seleccionar explícitamente Devnet y la wallet CLI de pruebas en Anchor, comprobar el saldo y ejecutar `anchor deploy`. Abrir el Program ID en Explorer con el selector en Devnet. Los límites del faucet y el tamaño del binario pueden afectar el fondeo necesario. [Desarrollo local y despliegue con Anchor](https://www.anchor-lang.com/docs/quickstart/local)
6. **Conectar la web.** Configurar el RPC de Devnet, IDL, Program ID y mint público de prueba. Hacer una primera integración con una segunda wallet de desarrollo. Cuando el navegador muestre la opción para conectar Phantom, el usuario puede aprobar la conexión y probar un aporte y un retiro. Confirmar las dos firmas en Explorer. [Integración de Phantom con Solana](https://docs.phantom.com/solana/integrating-phantom)

Para preparar y probar el programa localmente se pueden generar cuentas de desarrollo dedicadas. Phantom entra cuando haga falta probar cómo una persona conecta y firma. Un faucet puede requerir verificación humana, en cuyo caso basta proporcionar la **dirección pública** de la cuenta de prueba en su página oficial.

## Compilación y prueba local

Desde la raíz de Parcela en Ubuntu:

```bash
export PATH="$HOME/.cargo/bin:$HOME/.avm/bin:$HOME/.local/share/solana/install/active_release/bin:$PATH"
anchor build
solana-test-validator --bind-address 127.0.0.1 --rpc-port 8898 \
  --ledger "$(mktemp -d /tmp/parcela-validator.XXXXXX)" \
  --bpf-program AuaJN5yYnswdxNh8PBiFf7w9HGU1Uv1mCB7T6f75C7rD target/deploy/parcela.so
```

Con el validador abierto, ejecuta `pnpm.cmd test:program` desde la raíz en PowerShell. La prueba crea sus propias wallets y su propio mint local. Usa el IDL de `target/idl/parcela.json` y comprueba que el saldo de la bóveda coincide después de un aporte y un retiro, incluyendo rechazos por saldo insuficiente, monto cero y firma de otra cuenta.

## Registro público de pruebas

Se preparó `packages/solana-client/prove-devnet.mjs` para registrar la creación de una meta, un aporte de 3 tokens SPL de prueba y un retiro de 1. El script comprueba que el programa exista en Devnet antes de empezar. Guarda firmas, slots, direcciones y saldo final en `doc/evidencia-devnet.json`. Conserva cada transacción firmada antes del envío y consulta la misma firma al reanudar para evitar repetir movimientos confirmados.

La cuenta de despliegue de pruebas recibió 5 SOL del faucet de Devnet el 29 de noviembre de 2026. Se publicó el binario mediante Agave y se ejecutó el cliente de pruebas con un mint SPL propio. La PWA usa por defecto el mint de USDC de prueba de Circle para las metas nuevas. [Firma de despliegue](https://explorer.solana.com/tx/2m2TUHsnimpY8e1DtGQXCV7ZAmouQoEg4oRnKdEZCtmejK94XC5QbbCRTsVa3mt87VdUJvykVuuKKCwX3B1LCy4B?cluster=devnet) · [Evidencia del cliente](evidencia-devnet.json)

La grabación usa Chromium y un adaptador de firma de desarrollo con el mint SPL de prueba de Parcela. El navegador envió las transacciones a Devnet y recuperó un saldo de 2 al recargar. Las tres firmas están finalizadas. La firma con la extensión Phantom instalada y con teléfonos físicos queda para la prueba de dispositivo. [Evidencia de la grabación](evidencia-web-devnet.json)

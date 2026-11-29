# Parcela en Solana Devnet

La interfaz registra aportes y retiros simulados en el navegador. El repositorio ya incluye el programa Anchor de ahorro por metas. La integración de la interfaz podrá leer su saldo y mover tokens de prueba entre una wallet de usuario y la bóveda de una meta.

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

1. **Preparar Ubuntu.** Instalar las herramientas desde las guías oficiales y verificar `solana --version`, `avm --version` y `anchor --version`. Mantener la versión de Anchor CLI alineada con las dependencias del programa.
2. **Compilar el workspace.** El programa está en `programs/parcela` y sus archivos Cargo y Anchor están en la raíz de Parcela. La configuración `Anchor.toml` empieza en local. `anchor build` prepara el binario y el IDL para la prueba.
3. **Escribir las reglas.** `initialize_goal` crea la meta y prepara su bóveda. `deposit` recibe tokens del dueño. `withdraw` comprueba la firma, el saldo y el destino antes de devolver los tokens. Las pruebas locales deben cubrir el caso exitoso y el intento de retiro desde una segunda cuenta.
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

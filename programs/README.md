# Programa de Parcela

El workspace de Anchor usa `Anchor.toml` en la raíz y el código Rust en `programs/parcela/`. El programa está desplegado en Solana Devnet y la web integra creación de metas, aportes y retiros mediante Phantom. Los registros públicos de ejecución están en `doc/evidencia-devnet.json` y `doc/evidencia-web-devnet.json`. La prueba local comprueba saldos y rechaza un retiro de otra wallet, un retiro superior al saldo y un aporte de cero.

Consulta la [guía para abrir la web en Windows](../doc/GUIA-DE-REVISION.md), el [plan de construcción](../doc/PLAN-DE-CONSTRUCCION.md#fase-3-programa-y-wallet), la [arquitectura](../doc/INFORME-DEL-PROYECTO.md#arquitectura-y-datos) y la [guía técnica de Devnet](../doc/DEVNET.md).

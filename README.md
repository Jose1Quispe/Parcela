# Parcela

Parcela es una app de ahorro por metas. El saldo de cada meta se representa en una parcela que crece con los aportes.

Este monorepo se trabaja con Git local. La app web de `apps/web/` muestra seis lotes planos sobre la cartografía de Quri-Ñawi. Incluye metas de ahorro simuladas por lote, selección de cultivos y una sección para simular aportes a emprendimientos ficticios. La compilación de producción incluye la PWA. El programa de ahorro vive en `programs/parcela/` y su prueba de integración en `packages/solana-client/`.

## Arranque local

Desde PowerShell en la raíz de Parcela:

```powershell
pnpm.cmd dev
```

Abre el enlace de localhost que imprime Vite en Edge. La web se puede revisar desde Windows. Si necesitas reinstalar las dependencias, ejecuta primero `pnpm.cmd install --frozen-lockfile --store-dir .pnpm-store`. `pnpm.cmd check` comprueba los tipos y `pnpm.cmd build` genera el sitio estático en `apps/web/dist/`. Usa `pnpm.cmd preview` para servir esa compilación en local. Ubuntu en WSL2 se usa para compilar el programa Rust y arrancar el validador local.

Para probar el *service worker*, usa la compilación con `preview`. La prueba de instalación en un teléfono requiere servir esa misma compilación desde un origen HTTPS confiable para el dispositivo.

## Documentación

- [Guía de revisión en Windows, bitácora y próximos pasos](doc/GUIA-DE-REVISION.md).
- [Informe de producto y arquitectura](doc/INFORME-DEL-PROYECTO.md).
- [Plan de construcción, entorno y PWA](doc/PLAN-DE-CONSTRUCCION.md).
- [Herramientas, wallets de prueba y despliegue en Devnet](doc/DEVNET.md).
- [Cálculo del simulador y evolución con fondos reales](doc/EMPRENDIMIENTOS.md).

Para consultar la bitácora local, ejecuta `git log --oneline`.

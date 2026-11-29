# Parcela

Parcela es una app de ahorro por metas. El saldo de cada meta se representa en una parcela que crece con los aportes.

Este monorepo se trabaja con Git local. La app web de `apps/web/` muestra una meta de ahorro simulada con el relieve 3D de Quri-Ñawi. Incluye selección de cultivos, aportes y retiros locales, y una PWA en la compilación de producción. `packages/solana-client/` reserva el paquete que conectará la app con el programa de `programs/`.

## Arranque local

Desde la raíz de Parcela, con Node.js 24 y pnpm 10:

```powershell
pnpm.cmd install --frozen-lockfile --store-dir .pnpm-store
pnpm.cmd dev
```

Abre el enlace de localhost que imprime Vite. `pnpm.cmd check` comprueba los tipos y `pnpm.cmd build` genera el sitio estático en `apps/web/dist/`. Usa `pnpm.cmd preview` para servir esa compilación en local. En Bash, usa `pnpm`.

Para probar el *service worker*, usa la compilación con `preview`. La prueba de instalación en un teléfono requiere servir esa misma compilación desde un origen HTTPS confiable para el dispositivo.

## Documentación

- [Informe de producto y arquitectura](doc/INFORME-DEL-PROYECTO.md).
- [Plan de construcción, entorno y PWA](doc/PLAN-DE-CONSTRUCCION.md).
- [Herramientas, wallets de prueba y despliegue en Devnet](doc/DEVNET.md).

Para consultar la bitácora local, ejecuta `git log --oneline`.

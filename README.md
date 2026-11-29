# Parcela

Parcela es una app de ahorro por metas. El saldo de cada meta se representa en una parcela que crece con los aportes.

Este monorepo se trabaja con Git local. La base web de React y Vite está en `apps/web/`. `packages/solana-client/` reserva el paquete que conectará la app con el programa de `programs/`.

## Arranque local

Desde la raíz de Parcela, con Node.js 24 y pnpm 10:

```powershell
pnpm.cmd install --frozen-lockfile --store-dir .pnpm-store
pnpm.cmd dev
```

Abre el enlace de localhost que imprime Vite. `pnpm.cmd check` comprueba los tipos y `pnpm.cmd build` genera el sitio estático en `apps/web/dist/`. Usa `pnpm.cmd preview` para servir esa compilación en local. En Bash, usa `pnpm`.

## Documentación

- [Informe de producto y arquitectura](doc/INFORME-DEL-PROYECTO.md).
- [Plan de construcción, entorno y PWA](doc/PLAN-DE-CONSTRUCCION.md).

Para consultar la bitácora local, ejecuta `git log --oneline`.

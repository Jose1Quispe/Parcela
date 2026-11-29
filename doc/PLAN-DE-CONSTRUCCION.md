# Parcela — Plan de construcción local

**Actualizado el 29 de noviembre de 2026.** El desarrollo usa un único repositorio Git local. La [guía de revisión](GUIA-DE-REVISION.md) reúne el arranque en Windows, la bitácora y un recorrido para probar la versión actual.

## Estado por fase

| Fase | Estado | Resultado |
| --- | --- | --- |
| 0. Monorepo | Lista | Vite, React y TypeScript con pnpm workspaces. Git conserva las versiones en la carpeta de Parcela |
| 1. Ahorro en el navegador | Conectado a Devnet | Seis lotes, saldos y actividad leídos de las bóvedas. El nombre, el cultivo y el ritmo se guardan en el navegador |
| 2. PWA | Compilada y probada en Chromium | Manifiesto, iconos y precaché. La app volvió a abrir sin conexión. Falta comprobar la instalación en Android y iPhone físicos |
| 3. Programa y wallet | Programa desplegado y flujo conectado | Programa en Devnet, firmas públicas de creación, aporte y retiro y cliente web para Phantom |
| 4. Cultivos y escena | Lista para revisión | Three.js dibuja los lotes planos con la textura y los ríos de Quri-Ñawi. Café, maíz y cacao crecen según el saldo y muestran cuidado según el ritmo de aportes |
| 5. Emprendimientos | Simulador listo para revisión | Tres negocios ficticios con cifras en bolivianos y comparación de escenarios. El módulo de financiamiento se evaluará después de recibir comentarios |
| 6. Piloto | Pendiente | Recoger comentarios de uso y comprobar instalación y firma en teléfonos físicos |

## Entorno y dependencias

| Uso | Entorno | Estado |
| --- | --- | --- |
| Ver la web y navegar por el prototipo | Windows, Edge y PowerShell | Node.js 24.22.1, pnpm 10.33.0 y dependencias instaladas. El comando de arranque es `pnpm.cmd dev` |
| Compilar la PWA y probar la caché | Windows y PowerShell | `pnpm.cmd build` y `pnpm.cmd preview` |
| Compilar el programa | Ubuntu en WSL2 | Agave 4.1.2, AVM y Anchor 1.2.2 instalados. El programa y su IDL se generaron con `anchor build` |
| Reproducir la prueba de transferencias | Validador en Ubuntu, prueba de Node en Windows | Pasó con wallets y mint generados para la prueba local |
| Firmar y verificar en Devnet | Cuenta de desarrollo, Phantom, RPC y mint de prueba | Creación, aporte y retiro confirmados. [Evidencia](evidencia-devnet.json) |
| Instalar en teléfono físico | Origen HTTPS y teléfono de prueba | Pendiente de preparar el acceso y comprobar la instalación. El código puede seguir en Git local |

Usa Node y pnpm de Windows para la app y Ubuntu para Anchor y el validador. Desde Ubuntu se puede entrar a las mismas fuentes bajo `/mnt/c/`. Para Vite, conserva las dependencias de Node en el sistema donde las instalaste, ya que incluye binarios específicos de cada plataforma. [Guía de revisión](GUIA-DE-REVISION.md#abrir-parcela-en-windows) · [Prueba local del programa](DEVNET.md#compilación-y-prueba-local)

### Fase 3 Programa y wallet

El programa se publicó en Devnet y la web solicita firmas mediante el proveedor de Phantom. La siguiente revisión en dispositivos debe comprobar la instalación, la conexión desde una wallet móvil compatible y los cambios de cuenta. [Devnet y cuentas de prueba](DEVNET.md) · [Conexión móvil de Phantom](https://help.phantom.com/articles/connect-your-phantom-wallet-to-apps-29995498642195)

## Cómo crecen y se cuidan los cultivos

La **madurez** y el **cuidado** se calculan de forma independiente con el saldo y la actividad confirmados de cada bóveda.

| Estado | Regla que usa la app | Efecto |
| --- | --- | --- |
| Madurez | Dividir el saldo de la bóveda entre el objetivo. Los umbrales son 25 %, 50 % y 100 % | El cultivo pasa por semilla, brote, desarrollo y cosecha. Si un retiro cruza un umbral, cambia de etapa |
| Ritmo | Contar desde el aporte reciente según la frecuencia semanal, quincenal o mensual. Hay un margen de tres días | Si se vence el margen, cambia el aspecto del suelo y las hojas. Un nuevo aporte reinicia el plazo |

Los controles de pausa, cambio de frecuencia de una meta existente y ocultación del cuidado son mejoras para evaluar.

## Criterios para el próximo piloto

- Una persona puede crear una meta y entender su avance con la maqueta o con la vista satelital de respaldo.
- La app muestra los movimientos de Devnet, actualiza el saldo tras la confirmación y abre ambas firmas en Explorer.
- El instalable se comprueba en Android y iPhone con HTTPS. La experiencia indica qué hacer sin red o cuando la firma requiere abrir una wallet compatible.
- Se observa si el cultivo anima a completar un segundo aporte. Se recoge también si el efecto de atraso resulta útil o genera presión.
- Las fichas de Emprendimientos se prueban como simulador. Si se valida un flujo de financiamiento, se definen sus reglas de vencimiento, devolución y reparto. [Modelo y supuestos de Emprendimientos](EMPRENDIMIENTOS.md)

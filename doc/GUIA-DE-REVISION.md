# Parcela — Guía de revisión y bitácora

**Actualizado el 29 de noviembre de 2026.**

**Puedes abrir Parcela en Windows con PowerShell y Edge.** La app web funciona con Node y pnpm. Ubuntu en WSL2 se usa para compilar o probar el programa de Solana. Para revisar la interfaz basta con abrir la app en Windows.

## Abrir Parcela en Windows

1. Abre **PowerShell** y entra a la carpeta del proyecto.

   ```powershell
   Set-Location -LiteralPath 'C:\ruta\Parcela'
   ```

2. Inicia la aplicación.

   ```powershell
   pnpm.cmd dev
   ```

3. Abre en Edge la dirección que imprima la terminal. Por lo general es **http://localhost:5173**. Deja PowerShell abierto mientras revisas. Cuando termines, pulsa **Ctrl+C** en esa terminal.

Node.js **24.22.1** y pnpm **10.33.0** ya están instalados en esta computadora, junto con las dependencias del proyecto. Se usa `pnpm.cmd` porque el monorepo está configurado con pnpm y sus versiones están fijadas en `pnpm-lock.yaml`. Si copias el proyecto o te faltan dependencias, ejecuta desde la misma carpeta:

```powershell
pnpm.cmd install --frozen-lockfile --store-dir .pnpm-store
pnpm.cmd dev
```

Para revisar la compilación de producción o probar la PWA sin conexión, usa estos comandos y abre la dirección de `preview`, normalmente **http://localhost:4173**. Carga la página una primera vez con conexión para que el *service worker* guarde sus recursos. En el teléfono, la prueba de instalación requiere servir esa compilación por HTTPS desde un origen confiable.

```powershell
pnpm.cmd build
pnpm.cmd preview
```

## Qué revisar en la app

| Paso | Qué hacer | Qué deberías ver |
| --- | --- | --- |
| 1. Mapa | Abre **Mis parcelas**, gira el mapa, acerca la vista y selecciona un lote | Seis lotes sobre una superficie plana. La textura y los cauces vienen de Quri-Ñawi. La distribución en cuadrícula se inspiró en Arvora |
| 2. Meta | Conecta Phantom habilitado para Devnet. Elige un lote, define monto, cultivo y frecuencia y firma | Tu meta aparece después de que Solana confirma la creación de la bóveda |
| 3. Ahorro | En una meta de 10, aporta 3 tokens de prueba y retira 1. Autoriza ambas firmas | El avance pasa a 30 % y **Brote**, luego a 20 % y **Semilla**. Cada movimiento enlaza a Explorer |
| 4. Cuidado | Consulta cuánto tiempo ha pasado desde el último aporte | El terreno y las hojas muestran cuándo venció el ritmo de aporte con su margen |
| 5. Emprendimientos | Elige **Yungas Tostado**, escribe **Bs 100** y alterna entre los escenarios | La devolución ilustrativa es **Bs 36** en el adverso, **Bs 108** en el base y **Bs 132** en el favorable. La pantalla muestra ventas, costos, plazo y fondo de devolución |
| 6. Recarga | Recarga la página y vuelve al lote | El saldo se recupera de la bóveda. El navegador conserva el nombre, el cultivo y el ritmo |
| 7. Video | Abre **Ver demo** en la navegación | Un video de 68 segundos con controles, resumen y enlaces a las transacciones del recorrido |

La vista sin wallet permite consultar una meta pública. Para mover fondos, necesitas conexión, una cuenta de Phantom y SOL y USDC de prueba en Devnet. Emprendimientos usa cifras ficticias para enseñar la comparación de escenarios. [Guía de Devnet](DEVNET.md) · [Detalle de Emprendimientos](EMPRENDIMIENTOS.md)

## Bitácora de lo construido

| Paso | Trabajo terminado | Evidencia |
| --- | --- | --- |
| 1. Monorepo | Se creó el repositorio Git local con React, TypeScript, Vite y pnpm workspaces | Commit `e828e0d` |
| 2. Primer prototipo | Se adaptó el terreno de Quri-Ñawi, se incorporaron los tres cultivos y las simulaciones de ahorro, y se preparó la PWA | Commit `33c2a6a` |
| 3. Mapa plano y Emprendimientos | Se quitó el relieve, se añadieron seis lotes con metas independientes y se creó el simulador en bolivianos | Commit `d4da3b1` |
| 4. Herramientas y programa | Se instalaron Agave 4.1.2, AVM y Anchor CLI 1.2.2 en Ubuntu. Se creó el programa que abre una meta y mueve tokens hacia y desde su bóveda | Commit `eb041e3` |
| 5. Pruebas web | Se comprobó el recorrido en Chromium con tamaños de escritorio, tablet y móvil, la reapertura sin conexión, la selección directa en la maqueta y la conservación de la meta anterior en el lote 01 | Compilación web y verificación en navegador |
| 6. Pruebas de Solana | Se compiló el programa y su IDL. En un validador local pasó la prueba de aportar y retirar. También se rechazaron un retiro firmado por otra cuenta, un retiro por encima del saldo y un aporte de cero | `anchor build` y `pnpm.cmd test:program` |
| 7. Solana Devnet | Se publicó el programa y se finalizaron la creación de una meta, un aporte y un retiro | [Registro del cliente](evidencia-devnet.json) |

La bitácora completa se consulta con `git log --oneline`. La rama `main` se publica en [Jose1Quispe/Parcela](https://github.com/Jose1Quispe/Parcela).

## Cuándo se usa Ubuntu

| Tarea | Dónde se realiza |
| --- | --- |
| Abrir y revisar la web, el mapa y Emprendimientos | PowerShell y navegador en Windows |
| Compilar la web o servir la PWA en localhost | PowerShell en Windows |
| Compilar Rust y generar el binario y el IDL del programa | Ubuntu en WSL2. Se usa `anchor build` |
| Repetir las pruebas del programa | Se inicia el validador en Ubuntu y se ejecuta `pnpm.cmd test:program` desde PowerShell |

Los comandos de compilación y del validador están en la [guía técnica de Devnet](DEVNET.md#compilación-y-prueba-local). Puedes conectar Phantom en Edge y autorizar las firmas desde la extensión.

## Qué sigue después de la revisión

1. **Revisar el prototipo en Windows.** Puedes repetir los pasos de esta guía y decidir qué ajustes quieres en la distribución del mapa, el cuidado de los cultivos o las fichas de Emprendimientos.
2. **Probar en teléfonos reales.** Verificar la instalación de la PWA por HTTPS y, por separado, comprobar el recorrido de firma que soporte cada wallet móvil.
3. **Validar el uso de Emprendimientos.** Recoger tus comentarios sobre la ficha y el calculador. Una prueba on-chain de financiamiento tendría reglas propias para plazo, devolución y reparto. [Propuesta de financiamiento](EMPRENDIMIENTOS.md)

Para esta revisión visual, basta la carpeta del proyecto y el comando de Windows. El [informe del proyecto](INFORME-DEL-PROYECTO.md) reúne el producto y la arquitectura. El [plan de construcción](PLAN-DE-CONSTRUCCION.md) detalla los hitos técnicos.

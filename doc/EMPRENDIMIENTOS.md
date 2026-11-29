# Emprendimientos en Parcela

La sección **Emprendimientos** ya se puede revisar desde Windows. Incluye Yungas Tostado (Bs 1.000), Huerta del Valle (Bs 2.000) y Taller Ayni (Bs 3.000). Son negocios ficticios con supuestos ilustrativos de ventas, costos y porcentaje del excedente destinado a devolver aportes. Cada escenario usa el mismo plazo de su ficha. El cálculo usa bolivianos y opera por separado de las metas de ahorro y de sus saldos de prueba. [Recorrido de revisión](GUIA-DE-REVISION.md#qué-revisar-en-la-app)

## Cálculo

1. El excedente mensual se obtiene restando los costos de las ventas.
2. El fondo de devolución es el excedente mensual positivo multiplicado por el plazo en meses y por la proporción destinada a devolución.
3. La devolución de cada persona es el fondo multiplicado por su aporte dividido entre la meta de financiamiento. El cálculo supone que se completó la meta.
4. El rendimiento del período es la diferencia entre la devolución y el aporte, expresada como porcentaje del aporte.

En Yungas Tostado, el caso base supone Bs 900 al mes de excedente, seis meses y una asignación del 20 %. El fondo sería Bs 1.080. Si el objetivo de Bs 1.000 se hubiera financiado por completo, un aporte simulado de Bs 100 recibiría Bs 108. El escenario adverso reduce el fondo a Bs 360 y devuelve Bs 36. Un excedente nulo deja la devolución en cero. Los escenarios son ilustraciones de caja y la cifra resultante cambia con los supuestos.

## Relación con los lotes y con Solana

El dibujo de un cultivo es una forma de leer el saldo y el hábito de aportar. Tokenizar ese dibujo permitiría identificarlo o transferirlo. Para usar fondos de una meta como garantía haría falta una autorización explícita, una bóveda que pueda inmovilizarlos y un contrato que indique quién y en qué condiciones puede cobrarlos. Ese producto requeriría revisar custodia, liquidez, incumplimiento y liberación de la garantía.

El programa de ahorro del monorepo implementa la bóveda por meta. Si se valida la idea de financiar emprendimientos, el siguiente prototipo en Solana sería un programa separado con meta, vencimiento, devolución si la campaña no se completa y registro del reparto. Una prueba de Devnet usaría tokens de prueba e importes de ejemplo. Para operar con dinero real en Bolivia primero habría que revisar la actividad y su encuadre con asesoría local, y definir con una entidad habilitada cómo entran y salen los fondos y qué derechos adquiere cada participante. ASFI incluye las plataformas de financiamiento y la actividad con activos tokenizados entre los servicios contemplados en el marco de empresas de tecnología financiera. [Decreto Supremo 5384](https://www.asfi.gob.bo/sites/default/files/2025-08/Decreto%20Supremo%20N%C2%B0%205384%20de%20fecha%207%20de%20mayo%20de%202025.pdf) · [Información de ASFI](https://asfi.gob.bo/node/1478)

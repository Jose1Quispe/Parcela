import evidence from '../../../doc/evidencia-web-devnet.json'
import { explorer } from './devnet'

const steps = [
  { title: 'Crea una meta', description: 'Una laptop, un viaje o tus materiales. Elige un lote y define cuánto quieres ahorrar.', signature: evidence.operations.initialize.signature },
  { title: 'Mira crecer tu ahorro', description: 'Un aporte de 3 sobre una meta de 10 lleva el cultivo a Brote, con un avance del 30 %.', signature: evidence.operations.deposit.signature },
  { title: 'Retira cuando lo necesites', description: 'El retiro de 1 deja un saldo de 2. La parcela vuelve a Semilla y conserva la actividad.', signature: evidence.operations.withdraw.signature },
]

export function Demo() {
  return (
    <main className="demo-page" aria-labelledby="demo-title">
      <header className="demo-intro">
        <span className="eyebrow">Parcela en acción · 1 min 08 s</span>
        <h1 id="demo-title">Así crece tu meta.</h1>
        <p>Recorre una meta de ahorro, desde su creación hasta un aporte y un retiro confirmados en Solana Devnet.</p>
      </header>
      <figure className="demo-player">
        <video controls playsInline preload="metadata" poster="/demo/parcela-demo.jpg"
          aria-label="Video de demostración de Parcela" aria-describedby="demo-caption">
          <source src="/demo/parcela-demo.mp4" type="video/mp4" />
          Tu navegador no puede reproducir el video. <a href="/demo/parcela-demo.mp4">Abre la demo en MP4</a>.
        </video>
        <figcaption id="demo-caption">La grabación usa tokens SPL de prueba y un firmante de desarrollo en Chromium. La aplicación permite conectar Phantom para gestionar tus propias metas en Devnet.</figcaption>
      </figure>
      <section className="demo-steps" aria-label="Resumen del video y comprobantes">
        {steps.map((step) => (
          <article key={step.title}>
            <h2>{step.title}</h2>
            <p>{step.description}</p>
            <a href={explorer('tx', step.signature)} target="_blank" rel="noreferrer">Ver transacción en Explorer</a>
          </article>
        ))}
      </section>
      <p className="demo-download"><a href="/demo/parcela-demo.mp4" download>Descargar video</a> · Puedes ver esta demo sin conectar una wallet.</p>
    </main>
  )
}

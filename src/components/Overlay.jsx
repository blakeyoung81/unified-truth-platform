import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { proofs } from '../data/proofs'

export default function Overlay({ currentStep, setStep }) {
  const proof = proofs[currentStep]
  const last = proofs.length - 1

  return (
    <div className="earth-overlay">
      <header>
        <Link to="/" className="back" style={{ pointerEvents: 'auto', textDecoration: 'none', color: '#9aa3b8', fontSize: '.85rem', border: '1px solid rgba(255,255,255,.12)', padding: '7px 12px', borderRadius: 999, background: 'rgba(7,10,18,.55)' }}>← All claims</Link>
        <div className="title">Claim 01 · “The Earth is flat”</div>
        <div className="count">{currentStep + 1} / {proofs.length}</div>
      </header>

      <div>
        <div className="earth-panel">
          <AnimatePresence mode="wait">
            <motion.div key={currentStep} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.35 }}>
              <h2>{proof.title}</h2>
              <p>{proof.description}</p>
              {proof.why && <div className="why">{proof.why}</div>}
            </motion.div>
          </AnimatePresence>

          <div className="earth-nav">
            <button onClick={() => setStep(Math.max(0, currentStep - 1))} disabled={currentStep === 0}>Previous</button>
            {currentStep < last
              ? <button className="primary" onClick={() => setStep(currentStep + 1)}>Next proof →</button>
              : <Link to="/" className="btn primary" style={{ pointerEvents: 'auto' }}>Debunk another claim →</Link>}
            <div className="dots">
              {proofs.map((_, i) => <i key={i} className={i === currentStep ? 'on' : ''} onClick={() => setStep(i)} />)}
            </div>
          </div>
        </div>
        <div className="earth-hint">Drag to orbit · scroll to zoom · the camera re-frames each proof on its own</div>
      </div>
    </div>
  )
}

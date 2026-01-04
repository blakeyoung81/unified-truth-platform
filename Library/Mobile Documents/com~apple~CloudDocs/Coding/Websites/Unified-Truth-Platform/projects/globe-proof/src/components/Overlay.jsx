import { motion, AnimatePresence } from 'framer-motion'
import { proofs } from '../data/proofs'

export default function Overlay({ currentStep, setStep }) {
    const proof = proofs[currentStep]

    return (
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '40px' }}>

            {/* Header */}
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pointerEvents: 'auto' }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>THE SPHERE OF TRUTH</h1>
                <div style={{ fontSize: '0.9rem', opacity: 0.7 }}>{currentStep + 1} / {proofs.length}</div>
            </header>

            {/* Content */}
            <div style={{ maxWidth: '500px', pointerEvents: 'auto' }}>
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentStep}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.5 }}
                    >
                        <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem', lineHeight: 1.1 }}>{proof.title}</h2>
                        <p style={{ fontSize: '1.1rem', lineHeight: 1.6, color: '#ccc' }}>{proof.description}</p>
                    </motion.div>
                </AnimatePresence>

                {/* Navigation */}
                <div style={{ display: 'flex', gap: '20px', marginTop: '30px' }}>
                    <button
                        onClick={() => setStep(Math.max(0, currentStep - 1))}
                        disabled={currentStep === 0}
                        style={{
                            background: 'transparent',
                            border: '1px solid rgba(255,255,255,0.3)',
                            color: 'white',
                            padding: '10px 20px',
                            borderRadius: '30px',
                            cursor: currentStep === 0 ? 'auto' : 'pointer',
                            opacity: currentStep === 0 ? 0.3 : 1
                        }}
                    >
                        Previous
                    </button>
                    <button
                        onClick={() => setStep(Math.min(proofs.length - 1, currentStep + 1))}
                        disabled={currentStep === proofs.length - 1}
                        style={{
                            background: 'white',
                            border: 'none',
                            color: 'black',
                            padding: '10px 30px',
                            borderRadius: '30px',
                            fontWeight: 'bold',
                            cursor: currentStep === proofs.length - 1 ? 'auto' : 'pointer',
                            opacity: currentStep === proofs.length - 1 ? 0.3 : 1
                        }}
                    >
                        Next Proof
                    </button>
                </div>
            </div>
        </div>
    )
}

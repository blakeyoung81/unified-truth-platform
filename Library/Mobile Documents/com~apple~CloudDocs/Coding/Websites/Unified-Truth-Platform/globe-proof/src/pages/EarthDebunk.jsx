import React, { useState, useRef, Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import { Link } from 'react-router-dom'
import Experience from '../components/Experience'
import Overlay from '../components/Overlay'

export default function EarthDebunk() {
    const [step, setStep] = useState(0)
    const controlsRef = useRef()
    const interacting = useRef(false)

    return (
        <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
            {/* Back Button */}
            <div style={{ position: 'absolute', top: 20, left: 20, zIndex: 1000 }}>
                <Link
                    to="/"
                    style={{
                        color: 'white',
                        textDecoration: 'none',
                        background: 'rgba(0,0,0,0.5)',
                        padding: '10px 20px',
                        borderRadius: '20px',
                        border: '1px solid rgba(255,255,255,0.2)',
                        backdropFilter: 'blur(5px)'
                    }}
                >
                    ← Back to Hub
                </Link>
            </div>

            <Canvas camera={{ position: [0, 0, 10] }}>
                <Suspense fallback={null}>
                    <Stars radius={300} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
                </Suspense>

                <OrbitControls
                    ref={controlsRef}
                    enablePan={true}
                    enableZoom={true}
                    minDistance={1.5}
                    maxDistance={100}
                    onStart={() => { if (controlsRef.current) controlsRef.current.userInteracting = true }}
                    onEnd={() => { if (controlsRef.current) controlsRef.current.userInteracting = false }}
                />

                <Experience currentStep={step} controlsRef={controlsRef} />
            </Canvas>
            <Overlay currentStep={step} setStep={setStep} />
        </div>
    )
}

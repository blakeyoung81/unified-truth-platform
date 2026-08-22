import React, { useState, useRef, Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import Experience from '../components/Experience'
import Overlay from '../components/Overlay'

export default function EarthDebunk() {
  const [step, setStep] = useState(0)
  const controlsRef = useRef()

  return (
    <div className="fullscreen">
      <Canvas camera={{ position: [0, 0, 10] }} dpr={[1, 2]}>
        <color attach="background" args={['#02040a']} />
        <Suspense fallback={null}>
          <Stars radius={300} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
          <Experience currentStep={step} controlsRef={controlsRef} />
        </Suspense>
        <OrbitControls
          ref={controlsRef}
          enablePan={false}
          enableZoom={true}
          minDistance={1.5}
          maxDistance={100}
          onStart={() => { if (controlsRef.current) controlsRef.current.userInteracting = true }}
          onEnd={() => { if (controlsRef.current) controlsRef.current.userInteracting = false }}
        />
      </Canvas>
      <Overlay currentStep={step} setStep={setStep} />
    </div>
  )
}

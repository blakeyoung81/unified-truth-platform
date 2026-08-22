import React, { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { Stars, Float } from '@react-three/drei'

export default function HubBackground() {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 8] }}>
      <color attach="background" args={['#070a12']} />
      <Suspense fallback={null}>
        <Stars radius={120} depth={60} count={4000} factor={4} saturation={0} fade speed={0.6} />
      </Suspense>
      <ambientLight intensity={0.6} />
      <Float speed={1.5} rotationIntensity={0.6} floatIntensity={1}>
        <mesh position={[4.5, -1, -6]} rotation={[0.2, 0.4, 0.5]}>
          <icosahedronGeometry args={[1.6, 1]} />
          <meshStandardMaterial wireframe color="#1e3a5f" />
        </mesh>
      </Float>
      <Float speed={1.2} rotationIntensity={1} floatIntensity={0.6}>
        <mesh position={[-5, 2.5, -8]} rotation={[0.5, 0.5, 0]}>
          <dodecahedronGeometry args={[2, 0]} />
          <meshStandardMaterial wireframe color="#3b2e12" />
        </mesh>
      </Float>
      <Float speed={1.8} rotationIntensity={0.8} floatIntensity={0.8}>
        <mesh position={[0, -4, -7]} rotation={[0.3, 0.2, 0.4]}>
          <torusKnotGeometry args={[1, 0.3, 80, 12]} />
          <meshStandardMaterial wireframe color="#143d32" />
        </mesh>
      </Float>
    </Canvas>
  )
}

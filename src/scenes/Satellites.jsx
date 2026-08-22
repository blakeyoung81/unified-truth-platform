import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Line, Html, Trail } from '@react-three/drei'
import * as THREE from 'three'

function DetailedSatellite({ color = 'gold', label }) {
    return (
        <group scale={0.6}>
            {/* Main body */}
            <mesh>
                <boxGeometry args={[0.08, 0.08, 0.08]} />
                <meshStandardMaterial color={color} metalness={0.8} roughness={0.3} />
            </mesh>
            {/* Panels */}
            <mesh position={[0.12, 0, 0]}>
                <boxGeometry args={[0.16, 0.01, 0.06]} />
                <meshStandardMaterial color="#3333ff" metalness={0.5} roughness={0.1} />
            </mesh>
            <mesh position={[-0.12, 0, 0]}>
                <boxGeometry args={[0.16, 0.01, 0.06]} />
                <meshStandardMaterial color="#3333ff" metalness={0.5} roughness={0.1} />
            </mesh>
            <Html distanceFactor={4} position={[0, 0.1, 0]}>
                <div style={{ color: color, fontSize: '10px', textShadow: '0 0 2px black', fontWeight: 'bold' }}>{label}</div>
            </Html>
        </group>
    )
}

function OrbitingSat({ speed, inclination, radius, phase, label, color }) {
    const ref = useRef()
    const target = new THREE.Vector3(0.5, 0.5, 0.8).normalize() // Fixed triangulation point on earth

    useFrame(({ clock }) => {
        if (!ref.current) return
        const t = clock.elapsedTime * speed + phase

        // Parametric orbit equation
        const x = radius * Math.cos(t)
        const z = radius * Math.sin(t)
        const y = x * Math.sin(inclination) // tilt it
        // Re-normalize x/z for circular orbit projected? Not quite.
        // Simple rotation matrix application is better.

        const pos = new THREE.Vector3(radius * Math.cos(t), 0, radius * Math.sin(t))
        pos.applyAxisAngle(new THREE.Vector3(1, 0, 1).normalize(), inclination)

        ref.current.position.copy(pos)
        ref.current.lookAt(0, 0, 0)
    })

    return (
        <group ref={ref}>
            <Trail width={1} length={20} color={color} attenuation={(t) => t * t}>
                <DetailedSatellite color={color} label={label} />
            </Trail>
            {/* Triangulation Beam (fades in out or always on?) */}
            {/* Lets assume we show it when it's somewhat above horizon for the target? Simplified: just show it. */}
            <Line points={[[0, 0, 0], new THREE.Vector3().subVectors(target, new THREE.Vector3()).multiplyScalar(3)]} color={color} transparent opacity={0.1} lineWidth={1} />
        </group>
    )
}

export default function Satellites() {
    const earthPoint = new THREE.Vector3(0.5, 0.5, 0.8).normalize()

    return (
        <group>
            <OrbitingSat speed={0.2} radius={1.5} inclination={0.5} phase={0} label="GPS IIR-11" color="#00ff00" />
            <OrbitingSat speed={0.15} radius={1.8} inclination={2} phase={2} label="GLONASS K2" color="#ffaa00" />
            <OrbitingSat speed={0.25} radius={1.4} inclination={-1} phase={4} label="GALILEO GSAT0204" color="#00aaff" />

            {/* Triangulation Target Visualization */}
            <mesh position={earthPoint} scale={0.05}>
                <sphereGeometry />
                <meshBasicMaterial color="white" />
                <Html distanceFactor={3.5}>
                    <div style={{ background: 'black', color: 'white', padding: '5px', borderRadius: '4px', fontSize: '10px' }}>
                        Your Phone (GPS)
                    </div>
                </Html>
            </mesh>
        </group>
    )
}

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html, Trail } from '@react-three/drei'
import * as THREE from 'three'
import { latLonToVector3 } from '../utils/geo'

export default function Antarctica() {
    const sunRef = useRef()
    const polePos = latLonToVector3(-90, 0, 1.01)

    useFrame(({ clock }) => {
        if (!sunRef.current) return
        const t = clock.elapsedTime * 0.5

        // Orbit around the pole (Y axis in our rotated group logic? No, global Y is weird if tilted).
        // Globe is tilted 23.5 deg in Globe.jsx. 
        // This scene is children of Experience, which is NOT tilted group. 
        // The Globe component handles its own tilt.
        // So here, -90 lat is (0, -1, 0) roughly.

        // We want a sun that circles the horizon at -90.
        // In December (Solstice), sun is at -23.5 declination.
        // From South Pole (-90), looking up, the sun is 23.5 deg above horizon constantly.

        const declination = -23.5 * (Math.PI / 180)
        const height = Math.sin(-declination) // Positive relative to south pole plane? 
        // Wait, -90 is vector (0, -1, 0).
        // The sun vector should rotate around Y axis (0, 1, 0) but be offset.

        // Let's mimic the sun vector direction:
        const x = Math.cos(t) * Math.cos(declination)
        const z = Math.sin(t) * Math.cos(declination)
        const y = Math.sin(declination) // approx -0.39

        // Position the "Sun" mesh far away
        const dist = 3.5
        sunRef.current.position.set(x * dist, y * dist, z * dist)
        sunRef.current.lookAt(0, 0, 0)
    })

    return (
        <group>
            {/* The "Sun" simulating 24h cycle */}
            <mesh ref={sunRef}>
                <sphereGeometry args={[0.2, 32, 32]} />
                <meshBasicMaterial color="#ffffaa" />
                <Html position={[0, -0.3, 0]}>
                    <div style={{ color: 'yellow', fontWeight: 'bold' }}>Midnight Sun</div>
                </Html>
            </mesh>

            {/* Marker at Pole */}
            <mesh position={polePos} rotation={[Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.2, 32]} />
                <meshBasicMaterial color="yellow" transparent opacity={0.2} side={2} />
            </mesh>

            <Html position={[0, -1.2, 0]} distanceFactor={3.5}>
                <div style={{ background: 'rgba(0,0,0,0.8)', padding: '10px', width: '250px', borderRadius: '4px' }}>
                    Inside the Antarctic Circle, the sun stays above the horizon for 24h.
                    This allows for continuous timelapse videos which are impossible on a Flat Earth model.
                </div>
            </Html>
        </group>
    )
}

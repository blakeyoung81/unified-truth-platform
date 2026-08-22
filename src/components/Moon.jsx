import React, { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'

export default function Moon() {
    const moonRef = useRef()
    const moonOrbitRef = useRef()

    useFrame((state, delta) => {
        // Orbit the Moon
        // Moon orbits Earth every ~27.3 days
        // With 1 sec = 1 day, orbit speed is 2*PI / 27.3 radians per second
        if (moonOrbitRef.current) {
            moonOrbitRef.current.rotation.y += delta * (Math.PI * 2 / 27.3)
        }

        // Rotate the Moon itself (tidally locked, so same period as orbit)
        if (moonRef.current) {
            moonRef.current.rotation.y += delta * (Math.PI * 2 / 27.3)
        }
    })

    return (
        <group rotation={[0, 0, 0.1]} ref={moonOrbitRef}> {/* Slight inclination */}
            <group position={[15, 0, 0]}> {/* Moon distance from Earth */}
                <mesh ref={moonRef}>
                    <sphereGeometry args={[0.27, 32, 32]} /> {/* Moon is ~0.27 Earth radius */}
                    <meshStandardMaterial color="#888888" roughness={0.8} />
                </mesh>
                <Text
                    position={[0, 0.5, 0]}
                    fontSize={2}
                    scale={[0.25, 0.25, 0.25]}
                    color="white"
                    anchorX="center"
                    anchorY="middle"
                >
                    Moon
                </Text>
            </group>
        </group>
    )
}

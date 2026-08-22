import React, { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'

export default function SolarSystem() {
    const sunRef = useRef()
    const systemRef = useRef()

    useFrame((state, delta) => {
        // Rotate the Sun on its axis
        // Sun rotates on axis roughly every 27 days
        if (sunRef.current) {
            sunRef.current.rotation.y += delta * (Math.PI * 2 / 27)
        }

        // Orbit the ENTIRE solar system around the center (Earth)
        // This simulates Earth orbiting the Sun (Yearly orbit)
        // 1 sec = 1 day. 365 days = 365 seconds per orbit.
        if (systemRef.current) {
            systemRef.current.rotation.y += delta * (Math.PI * 2 / 365)
        }
    })

    return (
        <group ref={systemRef}>
            {/* The Sun */}
            {/* Positioned far away to act as the massive light source */}
            <group position={[50, 20, 50]} ref={sunRef}>
                <mesh>
                    <sphereGeometry args={[5, 32, 32]} />
                    <meshBasicMaterial color="#FDB813" />
                </mesh>
                <pointLight intensity={2} distance={200} decay={0} />
                <Text
                    position={[0, 6, 0]}
                    fontSize={2}
                    color="white"
                    anchorX="center"
                    anchorY="middle"
                >
                    Sun
                </Text>
            </group>

            {/* Directional light mimicking the sun's rays for the earth */}
            <directionalLight position={[50, 20, 50]} intensity={2} castShadow />
            <ambientLight intensity={0.1} />
        </group>
    )
}

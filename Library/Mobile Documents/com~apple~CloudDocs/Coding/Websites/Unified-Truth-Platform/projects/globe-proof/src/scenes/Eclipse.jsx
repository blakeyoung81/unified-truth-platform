import React, { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'

export default function Eclipse() {
    const shadowRef = useRef()

    useFrame((state, delta) => {
        // Move the shadow across the moon
        // Oscillate back and forth for the loop
        const t = state.clock.getElapsedTime()
        if (shadowRef.current) {
            // Move from right to left
            shadowRef.current.position.x = Math.sin(t * 0.5) * 1.5
        }
    })

    return (
        <group position={[3, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
            {/* Label */}
            <Text
                position={[0, 1.5, 0]}
                fontSize={0.3}
                color="white"
                anchorX="center"
                anchorY="middle"
            >
                Round Shadow = Round Earth
            </Text>

            {/* The Moon */}
            <mesh>
                <sphereGeometry args={[1, 64, 64]} />
                <meshStandardMaterial color="#cccccc" roughness={0.8} />
            </mesh>

            {/* The Earth's Shadow (Simulated) */}
            {/* A slightly larger, dark, transparent sphere passing in front */}
            <mesh ref={shadowRef} position={[1.5, 0, 0.8]}>
                <sphereGeometry args={[1.05, 64, 64]} />
                <meshBasicMaterial color="#000000" transparent opacity={0.85} />
            </mesh>
        </group>
    )
}

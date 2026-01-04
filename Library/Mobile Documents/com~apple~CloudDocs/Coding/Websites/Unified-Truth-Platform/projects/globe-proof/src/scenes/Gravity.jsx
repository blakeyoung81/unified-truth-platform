import { useFrame } from '@react-three/fiber'
import { useRef, useMemo } from 'react'
import * as THREE from 'three'

export default function Gravity() {
    const count = 100
    const meshRef = useRef()

    const particles = useMemo(() => {
        const temp = []
        for (let i = 0; i < count; i++) {
            const r = 1.5 + Math.random() // Start height
            const theta = Math.random() * Math.PI * 2
            const phi = Math.random() * Math.PI

            const x = r * Math.sin(phi) * Math.cos(theta)
            const y = r * Math.cos(phi)
            const z = r * Math.sin(phi) * Math.sin(theta)
            temp.push({ pos: new THREE.Vector3(x, y, z), speed: 0.01 + Math.random() * 0.02 })
        }
        return temp
    }, [])

    const dummy = new THREE.Object3D()

    useFrame(() => {
        if (!meshRef.current) return

        particles.forEach((p, i) => {
            // Move towards center (0,0,0)
            const dist = p.pos.length()
            if (dist > 1.02) {
                p.pos.multiplyScalar(1 - p.speed * 0.1) // Lerp in
            } else {
                // Reset if hit surface
                p.pos.setLength(2 + Math.random())
            }

            dummy.position.copy(p.pos)
            dummy.scale.setScalar(0.02)
            dummy.updateMatrix()
            meshRef.current.setMatrixAt(i, dummy.matrix)
        })
        meshRef.current.instanceMatrix.needsUpdate = true
    })

    return (
        <instancedMesh ref={meshRef} args={[null, null, count]}>
            <sphereGeometry args={[1, 8, 8]} />
            <meshBasicMaterial color="cyan" />
        </instancedMesh>
    )
}

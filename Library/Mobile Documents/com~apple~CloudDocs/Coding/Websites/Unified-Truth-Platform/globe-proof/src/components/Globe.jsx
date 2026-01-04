import { useRef } from 'react'
import { useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'

export default function Globe() {
    const globeRef = useRef()
    const cloudsRef = useRef()

    const [colorMap, normalMap, specularMap, cloudsMap] = useTexture([
        '/textures/earth_daymap.jpg',
        '/textures/earth_normal.jpg',
        '/textures/earth_specular.jpg',
        '/textures/earth_clouds.jpg'
    ])

    const earthRef = useRef()

    useFrame((state, delta) => {
        // Rotate Earth
        if (earthRef.current) {
            earthRef.current.rotation.y += delta * (Math.PI * 2) // 1 day/sec
        }
        // Rotate Clouds (slightly faster for dynamic effect, or same speed)
        if (cloudsRef.current) {
            cloudsRef.current.rotation.y += delta * (Math.PI * 2) * 1.02
        }
    })

    return (
        <group>
            {/* Earth Mesh */}
            <mesh ref={earthRef}>
                <sphereGeometry args={[1, 64, 64]} />
                <meshPhongMaterial
                    map={colorMap}
                    normalMap={normalMap}
                    specularMap={specularMap}
                    shininess={5}
                />
            </mesh>

            {/* Clouds Mesh */}
            <mesh ref={cloudsRef} scale={[1.005, 1.005, 1.005]}>
                <sphereGeometry args={[1, 64, 64]} />
                <meshStandardMaterial
                    map={cloudsMap}
                    transparent
                    opacity={0.4}
                    blending={2} // Additive blending for glow effect
                    side={0} // FrontSide
                    depthWrite={false}
                />
            </mesh>
        </group>
    )
}

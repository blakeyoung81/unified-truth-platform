import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { latLonToVector3 } from '../utils/geo'
import * as THREE from 'three'

export default function Ships() {
    const shipRef = useRef()

    // Start at a location
    const startLat = 0
    const startLon = 0

    useFrame((state) => {
        if (!shipRef.current) return

        // Time cycles every 20 seconds
        const t = (state.clock.elapsedTime * 0.05) % 1

        // Move ship "East" by increasing longitude
        // Distances: 360 degrees. Let's move it 15 degrees over the horizon.
        const currentLon = t * 15

        // Calculate Position on Globe (r=1.005 to float on water)
        // Water is at 1.0, Globe at 1.0
        const r = 1.001
        const pos = latLonToVector3(0, currentLon, r)

        shipRef.current.position.copy(pos)

        // Orientation
        // 1. Look at center of earth (down vector)
        shipRef.current.lookAt(0, 0, 0)

        // 2. Rotate to be upright (rotate X -90)
        shipRef.current.rotateX(-Math.PI / 2)

        // 3. Rotate to face travel direction (East = Z neg?)
        // If at (0,0), Normal is Z. Travel is +X (East).
        // Let's just hardcode rotation offset until it looks right
        shipRef.current.rotateZ(-Math.PI / 2)
    })

    return (
        <group>
            {/* The Ship Group */}
            <group ref={shipRef} scale={[0.5, 0.5, 0.5]}> {/* Scale down the "Big Boat" to fit planet scale */}

                {/* Visualizing a "Large" Ship to make the hull disappearance obvious */}

                {/* HULL */}
                <mesh position={[0, 0.03, 0]}>
                    <boxGeometry args={[0.08, 0.06, 0.16]} />
                    <meshStandardMaterial color="#333" />
                </mesh>

                {/* DECK */}
                <mesh position={[0, 0.061, 0]}>
                    <boxGeometry args={[0.07, 0.01, 0.15]} />
                    <meshStandardMaterial color="#5e3a18" />
                </mesh>

                {/* CABIN */}
                <mesh position={[0, 0.08, -0.04]}>
                    <boxGeometry args={[0.06, 0.04, 0.05]} />
                    <meshStandardMaterial color="#eee" />
                </mesh>

                {/* MAST 1 */}
                <mesh position={[0, 0.15, 0.04]}>
                    <cylinderGeometry args={[0.002, 0.004, 0.2]} />
                    <meshStandardMaterial color="#5e3a18" />
                </mesh>

                {/* SAIL 1 */}
                <mesh position={[0, 0.18, 0.04]} rotation={[0, Math.PI / 2, 0]}>
                    <boxGeometry args={[0.08, 0.12, 0.002]} />
                    <meshStandardMaterial color="#fff" side={2} />
                </mesh>

                {/* MAST 2 */}
                <mesh position={[0, 0.18, -0.02]}>
                    <cylinderGeometry args={[0.002, 0.004, 0.25]} />
                    <meshStandardMaterial color="#5e3a18" />
                </mesh>

                {/* SAIL 2 */}
                <mesh position={[0, 0.22, -0.02]} rotation={[0, Math.PI / 2, 0]}>
                    <boxGeometry args={[0.1, 0.15, 0.002]} />
                    <meshStandardMaterial color="#fff" side={2} />
                </mesh>


                <Html position={[0, 0.3, 0]} distanceFactor={3.5} transform sprite >
                    <div style={{
                        color: 'white',
                        background: 'rgba(0,0,0,0.5)',
                        padding: '2px 5px',
                        borderRadius: '4px',
                        whiteSpace: 'nowrap',
                        fontSize: '12px'
                    }}>
                        SS Horizon
                    </div>
                </Html>
            </group>

            {/* Helper text fixed in view */}
            <Html position={[1.5, 0, 0]} distanceFactor={3.5} zIndexRange={[100, 0]}>
                <div style={{ width: '250px', background: 'rgba(0,0,0,0.8)', padding: '15px', borderRadius: '8px', border: '1px solid #444' }}>
                    <h4 style={{ margin: '0 0 5px 0', color: 'cyan' }}>Curvature Occlusion</h4>
                    <p style={{ fontSize: '12px', margin: 0, lineHeight: '1.4' }}>
                        Notice how the <strong>Hull</strong> of the ship disappears first as it moves over the curve, while the <strong>Sails</strong> remain visible longer. This is only possible on a spherical surface.
                    </p>
                </div>
            </Html>
        </group>
    )
}

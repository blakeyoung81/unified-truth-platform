import { Line, Html } from '@react-three/drei'
import { latLonToVector3 } from '../utils/geo'
import * as THREE from 'three'

export default function LaserExperiment() {
    const centerLat = 30.2
    const centerLon = -90.1
    const center = latLonToVector3(centerLat, centerLon, 1)

    // Two points separated by some distance
    // We exaggerate the scale heavily to make it visible
    const p1 = latLonToVector3(centerLat, centerLon - 2, 1.01)
    const p2 = latLonToVector3(centerLat, centerLon + 2, 1.01)

    // Laser source (Point A)
    const laserStart = latLonToVector3(centerLat, centerLon - 2, 1.03) // Slightly elevated

    // Target (Point B) at same height relative to center?
    // Strait line from A to B
    // If we draw a straight line between two elevated points on a sphere, the midpoint passes closer to the sphere.
    // If the points are far enough, the line goes THROUGH the sphere (water).

    const laserEnd = latLonToVector3(centerLat, centerLon + 2, 1.03)

    // Raycast / Intersection check? 
    // Visual only:
    // The straight line
    const laserPoints = [laserStart, laserEnd]

    return (
        <group>
            {/* Towers */}
            <mesh position={latLonToVector3(centerLat, centerLon - 2, 1.01)}>
                <cylinderGeometry args={[0.01, 0.01, 0.04]} />
                <meshBasicMaterial color="gray" />
            </mesh>
            <mesh position={latLonToVector3(centerLat, centerLon + 2, 1.01)}>
                <cylinderGeometry args={[0.01, 0.01, 0.04]} />
                <meshBasicMaterial color="gray" />
            </mesh>

            {/* The Laser */}
            <Line points={laserPoints} color="#00ff00" lineWidth={2} />

            {/* The "Bulge" (The earth itself) */}
            {/* Reference marker at midpoint where laser hits water or is blocked */}
            <mesh position={latLonToVector3(centerLat, centerLon, 1.01)}>
                <sphereGeometry args={[0.01, 8, 8]} />
                <meshBasicMaterial color="blue" />
            </mesh>

            <Html position={center} distanceFactor={3}>
                <div style={{ background: 'rgba(0,0,0,0.8)', padding: '5px', color: '#00ff00', fontSize: '10px', width: '120px' }}>
                    <strong>The "Bulge"</strong><br />
                    The laser is straight.<br />
                    The water is curved.<br />
                    At long distances, the water blocks the light.
                </div>
            </Html>
        </group>
    )
}

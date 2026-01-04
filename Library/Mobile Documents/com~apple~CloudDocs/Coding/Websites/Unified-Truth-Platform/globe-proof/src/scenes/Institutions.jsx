import { Html } from '@react-three/drei'
import { latLonToVector3 } from '../utils/geo'

const universities = [
    { name: "MIT / Harvard (Boston)", lat: 42.3601, lon: -71.0589 },
    { name: "Oxford / Cambridge (UK)", lat: 51.5074, lon: -0.1278 },
    { name: "Univ. of Tokyo", lat: 35.6762, lon: 139.6503 },
    { name: "Univ. of Sydney", lat: -33.8688, lon: 151.2093 },
    { name: "Univ. of Cape Town", lat: -33.9249, lon: 18.4241 }
]

export default function Institutions() {
    return (
        <group>
            {universities.map((u, i) => (
                <group key={i} position={latLonToVector3(u.lat, u.lon, 1.01)}>
                    <mesh>
                        <sphereGeometry args={[0.015, 16, 16]} />
                        <meshBasicMaterial color="#ff3333" />
                    </mesh>
                    <mesh position={[0, 0.05, 0]}>
                        <cylinderGeometry args={[0.002, 0.002, 0.1]} />
                        <meshBasicMaterial color="#ffffff" opacity={0.5} transparent />
                    </mesh>
                    <Html distanceFactor={10} position={[0, 0.1, 0]}>
                        <div style={{ color: 'white', background: 'rgba(255,0,0,0.6)', padding: '4px 8px', borderRadius: '4px', fontSize: '10px', whiteSpace: 'nowrap' }}>
                            {u.name}
                        </div>
                    </Html>
                </group>
            ))}
        </group>
    )
}

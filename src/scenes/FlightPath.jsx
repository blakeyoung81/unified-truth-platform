import { useMemo, useRef, useState } from 'react'
import { Line, Html, Float } from '@react-three/drei'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { latLonToVector3 } from '../utils/geo'

export default function FlightPath({ from, to }) {
    const radius = 1.01
    const planeRef = useRef()
    const [showFlatPath, setShowFlatPath] = useState(true)

    const startPos = useMemo(() => latLonToVector3(from[0], from[1], radius), [from])
    const endPos = useMemo(() => latLonToVector3(to[0], to[1], radius), [to])

    // 1. Great Circle Path (Real)
    const curve = useMemo(() => {
        const points = []
        for (let i = 0; i <= 40; i++) {
            const p = new THREE.Vector3().lerpVectors(startPos, endPos, i / 40).normalize().multiplyScalar(radius)
            points.push(p)
        }
        return new THREE.CatmullRomCurve3(points)
    }, [startPos, endPos])

    const linePoints = useMemo(() => curve.getPoints(100), [curve])

    // Animate plane along curve
    useFrame((state) => {
        if (!planeRef.current) return
        const t = (state.clock.elapsedTime * 0.1) % 1
        const pos = curve.getPointAt(t)
        const tangent = curve.getTangentAt(t)

        planeRef.current.position.copy(pos)

        // Orient plane
        const up = pos.clone().normalize()
        const axis = new THREE.Vector3().crossVectors(up, tangent).normalize()

        // Look along tangent, with Up vector away from center
        const lookAtPos = pos.clone().add(tangent)
        planeRef.current.lookAt(lookAtPos)
        planeRef.current.up.copy(up)
    })

    // 2. "Flat Earth" Path (Rhumb line / Straight on map) visualization
    // Visualizing what a "straight line" on a Mercator map looks like on a globe (it curves differently, usually longer)
    // Or simply a straight line through the earth to show "impossible" shortcut?
    // Let's draw a line that stays at constant latitude if possible, or just a different interpolated path.
    // For Sydney (-33) to Santiago (-33), a FE straight line would essentially preserve latitude (Go East).
    // A Great Circle goes South (towards Antarctica) then back North.

    const flatPoints = useMemo(() => {
        const pts = []
        const startLat = from[0]
        const endLat = to[0]
        const startLon = from[1]
        const endLon = to[1]

        // Interpolate Lats and Lons linearly (Mercator straight line logic)
        for (let i = 0; i <= 40; i++) {
            const t = i / 40
            const lat = startLat + (endLat - startLat) * t
            const lon = startLon + (endLon - startLon) * t
            pts.push(latLonToVector3(lat, lon, radius))
        }
        return pts
    }, [from, to])

    return (
        <group>
            {/* Cities */}
            <mesh position={startPos}>
                <sphereGeometry args={[0.015, 16, 16]} />
                <meshBasicMaterial color="#ff0044" />
            </mesh>
            <mesh position={endPos}>
                <sphereGeometry args={[0.015, 16, 16]} />
                <meshBasicMaterial color="#ff0044" />
            </mesh>

            {/* Paths */}
            <Line points={linePoints} color="orange" lineWidth={3} />
            {showFlatPath && <Line points={flatPoints} color="#555" lineWidth={1} dashed dashSize={0.05} gapSize={0.05} />}

            {/* Plane Model */}
            <group ref={planeRef}>
                {/* Fuselage */}
                <mesh rotation={[0, -Math.PI / 2, 0]}>
                    <cylinderGeometry args={[0.005, 0.005, 0.06]} />
                    <meshStandardMaterial color="white" />
                </mesh>
                {/* Wings */}
                <mesh position={[0, 0, 0]} >
                    <boxGeometry args={[0.08, 0.002, 0.015]} />
                    <meshStandardMaterial color="white" />
                </mesh>
                {/* Tail */}
                <mesh position={[0, 0.005, -0.025]}>
                    <boxGeometry args={[0.03, 0.01, 0.005]} />
                    <meshStandardMaterial color="red" />
                </mesh>
            </group>

            {/* Info Label */}
            <Html position={curve.getPoint(0.5)} distanceFactor={3.6} zIndexRange={[100, 0]}>
                <div style={{ background: 'rgba(0,0,0,0.85)', padding: '15px', borderRadius: '12px', border: '1px solid orange', width: '220px', fontFamily: 'monospace' }}>
                    <h3 style={{ margin: '0 0 10px', color: 'orange', fontSize: '14px' }}>QANTAS QF27</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px', fontSize: '11px', color: '#eee' }}>
                        <span>Route:</span> <span>SYD → SCL</span>
                        <span>Distance:</span> <span>11,350 km</span>
                        <span>Duration:</span> <span>12h 25m</span>
                        <span>Path:</span> <span>Geodesic (Great Circle)</span>
                    </div>
                    <div style={{ marginTop: '10px', fontSize: '10px', color: '#aaa', borderTop: '1px solid #444', paddingTop: '5px' }}>
                        Note how the path dips South towards Antarctica. On a "Flat Earth" map, this would be a massive unnecessary detour.
                    </div>
                </div>
            </Html>
        </group>
    )
}

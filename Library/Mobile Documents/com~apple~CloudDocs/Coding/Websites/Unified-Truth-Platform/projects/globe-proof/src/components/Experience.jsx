import { useRef, useEffect } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import { PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'
import { easing } from 'maath'
import Globe from './Globe'
import { proofs } from '../data/proofs'

// Scenes
import FlightPath from '../scenes/FlightPath'
import Satellites from '../scenes/Satellites'
import Ships from '../scenes/Ships'
import Institutions from '../scenes/Institutions'
import Antarctica from '../scenes/Antarctica'
import LaserExperiment from '../scenes/LaserExperiment'
import SpaceImages from '../scenes/SpaceImages'

import Eclipse from '../scenes/Eclipse'
import Gravity from '../scenes/Gravity'
import SolarSystem from './SolarSystem'
import Moon from './Moon'

export default function Experience({ currentStep, controlsRef }) {
    const currentProof = proofs[currentStep] || proofs[0]

    useFrame((state, delta) => {
        // Only animate if user is NOT interacting
        if (controlsRef && controlsRef.current && !controlsRef.current.userInteracting) {
            // Animate Camera Position
            easing.damp3(state.camera.position, currentProof.cameraPos, 0.5, delta)

            // Animate OrbitControls Target
            const target = new THREE.Vector3(...currentProof.target)
            easing.damp3(controlsRef.current.target, target, 0.5, delta)
            controlsRef.current.update()
        }
    })

    return (
        <>
            {/* Solar System (Sun, Lights) - Always Visible */}
            <SolarSystem />

            {/* Moon - Visible everywhere EXCEPT during Eclipse proof */}
            {currentProof.type !== 'eclipse' && <Moon />}

            {/* Main Globe */}
            <Globe />



            {/* Conditional Scenes - Using conditional rendering to ensure unmount */}

            {currentProof.type === 'satellites' && (
                <Satellites />
            )}

            {currentProof.type === 'flight' && (
                <FlightPath from={currentProof.from} to={currentProof.to} />
            )}

            {currentProof.type === 'ships' && (
                <Ships />
            )}

            {currentProof.type === 'institutions' && (
                <Institutions />
            )}

            {currentProof.type === 'antarctica' && (
                <Antarctica />
            )}

            {currentProof.type === 'laser' && (
                <LaserExperiment />
            )}

            {currentProof.type === 'space-images' && (
                <SpaceImages />
            )}

            {currentProof.type === 'eclipse' && (
                <Eclipse />
            )}

            {currentProof.type === 'gravity' && (
                <Gravity />
            )}
        </>
    )
}

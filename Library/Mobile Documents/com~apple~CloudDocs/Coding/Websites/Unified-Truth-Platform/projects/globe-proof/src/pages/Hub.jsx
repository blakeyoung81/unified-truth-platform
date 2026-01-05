import React, { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { Stars, Float, Text3D, Center } from '@react-three/drei'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

const ConspiracyItem = ({ number, title, path, delay }) => {
    const isExternal = path.startsWith('http') || path.endsWith('.html') || path.startsWith('/stylometric')
    const Component = isExternal ? 'a' : Link
    const props = isExternal ? { href: path, target: '_blank', rel: 'noopener noreferrer' } : { to: path }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.5 }}
            style={{ marginBottom: '15px' }}
        >
            <Component
                {...props}
                style={{
                    display: 'block',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    padding: '20px',
                    borderRadius: '8px',
                    color: 'white',
                    textDecoration: 'none',
                    backdropFilter: 'blur(5px)',
                    transition: 'all 0.3s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '15px',
                    cursor: 'pointer'
                }}
                onMouseOver={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.1)'
                    e.currentTarget.style.transform = 'translateY(-2px)'
                }}
                onMouseOut={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.05)'
                    e.currentTarget.style.transform = 'translateY(0)'
                }}
            >
                <span style={{
                    background: '#eb3b5a',
                    width: '30px',
                    height: '30px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                    flexShrink: 0
                }}>
                    {number}
                </span>
                <span style={{ fontSize: '1.2rem', fontWeight: 500 }}>{title}</span>
            </Component>
        </motion.div>
    )
}

export default function Hub() {
    return (
        <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
            {/* 3D Background */}
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0 }}>
                <Canvas>
                    <color attach="background" args={['#050505']} />
                    <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
                    <ambientLight intensity={0.5} />
                    <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
                        <mesh position={[2, 0, -5]} rotation={[0, 0, 0.5]}>
                            <dodecahedronGeometry args={[1, 0]} />
                            <meshStandardMaterial wireframe color="#333" />
                        </mesh>
                    </Float>
                    <Float speed={1.5} rotationIntensity={1} floatIntensity={0.5}>
                        <mesh position={[-3, 2, -6]} rotation={[0.5, 0.5, 0]}>
                            <icosahedronGeometry args={[1.5, 0]} />
                            <meshStandardMaterial wireframe color="#444" />
                        </mesh>
                    </Float>
                </Canvas>
            </div>

            {/* Content Content */}
            <div style={{
                position: 'relative',
                zIndex: 1,
                maxWidth: '600px',
                margin: '0 auto',
                padding: '40px 20px',
                height: '100%',
                overflowY: 'auto'
            }}>
                <motion.h1
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                        color: 'white',
                        fontSize: '3rem',
                        textAlign: 'center',
                        marginBottom: '40px',
                        fontFamily: 'Inter, sans-serif'
                    }}
                >
                    Truth <span style={{ color: '#eb3b5a' }}>Seeking</span>
                </motion.h1>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <ConspiracyItem number="1" title="Is the Earth Flat?" path="/earth" delay={0.1} />
                    <ConspiracyItem number="2" title="Origin of the Book of Mormon" path="/stylometric/index.html" delay={0.2} />
                    <ConspiracyItem number="3" title="Is Santa Real? (Coming Soon)" path="#" delay={0.3} />
                    <ConspiracyItem number="4" title="Area 51 Secrets (Coming Soon)" path="#" delay={0.4} />
                    <ConspiracyItem number="5" title="Moon Landing Fake? (Coming Soon)" path="#" delay={0.5} />
                    <ConspiracyItem number="6" title="Bigfoot Evidence (Coming Soon)" path="#" delay={0.6} />
                    <ConspiracyItem number="7" title="Loch Ness Monster (Coming Soon)" path="#" delay={0.7} />
                    <ConspiracyItem number="8" title="Hollow Earth Theory (Coming Soon)" path="#" delay={0.8} />
                    <ConspiracyItem number="9" title="Simulation Theory (Coming Soon)" path="#" delay={0.9} />
                    <ConspiracyItem number="10" title="Ancient Aliens (Coming Soon)" path="#" delay={1.0} />
                    <ConspiracyItem number="11" title="Bermuda Triangle (Coming Soon)" path="#" delay={1.1} />
                </div>
            </div>
        </div>
    )
}

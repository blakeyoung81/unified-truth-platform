import React, { Suspense } from 'react'
import { Image, Text } from '@react-three/drei'

// Pre-rendered Wikimedia thumbnails (CORS: *). All three are NASA public-domain photographs.
const PHOTOS = [
  { url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/97/The_Earth_seen_from_Apollo_17.jpg/960px-The_Earth_seen_from_Apollo_17.jpg', position: [2.2, 0.2, 1], label: 'Apollo 17 “Blue Marble” · 1972', scale: [1.5, 1.5, 1] },
  { url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/International_Space_Station_after_undocking_of_STS-132.jpg/960px-International_Space_Station_after_undocking_of_STS-132.jpg', position: [-2.2, 1.1, 0], label: 'ISS over the curve · STS-132, 2010', scale: [1.6, 1.05, 1] },
  { url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/NASA-Apollo8-Dec24-Earthrise.jpg/960px-NASA-Apollo8-Dec24-Earthrise.jpg', position: [0, -1.7, 2], label: 'Earthrise · Apollo 8, 1968', scale: [1.5, 1.5, 1] },
]

// A failed texture must never take the whole Canvas down — swap in a placeholder card instead.
class ImageBoundary extends React.Component {
  constructor(p) { super(p); this.state = { failed: false } }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() {}
  render() {
    if (this.state.failed) {
      return (
        <mesh>
          <planeGeometry args={this.props.scale.slice(0, 2)} />
          <meshBasicMaterial color="#1b2437" />
        </mesh>
      )
    }
    return this.props.children
  }
}

function GalleryItem({ url, position, label, scale }) {
  return (
    <group position={position}>
      <ImageBoundary scale={scale}>
        <Suspense fallback={<mesh><planeGeometry args={scale.slice(0, 2)} /><meshBasicMaterial color="#111827" /></mesh>}>
          <Image url={url} scale={scale} toneMapped={false} />
        </Suspense>
      </ImageBoundary>
      <Text position={[0, -scale[1] / 2 - 0.12, 0]} fontSize={0.1} color="white" anchorX="center" anchorY="top">
        {label}
      </Text>
    </group>
  )
}

export default function SpaceImages() {
  return (
    <group>
      {PHOTOS.map((p) => <GalleryItem key={p.url} {...p} />)}
    </group>
  )
}

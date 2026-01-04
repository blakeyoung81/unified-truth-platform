import { Image, Text } from '@react-three/drei'

export default function SpaceImages() {
    return (
        <group>
            <GalleryItem
                url="https://upload.wikimedia.org/wikipedia/commons/9/97/The_Earth_seen_from_Apollo_17.jpg"
                position={[2, 0, 1]}
                label="Apollo 17 (1972)"
            />
            <GalleryItem
                url="https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/International_Space_Station_after_undocking_of_STS-132.jpg/600px-International_Space_Station_after_undocking_of_STS-132.jpg"
                position={[-2, 1, 0]}
                label="ISS View"
            />
            <GalleryItem
                url="https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Earth_Western_Hemisphere_transparent_background.png/600px-Earth_Western_Hemisphere_transparent_background.png"
                position={[0, -1.5, 2]}
                label="Satellite Composites"
            />
        </group>
    )
}

function GalleryItem({ url, position, label }) {
    return (
        <group position={position} lookAt={[0, 0, 0]}>
            <Image url={url} scale={[1.5, 1, 1]} />
            <Text position={[0, -0.6, 0]} fontSize={0.1} color="white" anchorX="center" anchorY="top">
                {label}
            </Text>
        </group>
    )
}

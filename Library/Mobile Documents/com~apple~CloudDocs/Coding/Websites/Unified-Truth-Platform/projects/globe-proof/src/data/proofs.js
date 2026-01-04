export const proofs = [
    {
        id: 1,
        title: "1. The Sphere Itself",
        description: "Our planet is an oblate spheroid. We have known this for thousands of years, confirmed by countless observations, satellite imagery, and physics.",
        cameraPos: [0, 0, 4.5],
        target: [0, 0, 0],
        type: "overview"
    },
    {
        id: 2,
        title: "2. Satellite Triangulation",
        description: "GPS relies on satellites orbiting a round Earth. Triangulation only works because the satellites are orbiting a 3D sphere, not a flat plane.",
        cameraPos: [2, 2, 2],
        target: [0, 0, 0],
        type: "satellites"
    },
    {
        id: 3,
        title: "3. Flight Paths",
        description: "Planes take 'Great Circle' routes because they are the shortest distance on a sphere. A flight from Sydney to Santiago curves south, which is impossible on a flat earth map.",
        cameraPos: [0, -2, 3],
        target: [0, -1, 0], // Looking at southern hemisphere
        type: "flight",
        from: [-33.8688, 151.2093], // Sydney
        to: [-33.4489, -70.6693] // Santiago
    },
    {
        id: 4,
        title: "4. Ships & The Horizon",
        description: "When ships sail away, they disappear hull-first. This is strictly due to the earth's curvature occluding the bottom of the vessel.",
        cameraPos: [1.5, 0.5, 3],
        target: [0.8, 0.2, 0.8], // Random ocean spot
        type: "ships"
    },
    {
        id: 5,
        title: "5. Global Institutions",
        description: "Universities in Boston, London, Tokyo, and worldwide all rely on the globe model for navigation, geology, and astronomy. A conspiracy would require millions of people to be lying.",
        cameraPos: [1, 2, 2],
        target: [0.5, 1, 0], // Focusing on North America/Europe
        type: "institutions"
    },
    {
        id: 6,
        title: "6. Antarctic Days",
        description: "In December, Antarctica experiences 24-hour sunlight. This is only possible if the South Pole is tilted towards the sun, refuting the 'ice wall' theory.",
        cameraPos: [0, -3.5, 0.5],
        target: [0, -1, 0], // Bottom of earth
        type: "antarctica"
    },
    {
        id: 7,
        title: "7. The Laser Experiment",
        description: "Experiments at Victoria Canal and Lake Pontchartrain show that light is blocked by the water's curve over long distances, requiring the source to be raised to be seen.",
        cameraPos: [-2, 1, 2],
        target: [-1, 0.5, 0], // US West Coast ish
        type: "laser"
    },
    {
        id: 8,
        title: "8. Images from Space",
        description: "We have photos of Earth from the Moon, from the ISS, and from deep space probes. Detailed, real-time weather imagery matches what we see on the ground.",
        cameraPos: [0, 0, 6],
        target: [0, 0, 0],
        type: "space-images"
    },
    {
        id: 9,
        title: "9. Lunar Eclipses",
        description: "During a lunar eclipse, the Earth casts a round shadow on the Moon. Only a sphere casts a round shadow from every angle.",
        cameraPos: [3, 0, 3],
        target: [0, 0, 0],
        type: "eclipse"
    },
    {
        id: 10,
        title: "10. Gravity & Physics",
        description: "Mass attracts mass. Large celestial bodies naturally form spheres due to gravity pulling everything toward the center. Earth is no exception.",
        cameraPos: [0, 3, 3],
        target: [0, 0, 0],
        type: "gravity"
    }
]

import { Canvas, useFrame } from '@react-three/fiber'
import { Float, OrbitControls, Sphere, Sparkles } from '@react-three/drei'
import { useRef } from 'react'

function Core() {
  const ref = useRef(null)
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.22
  })
  return <group ref={ref}>
    <Sphere args={[1.05, 32, 32]}>
      <meshStandardMaterial color="#2f8cff" emissive="#123f86" emissiveIntensity={1.1} roughness={0.25} metalness={0.65} wireframe />
    </Sphere>
    <Sphere args={[0.62, 24, 24]}>
      <meshStandardMaterial color="#55d6d0" emissive="#176d77" emissiveIntensity={1.6} roughness={0.2} metalness={0.4} />
    </Sphere>
  </group>
}

export default function HealthOrb() {
  return <div className="health-orb" aria-label="Interactive 3D health visualization">
    <Canvas camera={{ position: [0, 0, 3.6], fov: 42 }} dpr={[1, 1.5]}>
      <ambientLight intensity={0.45} />
      <pointLight position={[2, 2, 3]} color="#55d6d0" intensity={18} distance={7} />
      <pointLight position={[-2, -1, 2]} color="#2f8cff" intensity={12} distance={6} />
      <Float speed={1.3} rotationIntensity={0.35} floatIntensity={0.35}><Core /></Float>
      <Sparkles count={34} scale={3.5} size={1.4} speed={0.35} color="#55d6d0" />
      <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.45} />
    </Canvas>
    <div className="orb-caption"><span className="live-dot" />Live health signal</div>
  </div>
}

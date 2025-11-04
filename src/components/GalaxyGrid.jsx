import React, { useRef, useMemo, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import styles from '../styles/GalaxyGrid.module.css'

// Renders points distributed on a sphere (Fibonacci sphere) and rotates like a globe.
function SpherePoints({ mouseRef, color = '#66e0ff', count = 800, radius = 14, isDark = true }) {
  const group = useRef()

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    const golden = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2
      const r = Math.sqrt(Math.max(0, 1 - y * y))
      const theta = golden * i
      const x = Math.cos(theta) * r
      const z = Math.sin(theta) * r
      // jitter a tiny bit
      const jitter = (Math.random() - 0.5) * 0.12
      arr[i * 3 + 0] = (x * (radius + jitter))
      arr[i * 3 + 1] = (y * (radius + jitter))
      arr[i * 3 + 2] = (z * (radius + jitter))
    }
    return arr
  }, [count, radius])

  useFrame((state) => {
    if (!group.current) return
    const t = state.clock.getElapsedTime()
    // slow world rotation around Y axis (like Earth's rotation)
    group.current.rotation.y = t * 0.08

    // subtle tilt toward mouse position
    const mx = (mouseRef.current.x - 0.5) * 2
    const my = (mouseRef.current.y - 0.5) * 2
    // ease into cursor tilt
    group.current.rotation.x += (my * 0.35 - group.current.rotation.x) * 0.06
    group.current.rotation.z += (mx * 0.18 - group.current.rotation.z) * 0.06
  })

  return (
    <group ref={group}>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" array={positions} count={positions.length / 3} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial
          size={isDark ? 0.06 : 0.11}
          sizeAttenuation={true}
          color={color}
          depthWrite={false}
          transparent={true}
          opacity={isDark ? 0.95 : 0.85}
          blending={isDark ? THREE.AdditiveBlending : THREE.MultiplyBlending}
        />
      </points>
    </group>
  )
}

export default function GalaxyGrid({ neon = '#66e0ff', count = 800, isDark = true }) {
  const mouseRef = useRef({ x: 0.5, y: 0.5 })

  useEffect(() => {
    const handleMove = (e) => {
      mouseRef.current.x = e.clientX / window.innerWidth
      mouseRef.current.y = e.clientY / window.innerHeight
    }
    window.addEventListener('pointermove', handleMove)
    return () => window.removeEventListener('pointermove', handleMove)
  }, [])

  return (
    <div className={`${styles.wrapper} ${isDark ? '' : styles.light}`} aria-hidden>
      <Canvas className={styles.canvas} camera={{ position: [0, 0, 30], fov: 50 }}>
        <ambientLight intensity={0.8} />
        <directionalLight position={[10, 10, 5]} intensity={0.3} />
        <SpherePoints mouseRef={mouseRef} color={isDark ? neon : '#1e88e5'} count={count} radius={14} isDark={isDark} />
      </Canvas>
    </div>
  )
}

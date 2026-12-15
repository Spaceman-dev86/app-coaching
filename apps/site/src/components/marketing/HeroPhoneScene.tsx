'use client'

import { ContactShadows, Environment, useGLTF } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { Suspense, useEffect, useMemo, useRef, type RefObject } from 'react'
import { PerspectiveCamera, type Group } from 'three'

function epsilon(value: number) {
  return Math.abs(value) < 1e-10 ? 0 : value
}

function cssMatrix(elements: number[], multipliers: number[], prepend = '') {
  let css = prepend + 'matrix3d('
  for (let i = 0; i < 16; i++) {
    css += epsilon(multipliers[i] * elements[i]) + (i !== 15 ? ',' : ')')
  }
  return css
}

const CAMERA_MULTIPLIERS = [1, -1, 1, 1, 1, -1, 1, 1, 1, -1, 1, 1, 1, -1, 1, 1]

function objectMultipliers() {
  return [1, 1, 1, 1, -1, -1, -1, -1, 1, 1, 1, 1, 1, 1, 1, 1]
}

/** Le GLB est à l’échelle 0,01. Hauteur utile ≈ 14,7 × 0,01, ramenée à 523 px. */
const PHONE_SCALE = 523 / (14.7 * 0.01)

/** Trou de l’écran (mesh Emission), en pixels de la scène. z = face du verre. */
export const HERO_PHONE_SCREEN = { width: 248.96, height: 515.79, z: 13.05 }

function IPhoneModel({ chassisRef }: { chassisRef: RefObject<Group | null> }) {
  const { scene } = useGLTF('/models/apple_iphone_based_mobile_phone.glb')
  const model = useMemo(() => {
    const clone = scene.clone(true)
    clone.visible = false
    clone.traverse((child) => {
      const mesh = child as { isMesh?: boolean; name: string; visible: boolean }
      if (mesh.isMesh && mesh.name.includes('Emission')) mesh.visible = false
    })
    return clone
  }, [scene])

  useEffect(() => {
    chassisRef.current = model
    return () => {
      chassisRef.current = null
    }
  }, [chassisRef, model])

  return <primitive object={model} scale={PHONE_SCALE} />
}

type RigProps = {
  outerRef: RefObject<HTMLDivElement | null>
  screenRef: RefObject<HTMLDivElement | null>
  shownRef: RefObject<boolean>
  faceOn: boolean
}

function PhoneRig({ outerRef, screenRef, shownRef, faceOn }: RigProps) {
  const group = useRef<Group>(null)
  const anchor = useRef<Group>(null)
  const chassisRef = useRef<Group | null>(null)
  const faceOnRef = useRef(faceOn)
  const pointerRef = useRef({ x: 0, y: 0, seen: false })
  const pivotRef = useRef({ x: 0, y: 0, ready: false })
  const { camera, size } = useThree()
  faceOnRef.current = faceOn

  useEffect(() => {
    const phone = group.current
    if (!phone) return

    phone.rotation.x = 0
    phone.rotation.y = 0

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const tiltTo = (x: number, y: number) => {
      const phoneEl = screenRef.current
      if (!phoneEl) return
      const box = phoneEl.getBoundingClientRect()
      if (!pivotRef.current.ready || (Math.abs(phone.rotation.x) < 0.05 && Math.abs(phone.rotation.y) < 0.05)) {
        pivotRef.current = { x: box.left + box.width / 2, y: box.top + box.height / 2, ready: true }
      }
      const nx = Math.max(-1, Math.min(1, (x - pivotRef.current.x) / (window.innerWidth * 0.45)))
      const ny = Math.max(-1, Math.min(1, (y - pivotRef.current.y) / (window.innerHeight * 0.45)))
      gsap.to(phone.rotation, {
        x: ny * 0.34,
        y: nx * 0.4,
        duration: 0.7,
        ease: 'power3.out',
        overwrite: 'auto',
      })
    }

    const onMove = (event: PointerEvent) => {
      pointerRef.current = { x: event.clientX, y: event.clientY, seen: true }
      if (faceOnRef.current) {
        gsap.killTweensOf(phone.rotation)
        phone.rotation.x = 0
        phone.rotation.y = 0
        return
      }
      tiltTo(event.clientX, event.clientY)
    }

    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [screenRef])

  useEffect(() => {
    const phone = group.current
    if (!phone) return
    if (faceOn) {
      gsap.killTweensOf(phone.rotation)
      phone.rotation.x = 0
      phone.rotation.y = 0
      return
    }
    if (!pointerRef.current.seen) return
    const phoneEl = screenRef.current
    if (!phoneEl) return
    const box = phoneEl.getBoundingClientRect()
    pivotRef.current = { x: box.left + box.width / 2, y: box.top + box.height / 2, ready: true }
    const nx = Math.max(-1, Math.min(1, (pointerRef.current.x - pivotRef.current.x) / (window.innerWidth * 0.45)))
    const ny = Math.max(-1, Math.min(1, (pointerRef.current.y - pivotRef.current.y) / (window.innerHeight * 0.45)))
    gsap.to(phone.rotation, {
      x: ny * 0.34,
      y: nx * 0.4,
      duration: 0.7,
      ease: 'power3.out',
      overwrite: 'auto',
    })
  }, [faceOn, screenRef])

  useFrame(() => {
    const phone = group.current
    if (phone && faceOnRef.current) {
      phone.rotation.x = 0
      phone.rotation.y = 0
    }
    const object = anchor.current
    const outer = outerRef.current
    const inner = screenRef.current
    if (!object || !outer || !inner) return

    const heightHalf = size.height / 2
    const fovDeg = camera instanceof PerspectiveCamera ? camera.fov : 30
    const distance = heightHalf / Math.tan(((fovDeg * Math.PI) / 180) / 2)
    camera.position.z = distance + HERO_PHONE_SCREEN.z
    camera.updateMatrixWorld()

    object.updateWorldMatrix(true, false)
    const widthHalf = size.width / 2
    const fov = camera.projectionMatrix.elements[5] * heightHalf
    const cameraMatrix = cssMatrix(camera.matrixWorldInverse.elements, CAMERA_MULTIPLIERS)
    outer.style.width = `${size.width}px`
    outer.style.height = `${size.height}px`
    outer.style.transform = `perspective(${fov}px) translateZ(${fov}px)${cameraMatrix}translate(${widthHalf}px,${heightHalf}px)`
    inner.style.transform = cssMatrix(object.matrixWorld.elements, objectMultipliers(), 'translate(-50%,-50%)')
    const chassis = chassisRef.current
    if (chassis && !shownRef.current) {
      shownRef.current = true
      chassis.visible = true
      inner.style.opacity = '1'
      inner.style.pointerEvents = 'auto'
    }
  })

  return (
    <group>
      <ContactShadows position={[12, -310, -8]} scale={560} opacity={0.32} blur={2.4} far={140} resolution={256} color="#241428" />
      <Suspense fallback={null}>
        <Environment preset="city" environmentIntensity={0.55} />
      </Suspense>
      <group ref={group}>
        <Suspense fallback={null}>
          <IPhoneModel chassisRef={chassisRef} />
        </Suspense>
        <group ref={anchor} position={[0, 0, HERO_PHONE_SCREEN.z]} />
      </group>
    </group>
  )
}

type Props = RigProps

/** Téléphone 3D. L’écran DOM est collé sur la face et suit la même rotation. */
export default function HeroPhoneScene({ outerRef, screenRef, shownRef, faceOn }: Props) {
  return (
    <Canvas
      camera={{ position: [0, 0, 1480], fov: 30, near: 1, far: 4000 }}
      dpr={[1, 1.6]}
      gl={{ alpha: true, antialias: true }}
      style={{ width: '100%', height: '100%', background: 'transparent' }}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[380, 520, 780]} intensity={2.1} />
      <directionalLight position={[-640, -180, 420]} intensity={0.7} />
      <PhoneRig outerRef={outerRef} screenRef={screenRef} shownRef={shownRef} faceOn={faceOn} />
    </Canvas>
  )
}

useGLTF.preload('/models/apple_iphone_based_mobile_phone.glb')

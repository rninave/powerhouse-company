'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useAnimation, type Variants } from 'framer-motion'

const images: string[] = Array.from(
  { length: 34 },
  (_, i) => `/powerhouse/powerhouse-${i + 1}.jpg`
)

interface GalleryImage {
  id: number
  src: string
  alt: string
  delay: number
  x: number
  y: number
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max)

const Hero: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  const [isLoaded, setIsLoaded] = useState(false)
  const [offsetX, setOffsetX] = useState(0)
  const [offsetY, setOffsetY] = useState(0)
  const [velocity, setVelocity] = useState({ x: 0, y: 0 })
  const controls = useAnimation()
  const dragStartRef = useRef<{ x: number; y: number; offsetX: number; offsetY: number } | null>(
    null
  )
  const lastMoveRef = useRef<{ time: number; x: number; y: number } | null>(null)

  // Randomized gallery data
  const GALLERY_IMAGES: GalleryImage[] = images.map((src, i) => ({
    id: i,
    src,
    alt: `Powerhouse Image ${i + 1}`,
    delay: 0.1 + Math.random() * 0.8,
    x: Math.random() * 400 - 10,
    y: Math.random() * 400 - 10,
  }))

  // Spread animation trigger
  useEffect(() => {
    setTimeout(() => {
      setIsLoaded(true)
      controls.start('spread')
    }, 300)
  }, [controls])

  // Wheel zoom
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault()
      const zoomSpeed = 0.02
      const direction = e.deltaY > 0 ? 1 : -1
      setScale((prev) => Math.min(2.5, Math.max(1, prev + direction * zoomSpeed)))
    }

    const container = containerRef.current
    if (container) {
      container.addEventListener('wheel', handleWheel, { passive: false })
      return () => container.removeEventListener('wheel', handleWheel)
    }
  }, [])

  // Mouse drag logic
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return
    e.preventDefault()
    dragStartRef.current = { x: e.clientX, y: e.clientY, offsetX, offsetY }
    lastMoveRef.current = { time: Date.now(), x: e.clientX, y: e.clientY }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragStartRef.current || !containerRef.current || !contentRef.current) return
    const d = dragStartRef.current
    const container = containerRef.current
    const content = contentRef.current

    const newX = d.offsetX + (e.clientX - d.x) / scale
    const newY = d.offsetY + (e.clientY - d.y) / scale

    const maxX = Math.max(0, (content.offsetWidth * scale - container.offsetWidth) / scale)
    const maxY = Math.max(0, (content.offsetHeight * scale - container.offsetHeight) / scale)

    setOffsetX(clamp(newX, -maxX, 0))
    setOffsetY(clamp(newY, -maxY, 0))

    // velocity tracking
    const now = Date.now()
    const last = lastMoveRef.current
    if (last) {
      const deltaT = now - last.time
      if (deltaT > 0) {
        setVelocity({
          x: (e.clientX - last.x) / deltaT,
          y: (e.clientY - last.y) / deltaT,
        })
      }
    }
    lastMoveRef.current = { time: now, x: e.clientX, y: e.clientY }
  }

  const handleMouseUp = () => {
    dragStartRef.current = null
    lastMoveRef.current = null
    applyInertia()
  }

  // Touch drag logic
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0]
    if (!touch) return
    dragStartRef.current = { x: touch.clientX, y: touch.clientY, offsetX, offsetY }
    lastMoveRef.current = { time: Date.now(), x: touch.clientX, y: touch.clientY }
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!dragStartRef.current || !containerRef.current || !contentRef.current) return
    const touch = e.touches[0]
    if (!touch) return

    const d = dragStartRef.current
    const container = containerRef.current
    const content = contentRef.current

    const newX = d.offsetX + (touch.clientX - d.x) / scale
    const newY = d.offsetY + (touch.clientY - d.y) / scale

    const maxX = Math.max(0, (content.offsetWidth * scale - container.offsetWidth) / scale)
    const maxY = Math.max(0, (content.offsetHeight * scale - container.offsetHeight) / scale)

    setOffsetX(clamp(newX, -maxX, 0))
    setOffsetY(clamp(newY, -maxY, 0))

    const now = Date.now()
    const last = lastMoveRef.current
    if (last) {
      const deltaT = now - last.time
      if (deltaT > 0) {
        setVelocity({
          x: (touch.clientX - last.x) / deltaT,
          y: (touch.clientY - last.y) / deltaT,
        })
      }
    }
    lastMoveRef.current = { time: now, x: touch.clientX, y: touch.clientY }
  }

  const handleTouchEnd = () => {
    dragStartRef.current = null
    lastMoveRef.current = null
    applyInertia()
  }

  // Inertia (momentum) animation
  const applyInertia = () => {
    let vx = velocity.x * 15
    let vy = velocity.y * 15
    const decay = 0.92 // friction factor

    const animate = () => {
      if (!containerRef.current || !contentRef.current) return
      const container = containerRef.current
      const content = contentRef.current

      const maxX = Math.max(0, (content.offsetWidth * scale - container.offsetWidth) / scale)
      const maxY = Math.max(0, (content.offsetHeight * scale - container.offsetHeight) / scale)

      const newX = clamp(offsetX + vx, -maxX, 0)
      const newY = clamp(offsetY + vy, -maxY, 0)

      setOffsetX(newX)
      setOffsetY(newY)

      vx *= decay
      vy *= decay

      if (Math.abs(vx) > 0.3 || Math.abs(vy) > 0.3) {
        requestAnimationFrame(animate)
      }
    }

    requestAnimationFrame(animate)
  }

  // Title animation
  const textVariants: Variants = {
    hidden: { opacity: 0, x: -80 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 1, ease: [0.25, 1, 0.5, 1] },
    },
  }

  // Image spread animation
  const spreadVariants: Variants = {
    hidden: { opacity: 0, scale: 0.9, x: 0, y: 0 },
    spread: (custom: { delay: number; x: number; y: number }) => ({
      opacity: 1,
      scale: 1,
      x: 0,
      y: 0,
      transition: {
        duration: 2.5,
        delay: custom.delay,
        ease: [0.25, 1, 0.5, 1],
      },
    }),
  }

  return (
    <div
      ref={containerRef}
      className="relative w-screen h-screen overflow-hidden bg-white"
      style={{ perspective: '1000px', cursor: dragStartRef.current ? 'grabbing' : 'grab' }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Title */}
      <motion.div
        variants={textVariants}
        initial="hidden"
        animate="visible"
        className="fixed inset-0 flex items-center justify-center z-1 pointer-events-none"
      >
        <h1
          className="text-[40px] md:text-[78px] font-semibold text-gray-900 tracking-[0.15em]"
          style={{
            clipPath: isLoaded ? 'inset(0 0 0 0)' : 'inset(0 100% 0 0)',
            transition: 'clip-path 1s ease-in-out',
          }}
        >
          WAREHOUSE
        </h1>
      </motion.div>

      {/* Image Grid */}
      <motion.div
        ref={contentRef}
        className="absolute w-[530%] h-[160%] md:w-full md:h-full z-10 transition-transform duration-300 ease-out origin-center"
        style={{
          transform: `translate(${offsetX}px, ${offsetY}px) scale(${scale})`,
          left: 0,
          top: 0,
        }}
      >
        <div className="columns-8 gap-10">
          {GALLERY_IMAGES.map((img) => (
            <motion.div
              key={img.id}
              custom={{ delay: img.delay, x: img.x, y: img.y }}
              variants={spreadVariants}
              initial={{
                opacity: 0,
                scale: 0.5,
                x: img.x,
                y: img.y,
              }}
              animate={controls}
              className="relative overflow-hidden mb-10"
            >
              <motion.img
                src={img.src}
                alt={img.alt}
                loading="eager"
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-105 select-none"
                draggable={false}
              />
              <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors duration-300" />
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

export default Hero

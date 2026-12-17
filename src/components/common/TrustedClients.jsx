import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { motion } from 'framer-motion'
import Container from '../ui/Container'
import SectionTitle from '../ui/SectionTitle'
import { usePublicClients } from '../../hooks/useCmsContent'
import { useCmsStore } from '../../store/cmsStore'
import { useTheme } from '../../context/ThemeContext'
import { fadeUp } from '../../animations/variants'
import { cn } from '../../utils'

const TARGET_LOGO_AREA = 8800
const MAX_LOGO_WIDTH = 200
const MAX_LOGO_HEIGHT = 86
const MAX_PROCESS_DIM = 480

const adaptedLogoCache = new Map()

function rgbToHsl(r, g, b) {
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0
  let s = 0
  const l = (max + min) / 2

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0)
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
    h /= 6
  }
  return [h, s, l]
}

function hslToRgb(h, s, l) {
  if (s === 0) {
    const v = Math.round(l * 255)
    return [v, v, v]
  }
  const hue2rgb = (p, q, t) => {
    let tt = t
    if (tt < 0) tt += 1
    if (tt > 1) tt -= 1
    if (tt < 1 / 6) return p + (q - p) * 6 * tt
    if (tt < 1 / 2) return q
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6
    return p
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  return [
    Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
    Math.round(hue2rgb(p, q, h) * 255),
    Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
  ]
}

/**
 * Flood-fills edge-connected near-white background pixels to transparent
 * so opaque white-box logos integrate cleanly onto dark navy cards.
 */
function stripEdgeWhiteBackground(data, width, height) {
  const isNearWhite = (idx) => {
    const a = data[idx + 3]
    if (a < 230) return false
    return data[idx] > 236 && data[idx + 1] > 236 && data[idx + 2] > 236
  }

  // Check if corners are near-white opaque pixels
  const corners = [
    0,
    (width - 1) * 4,
    (height - 1) * width * 4,
    ((height - 1) * width + (width - 1)) * 4,
  ]
  const whiteCorners = corners.filter(isNearWhite).length
  if (whiteCorners < 2) return false

  const visited = new Uint8Array(width * height)
  const queue = []

  const pushIfWhite = (x, y) => {
    const pos = y * width + x
    if (visited[pos]) return
    const idx = pos * 4
    if (isNearWhite(idx)) {
      visited[pos] = 1
      queue.push(pos)
    }
  }

  for (let x = 0; x < width; x++) {
    pushIfWhite(x, 0)
    pushIfWhite(x, height - 1)
  }
  for (let y = 0; y < height; y++) {
    pushIfWhite(0, y)
    pushIfWhite(width - 1, y)
  }

  let head = 0
  while (head < queue.length) {
    const pos = queue[head++]
    const idx = pos * 4
    data[idx + 3] = 0

    const x = pos % width
    const y = (pos - x) / width

    if (x > 0) pushIfWhite(x - 1, y)
    if (x < width - 1) pushIfWhite(x + 1, y)
    if (y > 0) pushIfWhite(x, y - 1)
    if (y < height - 1) pushIfWhite(x, y + 1)
  }

  return true
}

/**
 * Generates a cached, dark-theme-ready transparent PNG data URL:
 * - Strips opaque edge-connected white backgrounds
 * - Converts dark monochrome pixels to soft white (#F1F5F9)
 * - Preserves bright/gold/colored logos while gently lifting very dark brand hues in HSL
 */
function adaptLogoForDarkSurface(src, displayMode = 'auto') {
  if (!src || displayMode === 'original') {
    return Promise.resolve({ src, isAdapted: false })
  }

  const cacheKey = `${src}::${displayMode}`
  if (adaptedLogoCache.has(cacheKey)) {
    return Promise.resolve(adaptedLogoCache.get(cacheKey))
  }

  return new Promise((resolve) => {
    const probe = new Image()
    probe.crossOrigin = 'anonymous'

    probe.onload = () => {
      try {
        const natW = probe.naturalWidth || 240
        const natH = probe.naturalHeight || 120
        const scale = Math.min(1, MAX_PROCESS_DIM / Math.max(natW, natH))
        const w = Math.max(1, Math.round(natW * scale))
        const h = Math.max(1, Math.round(natH * scale))

        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d', { willReadFrequently: true })
        if (!ctx) {
          resolve({ src, isAdapted: false })
          return
        }

        ctx.drawImage(probe, 0, 0, w, h)
        const imageData = ctx.getImageData(0, 0, w, h)
        const { data } = imageData

        const strippedWhite = stripEdgeWhiteBackground(data, w, h)

        if (displayMode === 'light') {
          for (let i = 0; i < data.length; i += 4) {
            if (data[i + 3] < 12) continue
            data[i] = 241
            data[i + 1] = 245
            data[i + 2] = 249
          }
          ctx.putImageData(imageData, 0, 0)
          const result = { src: canvas.toDataURL('image/png'), isAdapted: true }
          adaptedLogoCache.set(cacheKey, result)
          resolve(result)
          return
        }

        // Analyze remaining visible pixels
        let visible = 0
        let darkNeutral = 0
        let darkColored = 0
        let lightPixels = 0

        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] < 25) continue
          visible++
          const r = data[i] / 255
          const g = data[i + 1] / 255
          const b = data[i + 2] / 255
          const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
          const chroma = Math.max(r, g, b) - Math.min(r, g, b)

          if (lum > 0.68) lightPixels++
          else if (lum < 0.42 && chroma < 0.16) darkNeutral++
          else if (lum < 0.42 && chroma >= 0.16) darkColored++
        }

        if (visible === 0) {
          const result = { src, isAdapted: false }
          adaptedLogoCache.set(cacheKey, result)
          resolve(result)
          return
        }

        const alreadyBright = lightPixels / visible > 0.62 && darkNeutral / visible < 0.15
        const needsPixelAdaptation =
          strippedWhite || (!alreadyBright && (darkNeutral + darkColored) / visible > 0.12)

        if (!needsPixelAdaptation) {
          const result = { src, isAdapted: false }
          adaptedLogoCache.set(cacheKey, result)
          resolve(result)
          return
        }

        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] < 12) continue
          const r = data[i] / 255
          const g = data[i + 1] / 255
          const b = data[i + 2] / 255
          const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
          const chroma = Math.max(r, g, b) - Math.min(r, g, b)

          if (chroma < 0.16 && lum < 0.45) {
            // Black / charcoal / dark-grey text -> soft crisp white
            data[i] = 241
            data[i + 1] = 245
            data[i + 2] = 249
          } else if (lum < 0.46) {
            // Dark brand color (e.g., dark navy blue in Capacite / Shapoorji) ->
            // preserve exact hue while lifting lightness so it stays readable on dark navy
            const [hue, sat] = rgbToHsl(r, g, b)
            const liftedL = Math.max(0.62, Math.min(0.76, 0.64 + (0.46 - lum) * 0.2))
            const [nr, ng, nb] = hslToRgb(hue, Math.min(1, sat * 0.95), liftedL)
            data[i] = nr
            data[i + 1] = ng
            data[i + 2] = nb
          }
        }

        ctx.putImageData(imageData, 0, 0)
        const result = { src: canvas.toDataURL('image/png'), isAdapted: true }
        adaptedLogoCache.set(cacheKey, result)
        resolve(result)
      } catch {
        const result = { src, isAdapted: false }
        adaptedLogoCache.set(cacheKey, result)
        resolve(result)
      }
    }

    probe.onerror = () => {
      const result = { src, isAdapted: false }
      adaptedLogoCache.set(cacheKey, result)
      resolve(result)
    }

    probe.src = src
  })
}

/**
 * Computes proportional width & height that target a consistent visual area
 * across wide, tall, square, small, and high-resolution logos without distortion.
 */
function computeOpticalBox(naturalWidth, naturalHeight) {
  if (!naturalWidth || !naturalHeight) return null

  const ratio = naturalWidth / naturalHeight
  let width = Math.sqrt(TARGET_LOGO_AREA * ratio)
  let height = width / ratio

  if (width > MAX_LOGO_WIDTH) {
    width = MAX_LOGO_WIDTH
    height = width / ratio
  }
  if (height > MAX_LOGO_HEIGHT) {
    height = MAX_LOGO_HEIGHT
    width = height * ratio
  }

  return {
    width: Math.round(width),
    height: Math.round(height),
  }
}

function AdaptiveLogo({ src, alt, displayMode = 'auto' }) {
  const { theme } = useTheme()
  const imgRef = useRef(null)
  const [box, setBox] = useState(null)
  const [resolvedSrc, setResolvedSrc] = useState(src)

  const syncDimensions = () => {
    const img = imgRef.current
    if (!img) return
    const next = computeOpticalBox(img.naturalWidth, img.naturalHeight)
    if (next) setBox(next)
  }

  useEffect(() => {
    setResolvedSrc(src)
    if (theme === 'light') return undefined
    let active = true
    adaptLogoForDarkSurface(src, displayMode).then((res) => {
      if (active && res?.src) {
        setResolvedSrc(res.src)
      }
    })
    return () => {
      active = false
    }
  }, [src, displayMode, theme])

  useEffect(() => {
    if (imgRef.current?.complete) {
      syncDimensions()
    }
  }, [resolvedSrc])

  return (
    <div className="flex h-full w-full items-center justify-center">
      <img
        ref={imgRef}
        src={resolvedSrc}
        alt={alt}
        loading="lazy"
        onLoad={syncDimensions}
        style={
          box
            ? {
                width: `${box.width}px`,
                height: `${box.height}px`,
                maxWidth: '100%',
                maxHeight: '100%',
              }
            : undefined
        }
        className={cn(
          'object-contain opacity-90 transition-all duration-300 group-hover:scale-105 group-hover:opacity-100',
          !box && 'max-h-full max-w-full w-auto h-auto'
        )}
      />
    </div>
  )
}

export default function TrustedClients({
  eyebrow = 'Trusted By',
  title = 'Our Esteemed Clients.',
  description = 'Developers, institutions, and infrastructure leaders who trust MaxBuild to deliver enduring landmarks.',
  className,
}) {
  const clients = usePublicClients()
  const hydrated = useCmsStore((s) => s.hydrated)

  if (hydrated && !clients.length) return null

  const desktopCols =
    clients.length === 3 || clients.length === 6 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'

  return (
    <section
      aria-label="Trusted By — Our Esteemed Clients"
      className={cn(
        'section-pad relative overflow-hidden border-y border-white/8 bg-surface/45 [.light_&]:border-slate-200 [.light_&]:bg-slate-50/80',
        className
      )}
    >
      <div className="pointer-events-none absolute inset-0 blueprint-grid opacity-20" aria-hidden="true" />

      <Container className="relative">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
        >
          <SectionTitle
            eyebrow={eyebrow}
            title={title}
            description={description}
            className="mb-0 max-w-2xl"
          />
          {hydrated && clients.length > 0 && (
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent [.light_&]:text-accent-deep">
              {clients.length}+ Partner Organizations
            </p>
          )}
        </motion.div>

        {!hydrated ? (
          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 sm:gap-5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="skeleton h-28 rounded-sm" />
            ))}
          </div>
        ) : (
          <div className={cn('mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5', desktopCols)}>
            {clients.map((client, i) => {
              const cardInner = (
                <motion.div
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ delay: Math.min(i, 7) * 0.05 }}
                  className={cn(
                    'group relative flex h-24 w-full items-center justify-center rounded-sm border border-white/8 bg-navy-light/45 px-5 py-3.5 backdrop-blur-sm',
                    'transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/40 hover:bg-navy-light/70 hover:shadow-premium',
                    '[.light_&]:border-slate-200 [.light_&]:bg-white [.light_&]:shadow-sm [.light_&]:hover:border-accent-deep/50 [.light_&]:hover:bg-white',
                    'sm:h-28 sm:px-6 sm:py-4 md:h-32'
                  )}
                >
                  {client.logoUrl ? (
                    <AdaptiveLogo
                      src={client.logoUrl}
                      alt={client.name}
                      displayMode={client.displayMode || 'auto'}
                    />
                  ) : (
                    <span className="text-center font-display text-xs font-semibold uppercase tracking-[0.2em] text-slate-200 transition-colors duration-300 group-hover:text-accent sm:text-sm [.light_&]:text-slate-800 [.light_&]:group-hover:text-accent-deep">
                      {client.name}
                    </span>
                  )}

                  {client.websiteUrl && (
                    <ArrowUpRight
                      size={13}
                      className="absolute top-2.5 right-2.5 text-slate-400 opacity-0 transition-all duration-300 group-hover:text-accent group-hover:opacity-100 [.light_&]:group-hover:text-accent-deep"
                      aria-hidden="true"
                    />
                  )}

                  <span
                    className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-accent to-primary-light transition-transform duration-300 group-hover:scale-x-100"
                    aria-hidden="true"
                  />
                </motion.div>
              )

              if (client.websiteUrl) {
                return (
                  <a
                    key={client.id}
                    href={client.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit ${client.name}`}
                    className="block focus-visible:outline-accent"
                  >
                    {cardInner}
                  </a>
                )
              }

              return <div key={client.id}>{cardInner}</div>
            })}
          </div>
        )}
      </Container>
    </section>
  )
}

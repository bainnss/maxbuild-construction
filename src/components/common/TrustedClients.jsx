import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { motion } from 'framer-motion'
import Container from '../ui/Container'
import SectionTitle from '../ui/SectionTitle'
import { usePublicClients } from '../../hooks/useCmsContent'
import { useCmsStore } from '../../store/cmsStore'
import { fadeUp } from '../../animations/variants'
import { cn } from '../../utils'

const TARGET_LOGO_AREA = 8800
const MAX_LOGO_WIDTH = 200
const MAX_LOGO_HEIGHT = 86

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

function AdaptiveLogo({ src, alt }) {
  const imgRef = useRef(null)
  const [box, setBox] = useState(null)

  const syncDimensions = () => {
    const img = imgRef.current
    if (!img) return
    const next = computeOpticalBox(img.naturalWidth, img.naturalHeight)
    if (next) setBox(next)
  }

  useEffect(() => {
    if (imgRef.current?.complete) {
      syncDimensions()
    }
  }, [src])

  return (
    <div className="flex h-full w-full items-center justify-center">
      <img
        ref={imgRef}
        src={src}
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
          'rounded-sm object-contain opacity-90 drop-shadow-[0_0_12px_rgba(225,229,242,0.24)] transition-all duration-300 group-hover:scale-105 group-hover:opacity-100',
          '[.light_&]:drop-shadow-none',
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
                    <AdaptiveLogo src={client.logoUrl} alt={client.name} />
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

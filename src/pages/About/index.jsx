import SEO from '../../components/common/SEO'
import PageHero from '../../components/layout/PageHero'
import Container from '../../components/ui/Container'
import SectionTitle from '../../components/ui/SectionTitle'
import Timeline from '../../components/ui/Timeline'
import Counter from '../../components/ui/Counter'
import TeamCard from '../../components/team/TeamCard'
import TrustedClients from '../../components/common/TrustedClients'
import { ImageWithSkeleton } from '../../components/ui/Skeleton'
import { IMAGES } from '../../constants/images'
import { companyTimeline, statistics, values } from '../../data/content'
import { useFeaturedTeam } from '../../hooks/useCmsContent'
import { motion } from 'framer-motion'
import { fadeUp } from '../../animations/variants'

export default function About() {
  const featuredTeam = useFeaturedTeam()

  return (
    <>
      <SEO
        title="About Us — Leading Construction Company Since 1998"
        description="Learn about MaxBuild Infrastructure Pvt Ltd — Mumbai's trusted construction company since 1998. Our mission, values, leadership team, and 50+ landmark projects across Bhayander, Mira Road, Thane & Mumbai."
        path="/about"
        image={IMAGES.about}
        keywords={[
          'about MaxBuild Infrastructure',
          'construction company history Mumbai',
          'trusted builders Bhayander',
          'experienced contractors Thane',
        ]}
      />
      <PageHero
        eyebrow="About Us"
        title="Building with purpose since 1998."
        description="A construction company forged by craftsmanship, elevated by engineering, and defined by the landmarks we leave behind across Mumbai, Bhayander, Mira Road & Thane."
        image={IMAGES.architecture}
      />

      <section className="section-pad">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <SectionTitle
                eyebrow="Our Story"
                title="From a Bhayander workshop to a trusted Mumbai construction leader."
                description="What began as a precision-focused general contractor has grown into a multi-disciplinary firm delivering residential, commercial, industrial, and infrastructure projects across Mumbai Metropolitan Region."
              />
              <p className="text-slate-400 leading-relaxed">
                Today, MaxBuild combines design intelligence, field excellence, and modern project controls to deliver outcomes that developers, institutions, and communities across Mumbai, Thane, and Maharashtra trust for decades.
              </p>
            </div>
            <div className="img-zoom relative aspect-[4/3] overflow-hidden rounded-sm">
              <ImageWithSkeleton src={IMAGES.office} alt="MaxBuild headquarters" className="h-full w-full" />
            </div>
          </div>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mt-14 rounded-sm border border-white/12 border-l-4 border-l-accent bg-navy-light/55 p-8 md:p-10 shadow-premium [.light_&]:border-slate-200 [.light_&]:border-l-accent-deep [.light_&]:bg-white"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-accent [.light_&]:text-accent-deep">
              Our Foundation · Strategic Merger
            </p>
            <h3 className="mt-3 font-display text-2xl font-semibold text-white md:text-3xl [.light_&]:text-slate-900">
              United Strength of{' '}
              <span className="text-accent [.light_&]:text-accent-deep">S. Enterprises</span> &amp;{' '}
              <span className="text-accent [.light_&]:text-accent-deep">Momin Enterprises</span>
            </h3>
            <p className="mt-4 max-w-4xl text-base leading-relaxed text-slate-200 md:text-lg [.light_&]:text-slate-700">
              MaxBuild Infrastructure was established through the merger of two companies,{' '}
              <strong className="font-semibold text-white [.light_&]:text-slate-900">S. Enterprises</strong> and{' '}
              <strong className="font-semibold text-white [.light_&]:text-slate-900">Momin Enterprises</strong>, bringing together their collective expertise, experience, and strengths. By combining their skills, resources, and strategic vision, MaxBuild Infrastructure is committed to delivering excellence, driving innovation, and moving forward with confidence towards sustainable growth and success.
            </p>
          </motion.div>
        </Container>
      </section>

      <section className="section-pad bg-surface/50">
        <Container>
          <div className="grid gap-8 md:grid-cols-3">
            {[
              { title: 'Mission', text: 'Deliver landmark construction across Mumbai, Bhayander, Mira Road & Thane with absolute integrity, technical excellence, and client partnership.' },
              { title: 'Vision', text: 'Set the standard for how ambitious buildings and infrastructure are conceived and built in Maharashtra.' },
              { title: 'Philosophy', text: 'Build once. Build right. Build for generations — with safety, craft, and accountability.' },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="rounded-sm border border-white/8 bg-navy-light/40 p-8"
              >
                <h3 className="font-display text-2xl font-semibold text-white">{item.title}</h3>
                <p className="mt-4 text-slate-400 leading-relaxed">{item.text}</p>
              </motion.div>
            ))}
          </div>
        </Container>
      </section>

      <section className="section-pad">
        <Container>
          <SectionTitle
            eyebrow="Values"
            title="Principles that guide every decision."
            align="center"
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v) => (
              <div key={v.title} className="border-t border-primary-light/40 pt-6">
                <h3 className="font-display text-xl font-semibold text-white">{v.title}</h3>
                <p className="mt-3 text-sm text-slate-400 leading-relaxed">{v.description}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="section-pad bg-surface/40">
        <Container>
          <SectionTitle
            eyebrow="Timeline"
            title="Milestones that shaped MaxBuild."
            align="center"
          />
          <Timeline items={companyTimeline} />
        </Container>
      </section>

      <section className="section-pad">
        <Container>
          <div className="grid grid-cols-2 gap-10 md:grid-cols-4">
            {statistics.map((stat) => (
              <Counter
                key={stat.id}
                value={stat.value}
                suffix={stat.suffix}
                prefix={stat.prefix}
                label={stat.label}
              />
            ))}
          </div>
        </Container>
      </section>

      <section className="section-pad bg-surface/40">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="img-zoom relative aspect-[16/11] overflow-hidden rounded-sm">
              <ImageWithSkeleton src={IMAGES.culture} alt="MaxBuild team culture" className="h-full w-full" />
            </div>
            <div>
              <SectionTitle
                eyebrow="Culture"
                title="A company of builders, thinkers, and partners."
                description="We invest in people who care deeply about craft — from apprentices on the deck to principals in the boardroom."
              />
              <ul className="space-y-3 text-slate-300">
                {['Safety-first field culture', 'Continuous technical education', 'Inclusive leadership pathways', 'Pride in civic contribution'].map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      <section className="section-pad">
        <Container>
          <SectionTitle eyebrow="Leadership" title="Meet the people leading MaxBuild." />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredTeam.map((member, i) => (
              <TeamCard key={member.id} member={member} index={i} />
            ))}
          </div>
        </Container>
      </section>

      <TrustedClients />
    </>
  )
}

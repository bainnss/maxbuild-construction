import SEO from '../../components/common/SEO'
import Hero from '../../components/home/Hero'
import AboutPreview from '../../components/home/AboutPreview'
import TrustedClients from '../../components/common/TrustedClients'
import ServicesPreview from '../../components/home/ServicesPreview'
import WhyChooseUs from '../../components/home/WhyChooseUs'
import FeaturedProjects from '../../components/home/FeaturedProjects'
import ProcessSection from '../../components/home/ProcessSection'
import Industries from '../../components/home/Industries'
import BeforeAfter from '../../components/home/BeforeAfter'
import Testimonials from '../../components/home/Testimonials'
import TeamPreview from '../../components/home/TeamPreview'
import NewsPreview from '../../components/home/NewsPreview'
import FAQPreview from '../../components/home/FAQPreview'
import ParallaxBanner from '../../components/home/ParallaxBanner'
import ContactBanner from '../../components/home/ContactBanner'

export default function Home() {
  return (
    <>
      <SEO
        title="Best Construction Company in Mumbai, Bhayander, Mira Road & Thane"
        description="MaxBuild Infrastructure Pvt Ltd — the best construction company in Mumbai, Bhayander, Mira Road & Thane. We deliver world-class residential, commercial, and industrial construction projects. 50+ projects delivered. Get a free consultation today!"
        path="/"
        keywords={[
          'best construction company Mumbai',
          'top builders Bhayander',
          'construction company Mira Road',
          'building contractors Thane',
          'residential construction Mumbai',
          'commercial construction Bhayander',
        ]}
      />
      <Hero />
      <AboutPreview />
      <TrustedClients />
      <ServicesPreview />
      <WhyChooseUs />
      <FeaturedProjects />
      <BeforeAfter />
      <ProcessSection />
      <Industries />
      <ParallaxBanner />
      <Testimonials />
      <TeamPreview />
      <NewsPreview />
      <FAQPreview />
      <ContactBanner />
    </>
  )
}

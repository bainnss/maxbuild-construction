import { Outlet, useLocation } from 'react-router-dom'
import { Suspense, useEffect } from 'react'
import Navbar from './Navbar'
import Footer from './Footer'
import ScrollProgress from '../common/ScrollProgress'
import ScrollToTop from '../common/ScrollToTop'
import CustomCursor from '../common/CustomCursor'
import LoadingScreen from '../common/LoadingScreen'
import PageTransition from './PageTransition'
import CTABanner from '../common/CTABanner'
import { useLenis } from '../../hooks/useLenis'

function OutletFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center pt-28" role="status" aria-label="Loading page">
      <div className="h-10 w-10 animate-pulse rounded-sm border border-accent/40 bg-accent/20" />
    </div>
  )
}

export default function MainLayout() {
  useLenis()
  const location = useLocation()
  const hideStickyCta = ['/contact', '/careers'].includes(location.pathname)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [location.pathname])

  return (
    <>
      <LoadingScreen />
      <CustomCursor />
      <ScrollProgress />
      <Navbar />
      <main id="main-content">
        <Suspense fallback={<OutletFallback />}>
          <PageTransition key={location.pathname}>
            <Outlet />
            {!hideStickyCta && <CTABanner />}
          </PageTransition>
        </Suspense>
      </main>
      <Footer />
      <ScrollToTop />
    </>
  )
}

'use client'

import { useScrollbarAutohide } from '@/lib/hooks'
import Nav from '@/components/intro/Nav'
import Hero from '@/components/intro/Hero'
import Levels from '@/components/intro/Levels'
import PromoBanner from '@/components/intro/PromoBanner'
import FeaturesBento from '@/components/intro/FeaturesBento'
import InteractiveLab from '@/components/intro/InteractiveLab'
import Premium from '@/components/intro/Premium'
import FaqSection from '@/components/intro/FaqSection'
import Footer from '@/components/intro/Footer'

function Content() {
  useScrollbarAutohide()

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <main>
        <Hero />
        <Levels />
        <PromoBanner />
        <FeaturesBento />
        <InteractiveLab />
        <Premium />
        <FaqSection />
      </main>
      <Footer />
    </div>
  )
}

export default function LandingPage() {
  return <Content />
}

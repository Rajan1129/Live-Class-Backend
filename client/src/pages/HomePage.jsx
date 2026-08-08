import React from 'react'
import HeroSection from '../components/Home/HeroSection'
import FeatureSection from '../components/Home/FeatureSection'
import BenifitsSection from '../components/Home/BenifitsSection'
import CTASection from '../components/Home/CTASection'
const HomePage = () => {
  return (
    <div className='min-h-screen bg-white'>
      <HeroSection/>
      <FeatureSection />
      <BenifitsSection/>
      <CTASection/>
      
    </div>
  )
}

export default HomePage

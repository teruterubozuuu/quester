import { PixelButton, PixelHeroMedia, PixelHeroSection, PixelSlideIn } from '@pxlkit/ui-kit'
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

export default function LandingPageHero() {
  return (
    <section id="hero-section" className='pt-5'>
            <PixelHeroSection
                eyebrow='NEW QUEST AVAILABLE'
                headline='Turn your backlogs into your next adventure'
                subline='A gamified tracker to organize your library, log your progress, and turn clearing your backlog into a game of its own.'
                tone='red'
                variant='centered'
                media={
                    <PixelHeroMedia
                        ratio="16/9"
                        framed
                        style={{ aspectRatio: '1915 / 943' }}
                    >
                        <Image
                            src='/hero-media.png'
                            alt="A screenshot of Quester's main app page"
                            width={1915}
                            height={943}
                            priority
                            className='block w-full h-auto'
                        />
                    </PixelHeroMedia>
                }
                density='compact'
                primaryCta={<Link href="/sign-up"><PixelButton tone='red' className='cursor-pointer'>Get Started</PixelButton></Link>}
            />
    </section>
  )
}

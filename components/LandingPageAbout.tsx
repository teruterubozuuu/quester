import { PixelSection, PixelSectionHeader } from '@pxlkit/ui-kit'
import React from 'react'

export default function LandingPageAbout() {
    return (
        <section id='about-section'>
            <PixelSection>
                <PixelSectionHeader
                    eyebrow="About Quester"
                    title="An application developed for the love of gaming"
                    description="Quester started out of a simple love for playing 
            games and a very familiar problem. We’ve all been there: 
            you buy a game, get pulled away or lose steam, buy another one, 
            and suddenly your backlog turns into a pile of shame. 
            After falling into that same loop way too many times, 
            I built Quester to keep track of my backlog and hold 
            myself accountable for all the games stuck in the abyss. Somehow,
            I hope it helps other people too."
                    align='center'
                />
            </PixelSection>
        </section>
    )
}

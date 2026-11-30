import { PixelEqualHeightGrid, PixelFeatureCard, PixelSection } from '@pxlkit/ui-kit'
import { BadgeCheck, ScrollText, Trophy } from 'lucide-react'
import React from 'react'

export default function LandingPageFeatures() {
    const features = [
        {
            id: "quest-logs",
            title: "Quests & Quester's Journal",
            description: "Pull any game from IGDB, sort your backlog, and turn every run into a custom quest from Easy to Diabolical. Upload screenshot proof to verify your wins and build a visual journal of your best in-game moments.",
            icon: <ScrollText />
        },
        {
            id: "gamification",
            title: "Level Up & Earn Loot",
            description: "Earn EXP every time you shrink your backlog, log a session, or finish a quest. Maintain streaks and hit new levels to unlock badges, rank titles, custom UI themes, and new outfits and accessories for your avatar.",
            icon: <Trophy />
        },
        {
            id: "quester-card",
            title: "Custom Quester Card",
            description: "Showcase your level, equipped title, and recent activity feed in one place. Ready to flex? Export a shareable Gamer ID card featuring your top games, favorite genres, and a scannable QR code straight to your profile.",
            icon: <BadgeCheck />
        },
    ]
    return (
        <section id='features-section'>
            <PixelSection>
                <h2 className='text-center font-pixel uppercase mb-5'>Features</h2>
                <PixelEqualHeightGrid cols={{ base: 1, sm: 1, md: 3 }} gap={3}>
                    {features.map((feature) => (
                        <PixelFeatureCard
                            key={feature.id}
                            title={feature.title}
                            description={feature.description}
                            descriptionLines={4}
                            tone="red"
                            icon={feature.icon}
                        />
                    ))}
                </PixelEqualHeightGrid>
            </PixelSection>
        </section>
    )
}

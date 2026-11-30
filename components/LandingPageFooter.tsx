import Link from 'next/link'
import React from 'react'

export default function LandingPageFooter() {
  return (
    <footer className='p-5 font-mono bg-retro-bg/30'>
        <div className='flex md:flex-row flex-col gap-5 justify-around mb-5'>
        <div className='flex flex-col gap-3'>
            <div className='flex gap-3 items-center'>
                <img src="/quester-logo.png" className='w-8 rounded-md'/>
                <h1 className='font-pixel uppercase'>Quester</h1>
            </div>
            <p className='text-xs text-retro-muted'>A gamified tracker to organize your library, log your progress, <br/> and turn clearing your backlog into a game of its own.</p>
        </div>

        <div>
            <ul>
                <li><Link href="#hero-section" className='hover:text-retro-red transition-all'> Home</Link></li>
                <li><Link href="#about-section" className='hover:text-retro-red transition-all'>About</Link></li>
                <li><Link href="#features-section" className='hover:text-retro-red transition-all'>Features</Link></li>
            </ul>
        </div>

                <div>
            <ul>
                <li><Link href="/sign-in" className='hover:text-retro-red transition-all'>Sign In</Link></li>
                <li><Link href="/sign-up" className='hover:text-retro-red transition-all'>Sign Up</Link></li>
            </ul>
        </div>
        
        </div>
        <div className='flex justify-around border-t border-retro-border pt-3'>
            <p className='text-xs text-retro-muted'>Copyright 2026 Quester. All rights reserved.</p>
        </div>
    </footer>
  )
}

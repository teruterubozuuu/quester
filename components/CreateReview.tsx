import { PixelButton, PixelInput, PixelStarRating, PixelTextarea } from '@pxlkit/ui-kit'
import React, { Dispatch, SetStateAction, useState } from 'react'

type CreateReviewProps = {
  setOpen: Dispatch<SetStateAction<boolean>>;
}

export default function CreateReview({setOpen}: CreateReviewProps) {
  const [stars, setStars] = useState(0);


  const handleSubmit = async() => {

  }

  return (
    <form onSubmit={handleSubmit} className='space-y-3'>
      <PixelInput
        label="Game"
        placeholder="Search for a game to review..."
      />

      <div>
        <p className='font-mono text-xs'>Rate</p>
        <PixelStarRating 
        title="Hi" 
        value={stars} 
        interactive 
        onChange={(next)=>{
          setStars((prev)=> (next === 1 && prev === 1 ? 0 : next))
        }} 
        className='mt-1' showCount/>
      </div>

      <PixelTextarea
        label="Review"
        placeholder='Share something about this game...'
      />

    <div className='w-full flex gap-3 justify-end'>
      <PixelButton tone="neutral" className='cursor-pointer' onClick={()=> setOpen(false)}>Cancel</PixelButton>
      <PixelButton tone='red' className='cursor-pointer'>Submit</PixelButton>
    </div>
    </form>
  )
}

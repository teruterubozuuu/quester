"use client";
import React, { useState } from 'react'
import ProfileHeader from './ProfileHeader'
import { PixelButton, PixelCard, PixelEmptyState, PixelSectionHeader } from '@pxlkit/ui-kit'
import { PxlKitIcon } from '@pxlkit/core'
import { MessageSquare } from '@pxlkit/feedback'
import ProfileAddPost from './ProfileAddPost';

export default function ProfilePosts() {
  const [open, setOpen] = useState(false);

  return (
    <div className='flex  flex-col gap-3'>
      <PixelCard>
        <PixelButton className='w-full flex justify-start rounded-full cursor-pointer' tone='neutral' onClick={()=> setOpen(true)}>+ Create Post</PixelButton>
      </PixelCard>

      <PixelEmptyState
      icon={<PxlKitIcon icon={MessageSquare}/>}
        title="No Posts"
        description="Create a review or LFG post to begin."
        action={
          <PixelButton size="sm" tone="green" variant='solid' className='cursor-pointer' onClick={()=> setOpen(true)}>
            + Create Post
          </PixelButton>
        }
        />

        <ProfileAddPost
          open={open}
          setOpen={setOpen}
        />
    </div>
  )
}

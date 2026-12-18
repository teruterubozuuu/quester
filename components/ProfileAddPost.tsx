import { PixelModal, PixelTabs, TabItem } from '@pxlkit/ui-kit';
import React, { Dispatch, SetStateAction } from 'react'
import CreateReview from './CreateReview';
import CreateLFG from './CreateLFG';
import { PxlKitIcon } from '@pxlkit/core';
import { Star } from '@pxlkit/gamification';
import { UserGroup } from '@pxlkit/social';

type ProfileAddPostProps = {
    open: boolean;
    setOpen: Dispatch<SetStateAction<boolean>>;
}

export default function ProfileAddPost({open, setOpen}: ProfileAddPostProps) {
    const ITEMS: TabItem[] = [
        {id: "review", label: "Review a Game", icon: <PxlKitIcon icon={Star} size={15}/>, content: <CreateReview setOpen={setOpen}/>},
        {id: "lfg", label: "LFG",  icon: <PxlKitIcon icon={UserGroup} size={15}/> ,content: <CreateLFG/>}
    ]
  return (
    <PixelModal open={open} onClose={()=> setOpen(false)} title='Create Post' size='lg'>
        <PixelTabs items={ITEMS} defaultValue='review'/>
    </PixelModal>
  )
}

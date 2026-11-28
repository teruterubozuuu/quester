"use client";

import { PixelPopover } from "@pxlkit/ui-kit";
import { ArrowUpDown, Camera, Image, LucideArrowDownLeftSquare, Pencil, X } from "lucide-react";
import { ChangeEvent, Dispatch, SetStateAction, useState } from "react";

type PopoverProps = {
    handleFileChange: (e: ChangeEvent<HTMLInputElement, Element>) => void;
    isEditing: boolean;
    setPreview: (value: SetStateAction<boolean>) => void;
    setRepositioning: Dispatch<SetStateAction<boolean>>;
    onRemove: ()=> void;
}

export default function CoverPhotoPopover({ isEditing, setPreview, handleFileChange, setRepositioning, onRemove }: PopoverProps) {
    const [open, setOpen] = useState(false);


    return (
        <PixelPopover open={open} onOpenChange={setOpen} align="end">
            <PixelPopover.Trigger>
                <div
                    role="button"
                    tabIndex={0}
                    aria-label="Open options"
                    className='absolute right-2 bottom-3 bg-retro-bg opacity-40 hover:opacity-90 transition-all p-2 rounded-md cursor-pointer'
                    onClick={(e) => {
                        e.stopPropagation();
                    }}
                >
                    <Camera size={18} />
                </div>
            </PixelPopover.Trigger>
            <PixelPopover.Content aria-labelledby="popover-title" className='text-xs font-mono text-retro-text flex flex-col p-0!'>
                <div className='px-5 py-2.5 hover:bg-retro-card transition-colors hover:text-retro-cyan cursor-pointer'>
                    <label className='flex items-center gap-2 cursor-pointer'>
                        <input
                            type="file"
                            accept="image/png, image/jpeg"
                            className="hidden"
                            onChange={handleFileChange}
                        />
                        <Image size={18} />
                        {isEditing ? "Re-upload" : "Upload"}
                    </label>
                </div>

                <div className='px-5 py-2.5 hover:bg-retro-card transition-colors hover:text-retro-gold cursor-pointer'>
                    <button
                        className='flex items-center gap-2 cursor-pointer'
                        onClick={(e) => {
                            e.stopPropagation();
                            setPreview(true);
                            setRepositioning(true);
                        }}  
                    >
                        <ArrowUpDown size={18} />
                        Reposition
                    </button>
                </div>


                <div className='px-5 py-2.5 hover:bg-retro-card transition-colors hover:text-retro-red cursor-pointer'>
                    <button
                        className='flex items-center gap-2 cursor-pointer'
                        onClick={(e) => {
                            e.stopPropagation();
                            onRemove();
                        }}
                    >
                        <X size={18} />
                        Remove
                    </button>
                </div>
            </PixelPopover.Content>
        </PixelPopover>
    )
}

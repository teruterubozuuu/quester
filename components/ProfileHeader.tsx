"use client";
import { PixelBox, PixelButton, PixelCard, PixelDropdown, PixelProgress, useToast } from '@pxlkit/ui-kit'
import { UserProps } from '@/utils/types/profile-page';
import EditProfile from './EditProfile';
import { Camera } from 'lucide-react';
import { ChangeEvent, useEffect, useState } from 'react';
import Image from 'next/image';
import { PxlKitIcon } from '@pxlkit/core';
import CoverPhotoPopover from './CoverPhotoPopover';

type ProfileProps = {
    user: UserProps;
    progress: number;
    isOwnProfile: boolean;
}

export default function ProfileHeader({ user, progress, isOwnProfile }: ProfileProps) {
    const { toast } = useToast();
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState(false);
    const [previewCoverPhoto, setPreviewCoverPhoto] = useState("");
    const [coverUrl, setCoverUrl] = useState<string | null>(
        user.cover_url
    ); const [coverY, setCoverY] = useState(user.cover_position ?? 50);
    const [savedCoverY, setSavedCoverY] = useState(user.cover_position ?? 50);
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState(0);
    const [startY, setStartY] = useState(50);
    const [isRepositioning, setIsRepositioning] = useState(false);
    const isEditing = coverUrl !== null

    useEffect(() => {
        if (!file) {
            setPreviewCoverPhoto("");
            return;
        }

        const url = URL.createObjectURL(file);
        setPreviewCoverPhoto(url);
        return () => URL.revokeObjectURL(url);
    }, [file]);

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];

        if (selectedFile) {
            setFile(selectedFile);
            setCoverY(savedCoverY);
            setIsRepositioning(false);
            setPreview(true);
        }

    };

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!preview) return;

        e.currentTarget.setPointerCapture(e.pointerId);

        setIsDragging(true);
        setDragStart(e.clientY);
        setStartY(coverY);
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!isDragging) return;

        const movement = e.clientY - dragStart;
        const sensitivity = 0.3;

        setCoverY(
            Math.round(
                Math.min(100, Math.max(0, startY - movement * sensitivity))
            )
        );

        console.log(coverY);
    };

    const handlePointerUp = () => {
        setIsDragging(false);
    };

    const handleCancelChanges = () => {
        setPreview(false);
        setFile(null);
        setCoverY(savedCoverY);
        setIsRepositioning(false);
    }

    const handleFileUpload = async () => {
        try {
            if (!file) return;

            const formData = new FormData();
            formData.append("coverPhoto", file);
            formData.append("coverPosition", coverY.toString());

            const res = await fetch("/api/cover-photo", {
                method: isEditing ? "PATCH" : "POST",
                body: formData
            })

            const result = await res.json();

            if (!res.ok) {
                throw new Error("Failed to upload photo");
            }

            setCoverUrl(result.data.coverUrl);
            setCoverY(result.data.coverPosition);
            setSavedCoverY(result.data.coverPosition);

            setPreview(false);
            setFile(null);
            setIsRepositioning(false);

            toast.success("Photo has been uploaded");

        } catch (error) {
            console.error("Failed to upload photo: ", error);
            toast.error("Failed to upload photo");
        }
    }

    const handleRepositionImage = async () => {
        try {
            const res = await fetch("/api/cover-photo/update-position", {
                method: "PATCH",
                body: JSON.stringify({ cover_position: coverY })
            });

            if (!res.ok) {
                throw new Error("Failed to reposition image")
            }

            setIsRepositioning(false);
            setSavedCoverY(coverY);
            setPreview(false);

            toast.success("Sucessfully respositioned image");

        } catch (error) {
            console.error("Failed to reposition image: ", error);
            toast.error("Failed to reposition image");
        }
    }

    const handleRemoveImage = async () => {
        try {
            const res = await fetch("/api/cover-photo", {
                method: "DELETE",
            });

            const result = await res.json();

            if (!res.ok) {
                throw new Error(result.message ?? "Failed to remove cover photo");
            }

            // Reset frontend states
            setCoverUrl(null);
            setCoverY(50);
            setSavedCoverY(50);

            setFile(null);
            setPreview(false);
            setIsRepositioning(false);

            toast.success("Cover photo has been removed");
        } catch (error) {
            console.error("Failed to remove cover photo:", error);
            toast.error("Failed to remove cover photo");
        }
    };

    return (
        <div>
            {preview &&
                <div className='flex justify-between items-center mb-2'>
                    <p className='font-pixel text-retro-text/80 md:text-md text-xs'>Preview Mode</p>
                    <div className='flex gap-3'>
                        <PixelButton tone="neutral" className='cursor-pointer md:text-md text-xs' onClick={handleCancelChanges}>Cancel</PixelButton>
                        <PixelButton className='cursor-pointer md:text-md text-xs' onClick={isRepositioning ? handleRepositionImage : handleFileUpload}>Save</PixelButton>
                    </div>
                </div>
            }
            <PixelCard className='bg-retro-card w-full relative h-fit min-h-0 max-h-none overflow-visible p-0!'>
                {/* COVER PHOTO */}
                <div className="relative cursor-pointer overflow-hidden">
                    <div
                        className={`relative w-full aspect-3/1 overflow-hidden touch-none ${preview ? (isDragging ? "cursor-grabbing" : "cursor-grab") : ""
                            }`}
                        onPointerDown={handlePointerDown}
                        onPointerMove={handlePointerMove}
                        onPointerUp={handlePointerUp}
                        onPointerCancel={handlePointerUp}
                    >
                        {preview ? (
                            previewCoverPhoto || coverUrl ? (
                                <Image
                                    src={previewCoverPhoto || coverUrl!}
                                    fill
                                    alt="Cover Photo"
                                    className="object-cover pointer-events-none select-none rounded-md rounded-b-none"
                                    style={{
                                        objectPosition: `center ${coverY}%`
                                    }}
                                    unoptimized
                                    draggable={false}
                                />
                            ) : (
                                <div className="absolute inset-0 bg-retro-bg/30" />
                            )
                        ) : (
                            coverUrl ? (
                                <img
                                    src={coverUrl}
                                    alt="Cover Photo"
                                    className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none rounded-md rounded-b-none"
                                    style={{
                                        objectPosition: `center ${coverY}%`
                                    }}
                                />
                            ) : (
                                <div className="absolute inset-0 bg-retro-bg/30" />
                            )
                        )}      
                        {preview && (
                            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20
                  flex items-center gap-2 rounded-md
                  bg-retro-bg/40 px-3 py-2 text-retro-text
                  text-[10px] font-mono pointer-events-none
                  whitespace-nowrap select-none">
                                <span>Drag cover photo to change position</span>
                                <span>↕</span>
                            </div>
                        )}
                    </div>
                    {isOwnProfile && (
                        <CoverPhotoPopover
                            handleFileChange={handleFileChange}
                            isEditing={isEditing}
                            setPreview={setPreview}
                            setRepositioning={setIsRepositioning}
                            onRemove={handleRemoveImage}
                        />
                    )}
                </div>

                <div className='relative -translate-y-4 md:-translate-y-2'>
                    <img
                        src="/GuildReceptionist-1000x1000.gif"
                        alt="Quill"
                        className='absolute -top-8 left-1/2 -translate-x-1/2 md:left-0 md:translate-x-0 w-20 md:w-35 z-10'
                    />
                    {/* Content: pt pushes it below the avatar; start alignment removes mobile gap */}
                    <div className='flex w-full flex-col items-center font-mono justify-center px-5 gap-3 pt-20 md:pt-8 md:pb-3 md:flex-row md:items-start md:justify-between'>
                        <div className='flex flex-col space-y-1 w-fit max-w-lg md:pl-30'>
                            <div className='flex md:flex-row flex-col gap-2 mb-3 items-center'>
                                <h1 className='font-pixel text-retro-text'>{user.display_name}</h1>
                                <span className='font-mono italic text-xs'>@{user.username}</span>
                            </div>
                            {user.bio && <p className='max-w-xs wrap-break-word text-xs text-center md:text-start text-retro-text'>{user.bio}</p>}
                            <p className='text-retro-red'>Level <span className='font-bold'>{user.level}</span></p>
                            {isOwnProfile && (
                                <PixelProgress value={progress} label='EXP' tone='gold' />
                            )}

                        </div>
                        <EditProfile user={user} />
                    </div>
                </div>

            </PixelCard>
        </div>
    )
}

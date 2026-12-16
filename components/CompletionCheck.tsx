"use client";
import { PixelButton, PixelCard, PixelFileUpload, PixelModal, PixelScrollArea, PixelTypewriter, useToast } from '@pxlkit/ui-kit'
import Image from 'next/image';
import { Dispatch, SetStateAction, useState } from 'react';

type QuestCheckProps = {
    open: boolean;
    setOpen: Dispatch<SetStateAction<boolean>>;
    onQuestCompletion?: (questId: string, status: string) => void;
    onGameCompletion?: (gameId: string, newStatus: string) => void;
    questId?: string | null;
    questStatus?: string | null;
    questExp?: number | null;
    gameId?: string | null;
    gameExp: number | null;
    gameStatus: string | null;
    mode: string | null;
    difficulty?: string | null;
    gameTitle: string | null;
    questTitle?: string | null;
}

export default function QuestCheck({ open, setOpen, questId, questStatus, onQuestCompletion, onGameCompletion, questExp, difficulty, mode, gameId, gameExp, gameStatus, gameTitle, questTitle }: QuestCheckProps) {
    const { toast } = useToast();
    const [pocFile, setPocFile] = useState<File[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    /**
   * COMPLETE QUEST OR GAME
   * @param questId 
   * @param status 
   */
    const handleCompletion = async (proofProvided: boolean) => {
        const completionAPI = mode === "game" ? "/api/complete-game" : "/api/complete-quest";
        if (mode === "game" ? !gameId || gameExp === null : !questId || questExp === null) {
            toast.error("Completion information is missing");
            return;
        }
        setIsLoading(true);
        try {
            const formData = new FormData();

            formData.append(mode === "game" ? "gameId" : "questId", mode === "game" ? gameId! : questId!);
            formData.append(mode === "game" ? "gameId" : "questId", mode === "game" ? gameId! : questId!);
            formData.append("exp", mode === "game" ? String(gameExp) : String(questExp));
            if (difficulty) {
                formData.append("difficulty", String(difficulty));
            }
            formData.append("title", mode === "game" ? String(gameTitle) : String(questTitle));
            formData.append("proofProvided", String(pocFile.length > 0));

            if (proofProvided && pocFile[0]) {
                formData.append("file", pocFile[0]);
            }

            const res = await fetch(`${completionAPI}`, {
                method: "POST",
                body: formData
            });


            const responseBody = await res.json().catch(() => ({}));

            if (!res.ok) {
                const rawError = responseBody?.error ?? responseBody?.message;
                const message =
                    typeof rawError === "string"
                        ? rawError
                        : rawError
                            ? JSON.stringify(rawError)
                            : `Failed to mark ${mode === "game" ? "game" : "quest"} as completed (${res.status})`;

                throw new Error(message);
            }


            if (onQuestCompletion) {
                onQuestCompletion(questId as string, questStatus as string);
            }

            if (onGameCompletion) {
                onGameCompletion(gameId as string, gameStatus as string);
            }

            setPocFile([]);
            setOpen(false);
            toast.success(
                `You completed a ${mode === "game" ? "Game!" : "Quest!"}`,
                `You gained ${responseBody.earnedExp} EXP ${proofProvided ? "and +1 QCP" : ""}`
            );
            setIsLoading(false);
        } catch (error) {
            console.error(error);
            toast.error("Failed to update quest");
            setIsLoading(false);
        } finally {
            setIsLoading(false);
        }
    }

    const handleProofSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        void handleCompletion(true);
    };

    const handleNoProof = () => {
        void handleCompletion(false);
    };

    return (
        <PixelModal open={open} onClose={() => setOpen(false)} title="! Halt !" description=" Before you can claim your hard-earned XP, a hand bars your path. 
  It’s Quill, the Guild Receptionist, smiling at you mischievously.">
            <div className='flex flex-col gap-5'>
                <div className='flex'>
                    <Image src="/GuildReceptionist-1000x1000.gif" alt="Quill" className='w-auto h-30' width={500} height={500} />
                    <PixelCard className='w-full'>
                        <div className='flex flex-col gap-3'>
                            <h1 className='font-pixel text-retro-text'>Quill</h1>
                            <PixelTypewriter
                                className='font-mono mb-3 text-retro-text/90'
                                speed={20}
                                label="Not so fast! Rules are rules: Hand over the proof, before you get your shiny loot."
                            />
                        </div>
                    </PixelCard>
                </div>
                <form onSubmit={handleProofSubmit}>
                    <PixelScrollArea
                        maxHeight={200}
                        aria-label='Uploaded proof of completion files'
                    >
                        <PixelFileUpload
                            label="Upload Proof of Completion (Max: 5 files)"
                            hint="PNG or JPG, up to 5 MB each"
                            value={pocFile}
                            onChange={setPocFile}
                            accept=".png, .jpg, .jpeg, image/png, image/jpeg"
                            multiple
                            maxSize={5 * 1024 * 1024}
                            maxFiles={5}
                        />
                    </PixelScrollArea>
                    <div className='flex flex-col gap-2 mt-3'>
                        <PixelButton className='w-full cursor-pointer' tone="purple" type='submit' disabled={isLoading}>{isLoading ? "Submititng..." : "Submit"}</PixelButton>
                        <PixelButton
                            className="w-full cursor-pointer text-xs text-retro-text/80"
                            tone="neutral"
                            type="button"
                            onClick={handleNoProof}
                            disabled={isLoading}
                        >
                            Sorry! I don't have any proof. (XP is halved)
                        </PixelButton>
                    </div>
                </form>
            </div>
        </PixelModal>
    )
}

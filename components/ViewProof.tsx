
"use client";

import { PxlKitIcon } from "@pxlkit/core";
import { Trophy } from "@pxlkit/gamification";
import { PixelButton, PixelModal } from "@pxlkit/ui-kit";
import { useState } from "react";

type ViewProofProps = {
  completionProof: string | null;
  title: string;
};

export default function ViewProof({
  completionProof,
  title,
}: ViewProofProps) {
  const [open, setOpen] = useState(false);

  return (
    <div>
        <PixelButton onClick={() => setOpen(true)} className="w-full cursor-pointer" iconLeft={<PxlKitIcon icon={Trophy} size={15}/>}>
         View Proof
        </PixelButton>

      <PixelModal
        open={open}
        onClose={() => setOpen(false)}
        title="Proof of Completion"
        size="lg"
      >
        {completionProof ? (
          <img
            src={completionProof}
            alt={`${title} completion proof`}
            className="max-h-96 w-full object-contain"
          />
        ) : (
          <p>No completion proof available.</p>
        )}
      </PixelModal>
    </div>
  );
}

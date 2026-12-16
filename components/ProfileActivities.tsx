
import { formatDate } from '@/lib/date-format'
import { ProfileActivitiesProps } from '@/utils/types/profile-page'
import { PxlKitIcon } from '@pxlkit/core'
import { Clock } from '@pxlkit/ui'
import {
  PixelAccordion,
  PixelBadge,
  PixelBadgeGroup,
  PixelButton,
  PixelCard,
} from '@pxlkit/ui-kit'
import ViewProof from './ViewProof'

export type Activities = {
  id: string;
  user_id: string;
  type: "quest" | "game";
  title: string;
  exp_gained: number;
  difficulty: string;
  status: string;
  completed_at: string;
  completion_proof: string | null;

  quest: {
    id: string;
    title: string;
    game: {
      id: string;
      title: string;
    } | null;
  } | null;

  game: {
    id: string;
    title: string;
  } | null;
};


export default function ProfileActivities({
  activities
}: ProfileActivitiesProps) {

  const activityItems = activities?.map((act) => {
    // Get the associated game title
    const gameTitle =
      act.type === 'quest'
        ? act.quest?.game?.title
        : act.game?.title;

    return {
      id: act.id,
      title: `Completed ${act.title}`,
      content: (
        <div className="space-y-2 font-mono">

          {gameTitle && (
            <>
              <label htmlFor='game-title text-xs'>Game</label>
              <p className="text-sm">
                <span className="font-bold text-retro-text">{gameTitle}</span>
              </p>
            </>
          )}

          <label htmlFor='completed-date text-xs '>Completed at</label>
          <p className="text-sm text-retro-text">
            {formatDate(act.completed_at)}
          </p>

          <PixelBadgeGroup aria-label="Tags" className="uppercase">

            <PixelBadge tone="pink">
              {act.exp_gained} EXP
            </PixelBadge>

            <PixelBadge tone="cyan">
              {act.type}
            </PixelBadge>

            {act.difficulty && (
              <PixelBadge tone='purple'>
                {act.difficulty}
              </PixelBadge>
            )
            }

          </PixelBadgeGroup>
          {act.completion_proof 
          ? <ViewProof
              completionProof={act.completion_proof}
              title={act.title}
            />
          : <p>No proof provided</p>
          }
        </div>
      ),
    };
  }) ?? [];

  return (
    <PixelCard
      title="Recent Activity"
      icon={<PxlKitIcon icon={Clock} size={20} />}
    >
      {activityItems.length > 0 ? (
        <PixelAccordion items={activityItems} collapsedByDefault={true}/>
      ) : (
        <p className="py-4 text-center font-mono text-sm">
          No recent activity yet.
        </p>
      )}
    </PixelCard>
  );
}

import { PixelTabs } from '@pxlkit/ui-kit';
import type { TabItem } from '@pxlkit/ui-kit';
import ProfilePosts from './ProfilePosts';
import ProfileActivities from './ProfileActivities';
import { ProfileFavoriteGameProps, ProfileTabsProps } from '@/utils/types/profile-page';
import ProfileFavoriteGame from './ProfileFavoriteGame';


export function ProfileTabs({isOwnProfile, savedFavoriteGame, activities}: ProfileTabsProps) {
    const ITEMS: TabItem[] = [
  { id: 'posts', label: 'Posts', content: <ProfilePosts/> },
  { id: 'favorite', label: 'Favorite Game', content: <ProfileFavoriteGame isOwnProfile={isOwnProfile} savedFavoriteGame={savedFavoriteGame}/>},
  { id: 'activity', label: 'Recent Activity', content: <ProfileActivities isOwnProfile={isOwnProfile} activities={activities}/> },
];

  return <PixelTabs items={ITEMS} defaultValue="posts"/>;
}
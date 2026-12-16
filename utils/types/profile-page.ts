export type UserProps = {
    username: string;
    display_name: string;
    level: number;
    current_exp: number;
    bio: string;
    cover_url: string;
    cover_position: number;
}

export type FavoriteGame = {
    id: string;
    user_id: string;
    title: string;
    cover: string;
    description: string;
}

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

export type ProfileActivitiesProps = {
  activities: Activities[] | null;
}

export type ProfileFavoriteGameProps = {
  isOwnProfile: boolean;
  savedFavoriteGame: FavoriteGame | null;
}

export type ProfileTabsProps = {
  isOwnProfile: boolean;
  savedFavoriteGame: FavoriteGame | null;
  activities: Activities[] | null;
}
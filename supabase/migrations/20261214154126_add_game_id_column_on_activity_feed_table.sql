ALTER TABLE activity_feed
ADD COLUMN game_id UUID REFERENCES public.games(id);
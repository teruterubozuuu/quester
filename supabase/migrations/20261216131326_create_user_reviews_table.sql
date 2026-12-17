CREATE TABLE user_game_reviews(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id),
    game_id UUID NOT NULL REFERENCES public.games(id),
    body TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX user_id_game_id_idx ON user_game_reviews (user_id,game_id);

CREATE POLICY "Public user_game_reviews"
ON user_game_reviews FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Authenticated users can leave reviews"
ON user_game_reviews FOR INSERT
TO authenticated
WITH CHECK(
    (SELECT auth.uid()) = user_id
        AND LENGTH(body) > 0
);

CREATE POLICY "Users can delete their own posts"
ON user_game_reviews FOR DELETE
TO authenticated
USING ((SELECT auth.uid()) = user_id);
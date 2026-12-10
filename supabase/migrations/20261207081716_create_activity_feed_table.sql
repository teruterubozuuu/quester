CREATE TYPE activity_type AS ENUM ('game', 'quest');

CREATE TABLE activity_feed (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    type activity_type DEFAULT NULL,
    title TEXT NOT NULL,
    exp INTEGER NOT NULL,
    completion_proof TEXT,
    completed_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX idx_activities_user_id
ON activity_feed(user_id);

CREATE INDEX idc_activities_user_completed
ON activity_feed(completed_at);

CREATE POLICY "Users can view their own activities"
ON public.activity_feed
FOR SELECT
TO authenticated
USING(
    auth.uid() = user_id
);

CREATE POLICY "Users can create their own activities"
ON public.activity_feed
FOR INSERT
TO authenticated
WITH CHECK (
    auth.uid() = user_id
);
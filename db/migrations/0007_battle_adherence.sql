-- The second battle question: which output follows the request more closely.
-- Rated separately from overall preference. Votes cast before it existed have none.
ALTER TABLE battles ADD COLUMN adherence text CHECK (adherence IN ('a', 'b', 'tie'));

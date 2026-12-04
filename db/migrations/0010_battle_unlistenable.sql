-- A listener can mark a side unlistenable (noise, broken audio, garbled or
-- inaudible singing) instead of listening on: the other side wins ('a' marked:
-- choice 'b'), both marked is 'both_bad'. Kept with the vote so editors can
-- find broken outputs; ratings count it as the choice it implies.
ALTER TABLE battles ADD COLUMN unlistenable text CHECK (unlistenable IN ('a', 'b', 'both'));

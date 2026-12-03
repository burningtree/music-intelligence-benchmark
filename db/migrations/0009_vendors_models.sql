-- Vendors and models: a system (what battles rate) is a variant of a model,
-- and a model belongs to a vendor. Pages are per model and per vendor.
CREATE TABLE vendors (
  id    text PRIMARY KEY,
  name  text NOT NULL,
  meta  jsonb NOT NULL DEFAULT '{}'
);

CREATE TABLE models (
  id         text PRIMARY KEY,                 -- <vendor>/<model>
  vendor_id  text NOT NULL REFERENCES vendors (id),
  name       text NOT NULL,
  weights    text NOT NULL,
  meta       jsonb NOT NULL DEFAULT '{}'
);

ALTER TABLE systems
  ADD COLUMN model_id text REFERENCES models (id),
  ADD COLUMN variant  text;

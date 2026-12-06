CREATE TABLE IF NOT EXISTS feedback (
  request_id TEXT PRIMARY KEY,
  created_date TEXT NOT NULL DEFAULT (date('now')),
  product_id TEXT NOT NULL CHECK (product_id IN ('jersey-01', 'bib-01')),
  reaction TEXT NOT NULL CHECK (reaction IN ('like', 'unsure', 'not_for_me')),
  usual_size TEXT NOT NULL,
  fit_preference TEXT NOT NULL,
  purchase_intent TEXT NOT NULL,
  hesitation TEXT NOT NULL,
  entry_source TEXT NOT NULL,
  comment TEXT NOT NULL DEFAULT '',
  payload TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS feedback_product_date ON feedback (product_id, created_date);

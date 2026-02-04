-- Waitlist 用户表
CREATE TABLE IF NOT EXISTS waitlist (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL,
  product TEXT NOT NULL,
  source TEXT,
  message TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(email, product)
);

-- 里程碑记录表
CREATE TABLE IF NOT EXISTS milestones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product TEXT NOT NULL,
  milestone INTEGER NOT NULL,
  reached_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(product, milestone)
);

-- 索引优化
CREATE INDEX IF NOT EXISTS idx_waitlist_product ON waitlist(product);
CREATE INDEX IF NOT EXISTS idx_waitlist_created_at ON waitlist(created_at);
CREATE INDEX IF NOT EXISTS idx_milestones_product ON milestones(product);

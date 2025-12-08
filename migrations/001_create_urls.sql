-- 创建网址列表和状态记录表
CREATE TABLE IF NOT EXISTS urls (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT NOT NULL,
    schedule_time TEXT NOT NULL,
    last_status TEXT DEFAULT 'pending',
    last_accessed DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引以优化查询性能
CREATE INDEX IF NOT EXISTS idx_schedule_time ON urls(schedule_time);
CREATE INDEX IF NOT EXISTS idx_last_accessed ON urls(last_accessed);

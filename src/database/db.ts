/**
 * 数据库操作模块
 * 职责: 处理所有数据库相关的操作
 */

// 类型定义
export interface UrlEntry {
    id: number;
    url: string;
    schedule_time: string;
    last_status: string | null;
    last_accessed: string | null;
    created_at?: string;
    updated_at?: string;
}

export interface Env {
    DB: D1Database;
}

/**
 * 数据库操作类
 */
export class UrlDatabase {
    private db: D1Database;

    constructor(db: D1Database) {
        this.db = db;
    }

    /**
     * 添加新的 URL
     */
    async addUrl(url: string, scheduleTime: string): Promise<boolean> {
        try {
            const result = await this.db
                .prepare(
                    "INSERT INTO urls (url, schedule_time, last_status, last_accessed) VALUES (?, ?, ?, ?)"
                )
                .bind(url, scheduleTime, "pending", null)
                .run();
            return result.success;
        } catch (error) {
            console.error("Error adding URL:", error);
            return false;
        }
    }

    /**
     * 更新 URL
     */
    async updateUrl(
        id: number,
        url: string,
        scheduleTime: string
    ): Promise<boolean> {
        try {
            const result = await this.db
                .prepare(
                    "UPDATE urls SET url = ?, schedule_time = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
                )
                .bind(url, scheduleTime, id)
                .run();
            return result.success;
        } catch (error) {
            console.error("Error updating URL:", error);
            return false;
        }
    }

    /**
     * 删除 URL
     */
    async deleteUrl(id: number): Promise<boolean> {
        try {
            const result = await this.db
                .prepare("DELETE FROM urls WHERE id = ?")
                .bind(id)
                .run();
            return result.success;
        } catch (error) {
            console.error("Error deleting URL:", error);
            return false;
        }
    }

    /**
     * 获取所有 URL
     */
    async fetchAllUrls(): Promise<UrlEntry[]> {
        try {
            const result = await this.db
                .prepare("SELECT * FROM urls ORDER BY created_at DESC")
                .all();
            return ((result.results as unknown) as UrlEntry[]) || [];
        } catch (error) {
            console.error("Error fetching URLs:", error);
            return [];
        }
    }

    /**
     * 获取单个 URL
     */
    async getUrlById(id: number): Promise<UrlEntry | null> {
        try {
            const result = await this.db
                .prepare("SELECT * FROM urls WHERE id = ?")
                .bind(id)
                .first();
            return (result as UrlEntry | null) || null;
        } catch (error) {
            console.error("Error fetching URL:", error);
            return null;
        }
    }

    /**
     * 更新访问状态
     */
    async updateStatus(
        id: number,
        status: string,
        timestamp: string
    ): Promise<boolean> {
        try {
            const result = await this.db
                .prepare(
                    "UPDATE urls SET last_status = ?, last_accessed = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
                )
                .bind(status, timestamp, id)
                .run();
            return result.success;
        } catch (error) {
            console.error("Error updating status:", error);
            return false;
        }
    }
}

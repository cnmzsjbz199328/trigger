// 数据库操作模块
export class UrlDatabase {
    constructor(db) {
        this.db = db;
    }
    // 添加新的URL
    async addUrl(url, scheduleTime) {
        try {
            const result = await this.db
                .prepare("INSERT INTO urls (url, schedule_time, last_status, last_accessed) VALUES (?, ?, ?, ?)")
                .bind(url, scheduleTime, "pending", null)
                .run();
            return result.success;
        }
        catch (error) {
            console.error("Error adding URL:", error);
            return false;
        }
    }
    // 更新URL
    async updateUrl(id, url, scheduleTime) {
        try {
            const result = await this.db
                .prepare("UPDATE urls SET url = ?, schedule_time = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
                .bind(url, scheduleTime, id)
                .run();
            return result.success;
        }
        catch (error) {
            console.error("Error updating URL:", error);
            return false;
        }
    }
    // 删除URL
    async deleteUrl(id) {
        try {
            const result = await this.db
                .prepare("DELETE FROM urls WHERE id = ?")
                .bind(id)
                .run();
            return result.success;
        }
        catch (error) {
            console.error("Error deleting URL:", error);
            return false;
        }
    }
    // 获取所有URL
    async fetchAllUrls() {
        try {
            const result = await this.db
                .prepare("SELECT * FROM urls ORDER BY created_at DESC")
                .all();
            return result.results || [];
        }
        catch (error) {
            console.error("Error fetching URLs:", error);
            return [];
        }
    }
    // 获取单个URL
    async getUrlById(id) {
        try {
            const result = await this.db
                .prepare("SELECT * FROM urls WHERE id = ?")
                .bind(id)
                .first();
            return result || null;
        }
        catch (error) {
            console.error("Error fetching URL:", error);
            return null;
        }
    }
    // 更新访问状态
    async updateStatus(id, status, timestamp) {
        try {
            const result = await this.db
                .prepare("UPDATE urls SET last_status = ?, last_accessed = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
                .bind(status, timestamp, id)
                .run();
            return result.success;
        }
        catch (error) {
            console.error("Error updating status:", error);
            return false;
        }
    }
}
//# sourceMappingURL=db.js.map
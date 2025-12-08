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
export type { Env as DatabaseEnv };
export declare class UrlDatabase {
    private db;
    constructor(db: D1Database);
    addUrl(url: string, scheduleTime: string): Promise<boolean>;
    updateUrl(id: number, url: string, scheduleTime: string): Promise<boolean>;
    deleteUrl(id: number): Promise<boolean>;
    fetchAllUrls(): Promise<UrlEntry[]>;
    getUrlById(id: number): Promise<UrlEntry | null>;
    updateStatus(id: number, status: string, timestamp: string): Promise<boolean>;
}
//# sourceMappingURL=db.d.ts.map
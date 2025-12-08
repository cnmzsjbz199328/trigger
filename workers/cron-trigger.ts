import { UrlDatabase, Env } from "./db";

export default {
    // 定时触发器，根据wrangler.toml中的crons配置执行
    async scheduled(
        controller: ScheduledController,
        env: Env,
        ctx: ExecutionContext
    ) {
        console.log("Cron job started at", new Date().toISOString());

        const db = new UrlDatabase(env.DB);
        const urls = await db.fetchAllUrls();

        if (!urls || urls.length === 0) {
            console.log("No URLs to process");
            return;
        }

        console.log(`Processing ${urls.length} URLs`);

        // 并发访问所有URL，最多10个并发
        const promises = urls.map((entry) =>
            visitUrl(entry.id, entry.url, db).catch((error) => {
                console.error(`Error processing URL ${entry.id}:`, error);
            })
        );

        await Promise.all(promises);
        console.log("Cron job completed at", new Date().toISOString());
    },

    // HTTP处理函数（如果作为HTTP服务器）
    async fetch(request: Request, env: Env) {
        if (request.method === "POST" && new URL(request.url).pathname === "/trigger") {
            // 手动触发定时任务（用于测试）
            const controller = {
                waitUntil: (promise: Promise<any>) => {},
            } as unknown as ScheduledController;

            const ctx = {} as ExecutionContext;
            await this.scheduled(controller, env, ctx);

            return new Response("Cron job triggered manually", { status: 200 });
        }

        return new Response("Not found", { status: 404 });
    },
};

// 访问单个URL并更新状态
async function visitUrl(
    id: number,
    url: string,
    db: UrlDatabase
): Promise<void> {
    const startTime = Date.now();
    const timestamp = new Date().toISOString();

    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000); // 30秒超时

        const response = await fetch(url, {
            method: "GET",
            signal: controller.signal,
            redirect: "follow",
        });

        clearTimeout(timeoutId);

        const statusCode = response.status;
        const isSuccess = statusCode >= 200 && statusCode < 300;
        const status = isSuccess ? `success:${statusCode}` : `error:${statusCode}`;

        await db.updateStatus(id, status, timestamp);

        const duration = Date.now() - startTime;
        console.log(`URL ${id} (${url}): ${status} in ${duration}ms`);
    } catch (error) {
        const duration = Date.now() - startTime;
        let errorMessage = "unknown_error";

        if (error instanceof TypeError) {
            if (error.message.includes("AbortError")) {
                errorMessage = "timeout";
            } else if (error.message.includes("Failed to fetch")) {
                errorMessage = "network_error";
            }
        }

        await db.updateStatus(id, `error:${errorMessage}`, timestamp);
        console.error(
            `URL ${id} (${url}): error:${errorMessage} in ${duration}ms`
        );
    }
}

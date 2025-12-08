/**
 * 应用主入口点
 * 职责: 启动应用，委托请求到各个模块处理
 */

import { handleRequest } from "./router/router";
import cronHandler from "./services/cron.service";
import type { Env } from "./database/db";

export default {
    /**
     * HTTP 请求处理
     */
    async fetch(request: Request, env: Env): Promise<Response> {
        return handleRequest(request, env);
    },

    /**
     * 定时任务处理
     */
    async scheduled(
        controller: ScheduledController,
        env: Env,
        ctx: ExecutionContext
    ) {
        return cronHandler.scheduled(controller, env, ctx);
    },
};

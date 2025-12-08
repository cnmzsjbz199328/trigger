/**
 * 路由相关的类型定义
 * 职责: 定义路由和处理器的类型接口
 */

import type { Env } from "../database/db";

export interface RouteHandler {
    path: string;
    method: string;
    handler: (request: Request, env: Env) => Promise<Response>;
}

export interface RoutePattern {
    pattern: RegExp;
    method: string;
    handler: (request: Request, env: Env, matches?: RegExpMatchArray) => Promise<Response>;
}

/**
 * HTTP 路由处理
 * 职责: 根据请求路径和方法分发到相应的处理器
 */

import type { Env } from "../database/db";
import {
    handleAddUrl,
    handleUpdateUrl,
    handleDeleteUrl,
    handleFetchUrls,
    handleGetUrl,
} from "../api/handlers";
import { getIndexHtml } from "../assets/html";
import { getStyleCss } from "../assets/css";
import { getScriptJs } from "../assets/js";
import cronHandler from "../services/cron.service";

export async function handleRequest(
    request: Request,
    env: Env
): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname;
    const method = request.method;

    // 处理 CORS 预检请求
    if (method === "OPTIONS") {
        return new Response(null, {
            status: 200,
            headers: getCorsHeaders(),
        });
    }

    try {
        // 路由匹配和分发
        if (pathname === "/api/add" && method === "POST") {
            return addCorsHeaders(await handleAddUrl(request, env));
        }

        if (pathname === "/api/update" && method === "PUT") {
            return addCorsHeaders(await handleUpdateUrl(request, env));
        }

        if (pathname === "/api/delete" && method === "DELETE") {
            return addCorsHeaders(await handleDeleteUrl(request, env));
        }

        if (pathname === "/api/urls" && method === "GET") {
            return addCorsHeaders(await handleFetchUrls(request, env));
        }

        if (pathname === "/api/url" && method === "GET") {
            return addCorsHeaders(await handleGetUrl(request, env));
        }

        if (pathname === "/api/trigger" && method === "POST") {
            return addCorsHeaders(await cronHandler.fetch(request, env));
        }

        if ((pathname === "/" || pathname === "/index.html") && method === "GET") {
            return new Response(getIndexHtml(), {
                status: 200,
                headers: { ...getCorsHeaders(), "Content-Type": "text/html" },
            });
        }

        if (pathname === "/style.css" && method === "GET") {
            return new Response(getStyleCss(), {
                status: 200,
                headers: { ...getCorsHeaders(), "Content-Type": "text/css" },
            });
        }

        if (pathname === "/script.js" && method === "GET") {
            return new Response(getScriptJs(), {
                status: 200,
                headers: { ...getCorsHeaders(), "Content-Type": "application/javascript" },
            });
        }

        // 404 Not Found
        return new Response("Not found", {
            status: 404,
            headers: getCorsHeaders(),
        });
    } catch (error) {
        console.error("Error handling request:", error);
        return new Response("Internal server error", {
            status: 500,
            headers: { ...getCorsHeaders(), "Content-Type": "text/plain" },
        });
    }
}

/**
 * 获取 CORS 响应头
 */
function getCorsHeaders(): Record<string, string> {
    return {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
    };
}

/**
 * 为响应添加 CORS 头
 */
function addCorsHeaders(response: Response): Response {
    const headers = getCorsHeaders();
    const newResponse = new Response(response.body, response);
    Object.entries(headers).forEach(([key, value]) => {
        newResponse.headers.set(key, value);
    });
    return newResponse;
}

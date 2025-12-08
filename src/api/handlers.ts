/**
 * API 请求处理器
 * 职责: 处理各种 API 端点的请求
 */

import type { Env } from "../database/db";
import { UrlDatabase } from "../database/db";
import { errorResponse, successResponse } from "../utils/response";
import {
    validateAddUrlRequest,
    validateUpdateUrlRequest,
    validateDeleteUrlRequest,
    validateId,
} from "./validators";

/**
 * 处理添加 URL 的请求
 */
export async function handleAddUrl(
    request: Request,
    env: Env
): Promise<Response> {
    try {
        const data = await request.json();
        const validation = validateAddUrlRequest(data);

        if (!validation.valid) {
            return errorResponse(validation.error || "Invalid request", 400);
        }

        const db = new UrlDatabase(env.DB);
        const success = await db.addUrl((data as any).url, (data as any).schedule_time);

        if (success) {
            return successResponse({ message: "URL added successfully" }, 201);
        } else {
            return errorResponse("Failed to add URL", 500);
        }
    } catch (error) {
        console.error("Error in handleAddUrl:", error);
        return errorResponse("Internal server error", 500);
    }
}

/**
 * 处理更新 URL 的请求
 */
export async function handleUpdateUrl(
    request: Request,
    env: Env
): Promise<Response> {
    try {
        const data = await request.json();
        const validation = validateUpdateUrlRequest(data);

        if (!validation.valid) {
            return errorResponse(validation.error || "Invalid request", 400);
        }

        const db = new UrlDatabase(env.DB);
        const success = await db.updateUrl((data as any).id, (data as any).url, (data as any).schedule_time);

        if (success) {
            return successResponse({ message: "URL updated successfully" }, 200);
        } else {
            return errorResponse("Failed to update URL", 500);
        }
    } catch (error) {
        console.error("Error in handleUpdateUrl:", error);
        return errorResponse("Internal server error", 500);
    }
}

/**
 * 处理删除 URL 的请求
 */
export async function handleDeleteUrl(
    request: Request,
    env: Env
): Promise<Response> {
    try {
        const data = await request.json();
        const validation = validateDeleteUrlRequest(data);

        if (!validation.valid) {
            return errorResponse(validation.error || "Invalid request", 400);
        }

        const db = new UrlDatabase(env.DB);
        const success = await db.deleteUrl((data as any).id);

        if (success) {
            return successResponse({ message: "URL deleted successfully" }, 200);
        } else {
            return errorResponse("Failed to delete URL", 500);
        }
    } catch (error) {
        console.error("Error in handleDeleteUrl:", error);
        return errorResponse("Internal server error", 500);
    }
}

/**
 * 处理获取所有 URL 的请求
 */
export async function handleFetchUrls(
    request: Request,
    env: Env
): Promise<Response> {
    try {
        const db = new UrlDatabase(env.DB);
        const urls = await db.fetchAllUrls();
        return successResponse(urls, 200);
    } catch (error) {
        console.error("Error in handleFetchUrls:", error);
        return errorResponse("Internal server error", 500);
    }
}

/**
 * 处理获取单个 URL 的请求
 */
export async function handleGetUrl(
    request: Request,
    env: Env
): Promise<Response> {
    try {
        const url = new URL(request.url);
        const idParam = url.searchParams.get("id");
        const id = idParam ? parseInt(idParam) : null;

        if (id === null || !validateId(id)) {
            return errorResponse("Invalid URL ID", 400);
        }

        const db = new UrlDatabase(env.DB);
        const urlEntry = await db.getUrlById(id);

        if (urlEntry) {
            return successResponse(urlEntry, 200);
        } else {
            return errorResponse("URL not found", 404);
        }
    } catch (error) {
        console.error("Error in handleGetUrl:", error);
        return errorResponse("Internal server error", 500);
    }
}

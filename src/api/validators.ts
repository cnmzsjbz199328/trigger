/**
 * 输入验证函数
 * 职责: 验证 API 请求的输入数据
 */

/**
 * 验证 URL 格式
 * @param url - 要验证的 URL
 * @returns 如果 URL 有效返回 true
 */
export function validateUrl(url: string): boolean {
    if (!url || typeof url !== "string") {
        return false;
    }

    try {
        new URL(url);
        return true;
    } catch {
        return false;
    }
}

/**
 * 验证时间格式 (HH:MM)
 * @param time - 要验证的时间字符串
 * @returns 如果时间格式有效返回 true
 */
export function validateScheduleTime(time: string): boolean {
    if (!time || typeof time !== "string") {
        return false;
    }

    const timeRegex = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;
    return timeRegex.test(time.trim());
}

/**
 * 验证 URL ID
 * @param id - URL ID
 * @returns 如果 ID 有效返回 true
 */
export function validateId(id: any): boolean {
    return typeof id === "number" && id > 0 && Number.isInteger(id);
}

/**
 * 验证添加 URL 的请求数据
 */
export function validateAddUrlRequest(data: any): {
    valid: boolean;
    error?: string;
} {
    if (!data || typeof data !== "object") {
        return { valid: false, error: "Invalid request body" };
    }

    const { url, schedule_time } = data;

    if (!url || !schedule_time) {
        return { valid: false, error: "Missing required fields" };
    }

    if (!validateUrl(url)) {
        return { valid: false, error: "Invalid URL format" };
    }

    if (!validateScheduleTime(schedule_time)) {
        return { valid: false, error: "Invalid schedule time format (use HH:MM)" };
    }

    return { valid: true };
}

/**
 * 验证更新 URL 的请求数据
 */
export function validateUpdateUrlRequest(data: any): {
    valid: boolean;
    error?: string;
} {
    if (!data || typeof data !== "object") {
        return { valid: false, error: "Invalid request body" };
    }

    const { id, url, schedule_time } = data;

    if (!validateId(id)) {
        return { valid: false, error: "Invalid URL ID" };
    }

    if (!url || !schedule_time) {
        return { valid: false, error: "Missing required fields" };
    }

    if (!validateUrl(url)) {
        return { valid: false, error: "Invalid URL format" };
    }

    if (!validateScheduleTime(schedule_time)) {
        return { valid: false, error: "Invalid schedule time format (use HH:MM)" };
    }

    return { valid: true };
}

/**
 * 验证删除 URL 的请求数据
 */
export function validateDeleteUrlRequest(data: any): {
    valid: boolean;
    error?: string;
} {
    if (!data || typeof data !== "object") {
        return { valid: false, error: "Invalid request body" };
    }

    const { id } = data;

    if (!validateId(id)) {
        return { valid: false, error: "Invalid URL ID" };
    }

    return { valid: true };
}

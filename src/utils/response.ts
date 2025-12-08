/**
 * HTTP 响应处理工具
 * 职责: 统一的响应格式和处理
 */

/**
 * 生成成功响应
 */
export function successResponse(
    data: any,
    status: number = 200
): Response {
    return new Response(JSON.stringify(data), {
        status,
        headers: { "Content-Type": "application/json" },
    });
}

/**
 * 生成错误响应
 */
export function errorResponse(
    message: string,
    status: number = 500
): Response {
    return new Response(
        JSON.stringify({ error: message }),
        {
            status,
            headers: { "Content-Type": "application/json" },
        }
    );
}

/**
 * 生成纯文本响应
 */
export function textResponse(
    message: string,
    status: number = 200
): Response {
    return new Response(message, {
        status,
        headers: { "Content-Type": "text/plain" },
    });
}

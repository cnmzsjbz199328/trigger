/**
 * 通用辅助函数
 * 职责: 提供常用的工具函数
 */

/**
 * 获取状态 CSS 类名
 */
export function getStatusClass(status: string | null): string {
    if (!status) return "pending";
    if (status.includes("success")) return "success";
    if (status.includes("error")) return "error";
    return "pending";
}

/**
 * 获取状态显示文本
 */
export function getStatusText(status: string | null): string {
    if (!status) return "待处理";
    if (status.includes("success")) {
        const code = status.split(":")[1];
        return `成功 (${code})`;
    }
    if (status.includes("error")) {
        const error = status.split(":")[1];
        return `失败 (${error})`;
    }
    return status;
}

/**
 * 格式化日期为相对时间
 */
export function formatRelativeTime(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "刚刚";
    if (diffMins < 60) return `${diffMins}分钟前`;
    if (diffHours < 24) return `${diffHours}小时前`;
    if (diffDays < 7) return `${diffDays}天前`;

    return date.toLocaleDateString("zh-CN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
    });
}

/**
 * 转义 HTML 特殊字符
 */
export function escapeHtml(text: string): string {
    const map: Record<string, string> = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
    };
    return text.replace(/[&<>"']/g, (m) => map[m]);
}

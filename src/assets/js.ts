/**
 * JavaScript 客户端脚本
 * 职责: 生成前端交互和 API 调用代码
 */

export function getScriptJs(): string {
    return `// API基础URL
const API_BASE = location.origin;

// 页面加载完成时初始化
document.addEventListener("DOMContentLoaded", () => {
    loadUrls();
    setupEventListeners();
});

// 设置事件监听器
function setupEventListeners() {
    document.getElementById("addUrlForm").addEventListener("submit", handleAddUrl);
    document.getElementById("triggerBtn").addEventListener("click", handleTrigger);
}

// 处理添加URL
async function handleAddUrl(e) {
    e.preventDefault();

    const url = document.getElementById("url").value.trim();
    const scheduleTime = document.getElementById("scheduleTime").value.trim();

    if (!url || !scheduleTime) {
        showError("请填写所有字段");
        return;
    }

    try {
         const response = await fetch(API_BASE + "/api/add", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url, schedule_time: scheduleTime }),
        });

        if (response.ok) {
            showSuccess("网址添加成功");
            document.getElementById("addUrlForm").reset();
            loadUrls();
        } else {
            const data = await response.json();
            showError(data.error || "添加失败");
        }
    } catch (error) {
        showError("网络错误: " + error.message);
    }
}

// 处理删除URL
async function deleteUrl(id) {
    if (!confirm("确定要删除此网址吗？")) return;

    try {
        const response = await fetch(API_BASE + "/api/delete", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id }),
        });

        if (response.ok) {
            showSuccess("网址删除成功");
            loadUrls();
        } else {
            const data = await response.json();
            showError(data.error || "删除失败");
        }
    } catch (error) {
        showError("网络错误: " + error.message);
    }
}

// 处理更新URL
async function updateUrl(id) {
    const newUrl = prompt("输入新的网址:");
    if (!newUrl) return;

    const newScheduleTime = prompt("输入新的访问时间:");
    if (!newScheduleTime) return;

    try {
        const response = await fetch(API_BASE + "/api/update", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                id,
                url: newUrl,
                schedule_time: newScheduleTime,
            }),
        });

        if (response.ok) {
            showSuccess("网址更新成功");
            loadUrls();
        } else {
            const data = await response.json();
            showError(data.error || "更新失败");
        }
    } catch (error) {
        showError("网络错误: " + error.message);
    }
}

// 加载网址列表
async function loadUrls() {
    try {
        const response = await fetch(API_BASE + "/api/urls");
        const urls = await response.json();

        const listContainer = document.getElementById("urlList");

        if (!Array.isArray(urls) || urls.length === 0) {
            listContainer.innerHTML = '<p class="loading">暂无网址</p>';
            return;
        }

        listContainer.innerHTML = urls
            .map(
                (item) => \`
            <div class="url-item">
                <div class="url-info">
                    <div class="url-address">\${escapeHtml(item.url)}</div>
                    <div class="url-details">
                        <div class="detail-item">
                            <span class="detail-label">访问时间:</span>
                            <span>\${escapeHtml(item.schedule_time)}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">状态:</span>
                            <span class="status-badge status-\${getStatusClass(
                                item.last_status
                            )}">\${getStatusText(item.last_status)}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">最后访问:</span>
                            <span>\${
                                item.last_accessed
                                    ? formatDate(item.last_accessed)
                                    : "未访问"
                            }</span>
                        </div>
                    </div>
                </div>
                <div class="url-actions">
                    <button class="btn btn-edit" onclick="updateUrl(\${item.id})">编辑</button>
                    <button class="btn btn-danger" onclick="deleteUrl(\${item.id})">删除</button>
                </div>
            </div>
        \`
            )
            .join("");
    } catch (error) {
        document.getElementById("urlList").innerHTML =
            '<p class="loading">加载失败: ' + error.message + '</p>';
    }
}

// 手动触发定时任务
async function handleTrigger() {
    const btn = document.getElementById("triggerBtn");
    const statusDiv = document.getElementById("triggerStatus");

    btn.disabled = true;
    statusDiv.textContent = "触发中...";

    try {
        const response = await fetch(API_BASE + "/api/trigger", {
            method: "POST",
        });

        if (response.ok) {
            statusDiv.textContent = "✓ 定时任务已触发，正在处理...";
            statusDiv.classList.add("status-success");
            setTimeout(() => {
                loadUrls();
            }, 2000);
        } else {
            statusDiv.textContent = "✗ 触发失败";
            statusDiv.classList.add("status-error");
        }
    } catch (error) {
        statusDiv.textContent = "✗ 网络错误: " + error.message;
        statusDiv.classList.add("status-error");
    } finally {
        btn.disabled = false;
        setTimeout(() => {
            statusDiv.textContent = "";
            statusDiv.classList.remove("status-success", "status-error");
        }, 5000);
    }
}

// 获取状态CSS类
function getStatusClass(status) {
    if (!status) return "pending";
    if (status.includes("success")) return "success";
    if (status.includes("error")) return "error";
    return "pending";
}

// 获取状态文本
function getStatusText(status) {
    if (!status) return "待处理";
    if (status.includes("success")) {
        const code = status.split(":")[1];
        return \`成功 (\${code})\`;
    }
    if (status.includes("error")) {
        const error = status.split(":")[1];
        return \`失败 (\${error})\`;
    }
    return status;
}

// 格式化日期
function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "刚刚";
    if (diffMins < 60) return \`\${diffMins}分钟前\`;
    if (diffHours < 24) return \`\${diffHours}小时前\`;
    if (diffDays < 7) return \`\${diffDays}天前\`;

    return date.toLocaleDateString("zh-CN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
    });
}

// 转义HTML
function escapeHtml(text) {
    const map = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
    };
    return text.replace(/[&<>"']/g, (m) => map[m]);
}

// 显示成功消息
function showSuccess(message) {
    const msgDiv = document.createElement("div");
    msgDiv.className = "success-message";
    msgDiv.textContent = message;
    document.querySelector("main").insertBefore(msgDiv, document.querySelector("section"));
    setTimeout(() => msgDiv.remove(), 3000);
}

// 显示错误消息
function showError(message) {
    const msgDiv = document.createElement("div");
    msgDiv.className = "error-message";
    msgDiv.textContent = message;
    document.querySelector("main").insertBefore(msgDiv, document.querySelector("section"));
    setTimeout(() => msgDiv.remove(), 3000);
}`;
}

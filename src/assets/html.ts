/**
 * HTML 页面模板生成
 * 职责: 生成应用的 HTML 页面结构
 */

export function getIndexHtml(): string {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>定时访问应用</title>
    <link rel="stylesheet" href="/style.css">
</head>
<body>
    <div class="container">
        <header>
            <h1>定时访问应用</h1>
            <p class="subtitle">自动定时访问网址并记录状态</p>
        </header>

        <main>
            <!-- 添加URL表单 -->
            <section class="form-section">
                <h2>添加网址</h2>
                <form id="addUrlForm">
                    <div class="form-group">
                        <label for="url">网址</label>
                        <input
                            type="url"
                            id="url"
                            name="url"
                            placeholder="https://example.com"
                            required
                        />
                    </div>
                    <div class="form-group">
                        <label for="scheduleTime">访问时间</label>
                        <input
                            type="text"
                            id="scheduleTime"
                            name="scheduleTime"
                            placeholder="例: 09:00, 12:30, 18:00"
                            required
                        />
                    </div>
                    <button type="submit" class="btn btn-primary">添加</button>
                </form>
            </section>

            <!-- 手动触发定时任务 -->
            <section class="action-section">
                <button id="triggerBtn" class="btn btn-success">手动触发定时任务</button>
                <div id="triggerStatus"></div>
            </section>

            <!-- 网址列表 -->
            <section class="list-section">
                <h2>网址列表</h2>
                <div id="urlList" class="url-list">
                    <p class="loading">加载中...</p>
                </div>
            </section>
        </main>

        <footer>
            <p>&copy; 2024 定时访问应用 | Cloudflare Workers + D1</p>
        </footer>
    </div>

    <script src="/script.js"><\/script>
</body>
</html>`;
}

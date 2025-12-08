以下是完整的项目开发文档，涵盖用户故事、类图、最佳实践目录架构、增删改查（CRUD）功能及代码示例。

***

## 项目开发文档：定时访问应用（Cloudflare D1 + Workers + Pages）

### 用户故事
- 用户能通过前端页面设定一个或多个网址和访问时间。
- 系统持久化保存这些设定，并在指定时间自动访问目标网址。
- 系统记录每次访问的状态（成功/失败），用户可查看历史记录。
- 用户能通过前端页面管理网址列表（增删改查）和查看状态。

### 类图
```plaintext
+-------------------+     +-------------------+     +-------------------+
|   User Interface  |<--->|   Workers         |<--->|   D1 Database     |
|   (Pages)         |     |   (Cron Triggers) |     |   (URL List,      |
+-------------------+     +-------------------+     |    Status, Time)   |
                                                  +-------------------+
```
- Pages 提供前端交互，Workers 处理定时任务和 API，D1 存储数据。

### 最佳实践目录架构
```
project-root/
├── README.md
├── wrangler.toml          # Workers 配置
├── pages/                 # Pages 前端代码
│   ├── index.html
│   ├── script.js
│   └── style.css
├── workers/
│   ├── cron-trigger.ts    # 定时任务逻辑
│   ├── api.ts             # API 端点（增删改查）
│   └── db.ts              # D1 数据库操作
├── doc/                   # 文档目录
│   ├── user_stories.md
│   └── architecture.md
└── migrations/            # D1 数据库迁移脚本
    └── 001_create_urls.sql
```
推荐使用功能模块组织代码，便于维护和扩展。[1][2]

### 数据库建表（migrations/001_create_urls.sql）
```sql
CREATE TABLE urls (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT NOT NULL,
    schedule_time TEXT NOT NULL,
    last_status TEXT,
    last_accessed DATETIME
);
```

### Workers API 实现（workers/api.ts）
```typescript
export async function addUrl(request: Request, env: Env) {
    const { url, schedule_time } = await request.json();
    await env.DB.prepare("INSERT INTO urls (url, schedule_time, last_status, last_accessed) VALUES (?, ?, ?, ?)")
        .bind(url, schedule_time, 'pending', null)
        .run();
    return new Response("URL added", { status: 201 });
}

export async function updateUrl(request: Request, env: Env) {
    const { id, url, schedule_time } = await request.json();
    await env.DB.prepare("UPDATE urls SET url = ?, schedule_time = ? WHERE id = ?")
        .bind(url, schedule_time, id)
        .run();
    return new Response("URL updated", { status: 200 });
}

export async function deleteUrl(request: Request, env: Env) {
    const { id } = await request.json();
    await env.DB.prepare("DELETE FROM urls WHERE id = ?")
        .bind(id)
        .run();
    return new Response("URL deleted", { status: 200 });
}

export async function fetchUrls(request: Request, env: Env) {
    const result = await env.DB.prepare("SELECT * FROM urls").all();
    return new Response(JSON.stringify(result.results), { status: 200 });
}
```

### 前端 API 调用（pages/script.js）
```javascript
async function addUrl(url, scheduleTime) {
    const response = await fetch('/api/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, schedule_time: scheduleTime })
    });
    console.log(await response.text());
}

async function updateUrl(id, url, scheduleTime) {
    const response = await fetch('/api/update', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, url, schedule_time: scheduleTime })
    });
    console.log(await response.text());
}

async function deleteUrl(id) {
    const response = await fetch('/api/delete', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
    });
    console.log(await response.text());
}

async function fetchUrls() {
    const response = await fetch('/api/urls');
    const urls = await response.json();
    // 更新页面显示
}
```

### 定时任务（workers/cron-trigger.ts）
```typescript
export default {
    async scheduled(controller, env, ctx) {
        const db = env.DB;
        const results = await db.prepare("SELECT id, url FROM urls").all();
        for (const row of results.results) {
            try {
                const response = await fetch(row.url);
                await db.prepare("UPDATE urls SET last_status = ?, last_accessed = ? WHERE id = ?")
                    .bind(response.status, new Date().toISOString(), row.id)
                    .run();
            } catch (error) {
                await db.prepare("UPDATE urls SET last_status = ?, last_accessed = ? WHERE id = ?")
                    .bind('error', new Date().toISOString(), row.id)
                    .run();
            }
        }
    }
};
```

***

此文档提供了完整的项目开发指导，可直接用于实际开发和部署。[2][3][4][5][1]

[1](https://docs.rayy.top/blog/ts-worker-hono-misc-intro/)
[2](https://blog.cloudflare.com/zh-cn/full-stack-development-on-cloudflare-workers/)
[3](https://ithelp.ithome.com.tw/articles/10390941)
[4](https://blog.csdn.net/weixin_53109623/article/details/154785860)
[5](https://blog.whyun.com/posts/project-init-on-cloudflare-pages/)
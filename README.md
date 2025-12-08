# 定时访问应用

一个基于 Cloudflare Workers、D1 数据库和 Pages 的完整定时访问应用，可以在指定时间自动访问指定网址并记录访问状态。

## 项目特性

- ✅ 通过前端页面添加、编辑、删除网址
- ✅ 设置网址访问时间（支持多个时间点）
- ✅ 自动定时访问（基于 Cron 触发）
- ✅ 记录每次访问的状态和时间戳
- ✅ 实时查看访问历史和状态
- ✅ 支持手动触发定时任务（用于测试）
- ✅ 完整的错误处理和日志记录

## 项目结构

```
trigger-app/
├── README.md
├── wrangler.toml              # Cloudflare Workers 配置
├── package.json               # Node.js 依赖配置
├── tsconfig.json              # TypeScript 配置
├── src/
│   └── index.ts               # 主入口 - 路由和HTTP处理
├── workers/
│   ├── api.ts                 # API 端点处理（增删改查）
│   ├── db.ts                  # D1 数据库操作模块
│   └── cron-trigger.ts        # 定时任务和触发器
├── migrations/
│   └── 001_create_urls.sql    # D1 数据库初始化脚本
└── doc/
    ├── user_stories.md        # 用户故事
    └── architecture.md        # 架构设计文档
```

## 快速开始

### 前置条件

- Node.js 18+
- Wrangler CLI (`npm install -g @cloudflare/wrangler`)
- Cloudflare 账户

### 安装和配置

1. **克隆/初始化项目**
   ```bash
   cd trigger-app
   npm install
   ```

2. **配置 Cloudflare 账户**
   ```bash
   wrangler login
   ```

3. **创建 D1 数据库**
   ```bash
   wrangler d1 create trigger-db
   ```
   
   然后更新 `wrangler.toml` 中的 `database_id`。

4. **运行数据库迁移**
   ```bash
   wrangler d1 execute trigger-db --file ./migrations/001_create_urls.sql
   ```

5. **本地开发**
   ```bash
   npm run dev
   ```
   
   访问 `http://localhost:8787` 开始使用。

### 部署到 Cloudflare

```bash
npm run deploy
```

## API 文档

### 添加网址
**请求:**
```bash
POST /api/add
Content-Type: application/json

{
  "url": "https://example.com",
  "schedule_time": "09:00"
}
```

**响应:** `201 Created`
```json
{
  "message": "URL added successfully"
}
```

### 获取所有网址
**请求:**
```bash
GET /api/urls
```

**响应:** `200 OK`
```json
[
  {
    "id": 1,
    "url": "https://example.com",
    "schedule_time": "09:00",
    "last_status": "success:200",
    "last_accessed": "2024-01-15T09:00:00.000Z",
    "created_at": "2024-01-15T08:00:00.000Z",
    "updated_at": "2024-01-15T09:00:00.000Z"
  }
]
```

### 获取单个网址
**请求:**
```bash
GET /api/url?id=1
```

**响应:** `200 OK`
```json
{
  "id": 1,
  "url": "https://example.com",
  "schedule_time": "09:00",
  "last_status": "success:200",
  "last_accessed": "2024-01-15T09:00:00.000Z"
}
```

### 更新网址
**请求:**
```bash
PUT /api/update
Content-Type: application/json

{
  "id": 1,
  "url": "https://updated.com",
  "schedule_time": "10:00"
}
```

**响应:** `200 OK`
```json
{
  "message": "URL updated successfully"
}
```

### 删除网址
**请求:**
```bash
DELETE /api/delete
Content-Type: application/json

{
  "id": 1
}
```

**响应:** `200 OK`
```json
{
  "message": "URL deleted successfully"
}
```

### 手动触发定时任务
**请求:**
```bash
POST /api/trigger
```

**响应:** `200 OK`
```
Cron job triggered manually
```

## 数据库架构

### URLs 表
```sql
CREATE TABLE urls (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT NOT NULL,
    schedule_time TEXT NOT NULL,
    last_status TEXT DEFAULT 'pending',
    last_accessed DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**字段说明:**
- `id` - 唯一标识符
- `url` - 要访问的网址
- `schedule_time` - 访问时间（例如 "09:00"）
- `last_status` - 最后访问状态（pending/success:200/error:timeout 等）
- `last_accessed` - 最后访问的时间戳
- `created_at` - 创建时间
- `updated_at` - 更新时间

## 访问状态说明

- **pending** - 待处理
- **success:200** - 成功访问（HTTP 200）
- **success:301** - 成功访问（重定向）
- **error:timeout** - 超时错误
- **error:network_error** - 网络错误
- **error:unknown_error** - 未知错误

## 定时任务配置

在 `wrangler.toml` 中配置 Cron 表达式：

```toml
[triggers]
crons = ["0 * * * *"]  # 每小时的整点执行
```

Cron 表达式格式：`分 时 日 月 周`

常见配置示例：
- `0 * * * *` - 每小时执行一次
- `0 9 * * *` - 每天 9:00 执行
- `0 */6 * * *` - 每 6 小时执行一次
- `0 9,12,18 * * *` - 每天 9:00、12:00、18:00 执行

## 前端功能

### 主页面
- 显示所有已添加的网址
- 实时显示每个网址的最后访问状态和时间
- 支持添加、编辑、删除网址
- 支持手动触发定时任务进行测试

### 交互流程
1. 输入网址和访问时间后点击"添加"
2. 页面自动刷新显示新增的网址
3. 点击"编辑"可修改网址和时间
4. 点击"删除"可移除网址
5. 点击"手动触发定时任务"立即执行所有网址访问

## 常见问题

### Q: 如何设置多个访问时间？
A: 目前每个网址只支持一个访问时间。如需多个时间点，可添加多条相同网址的记录。

### Q: 如何修改定时任务的执行频率？
A: 修改 `wrangler.toml` 中的 `crons` 配置，然后重新部署。

### Q: 访问超时时间是多少？
A: 默认为 30 秒。可在 `workers/cron-trigger.ts` 中修改 `setTimeout` 的时间。

### Q: 如何查看定时任务的日志？
A: 在 Cloudflare Dashboard 中查看 Workers 的实时日志。

## 技术栈

- **Runtime:** Cloudflare Workers
- **数据库:** Cloudflare D1 (SQLite)
- **前端:** HTML5 + CSS3 + Vanilla JavaScript
- **后端:** TypeScript + Workers
- **部署:** Cloudflare Pages

## 最佳实践

1. **错误处理** - 所有 API 端点都包含完整的错误处理
2. **超时控制** - 网址访问设有 30 秒超时限制
3. **并发控制** - 定时任务支持并发访问多个网址
4. **日志记录** - 所有操作都有详细的日志记录
5. **CORS 支持** - 前端可以跨域访问 API

## 开发指南

### 添加新的 API 端点

1. 在 `workers/api.ts` 中实现处理函数
2. 在 `src/index.ts` 中添加路由
3. 在前端 `pages/script.js` 中调用新接口

### 修改数据库结构

1. 创建新的迁移文件（例如 `002_add_column.sql`）
2. 运行迁移：`wrangler d1 execute trigger-db --file ./migrations/002_add_column.sql`
3. 更新 `workers/db.ts` 中的类型定义和方法

### 本地测试

使用 `npm run dev` 启动本地开发服务器，所有更改会自动热更新。

## 性能优化

- 使用数据库索引加速查询
- 支持网址并发访问
- 前端使用缓存减少请求
- 定时任务使用异步处理

## 安全建议

- 定期备份 D1 数据库
- 限制 API 访问速率
- 验证输入的网址格式
- 使用 HTTPS 访问应用
- 考虑添加身份验证机制

## 许可证

MIT

## 贡献

欢迎提交 Issue 和 Pull Request！

## 支持

如有问题，请在 GitHub 上提交 Issue，或访问 [Cloudflare Workers 文档](https://developers.cloudflare.com/workers/)。

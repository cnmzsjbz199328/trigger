# 定时访问应用 - 架构设计文档

## 系统概览

定时访问应用是一个完整的云计算解决方案，利用 Cloudflare 的无服务器服务来实现自动化定时访问网址、记录状态的功能。

## 架构图

```
┌─────────────────────────────────────────────────────────────┐
│                    Cloudflare Infrastructure                 │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │           Cloudflare Pages (前端)                    │   │
│  │  ┌─────────────────────────────────────────────────┐ │   │
│  │  │ • HTML/CSS/JavaScript UI                        │ │   │
│  │  │ • 网址管理界面                                  │ │   │
│  │  │ • 实时状态显示                                  │ │   │
│  │  └─────────────────────────────────────────────────┘ │   │
│  └──────────────────────────────────────────────────────┘   │
│                           ↕ HTTPS                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │         Cloudflare Workers (后端服务)                │   │
│  │  ┌──────────────────────────────────────────────┐   │   │
│  │  │ HTTP 路由处理器 (src/index.ts)               │   │   │
│  │  │ • GET  /api/urls - 获取网址列表             │   │   │
│  │  │ • POST /api/add - 添加网址                  │   │   │
│  │  │ • PUT  /api/update - 更新网址               │   │   │
│  │  │ • DELETE /api/delete - 删除网址             │   │   │
│  │  │ • POST /api/trigger - 手动触发任务          │   │   │
│  │  └──────────────────────────────────────────────┘   │   │
│  │                                                       │   │
│  │  ┌──────────────────────────────────────────────┐   │   │
│  │  │ API 处理模块 (workers/api.ts)                │   │   │
│  │  │ • addUrl() - 验证和插入数据                  │   │   │
│  │  │ • updateUrl() - 更新现有网址                │   │   │
│  │  │ • deleteUrl() - 删除网址                    │   │   │
│  │  │ • fetchUrls() - 查询网址列表                │   │   │
│  │  └──────────────────────────────────────────────┘   │   │
│  │                                                       │   │
│  │  ┌──────────────────────────────────────────────┐   │   │
│  │  │ 定时任务处理 (workers/cron-trigger.ts)       │   │   │
│  │  │ • scheduled() - Cron 触发入口                │   │   │
│  │  │ • visitUrl() - 并发访问网址                 │   │   │
│  │  │ • 错误处理和状态更新                        │   │   │
│  │  └──────────────────────────────────────────────┘   │   │
│  │                                                       │   │
│  │  ┌──────────────────────────────────────────────┐   │   │
│  │  │ 数据库操作 (workers/db.ts)                   │   │   │
│  │  │ • UrlDatabase 类 - ORM 层                    │   │   │
│  │  │ • 连接池管理                                │   │   │
│  │  │ • 查询优化                                  │   │   │
│  │  └──────────────────────────────────────────────┘   │   │
│  └──────────────────────────────────────────────────────┘   │
│                           ↕ SQL                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │          Cloudflare D1 (SQLite 数据库)               │   │
│  │  ┌─────────────────────────────────────────────────┐ │   │
│  │  │ URLs 表                                        │ │   │
│  │  │ • id (PK)                                      │ │   │
│  │  │ • url                                          │ │   │
│  │  │ • schedule_time                                │ │   │
│  │  │ • last_status                                  │ │   │
│  │  │ • last_accessed                                │ │   │
│  │  │ • created_at, updated_at                       │ │   │
│  │  └─────────────────────────────────────────────────┘ │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │    Cron Scheduler (定时触发)                         │   │
│  │    执行频率: 0 * * * * (每小时)                     │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
└─────────────────────────────────────────────────────────────┘
         ↓ HTTP GET/HEAD (访问用户的目标网址)
┌─────────────────────────────────────────────────────────────┐
│          External URLs (用户指定的网址)                      │
│  例如: https://example.com, https://api.service.com, ...     │
└─────────────────────────────────────────────────────────────┘
```

## 核心组件设计

### 1. 前端层 (Cloudflare Pages)

**职责:**
- 提供用户界面
- 管理网址列表（增删改查）
- 显示实时访问状态
- 与后端 API 通信

**文件:**
- `pages/index.html` - 页面结构
- `pages/style.css` - 样式设计
- `pages/script.js` - 交互逻辑

**特点:**
- 响应式设计，支持移动端
- 实时状态更新
- 错误处理和用户提示

### 2. 后端 API 层 (Workers)

#### 2.1 主路由处理 (`src/index.ts`)

**功能:**
- HTTP 请求路由分发
- CORS 跨域处理
- 静态资源服务（HTML/CSS/JS）
- 定时任务触发

**路由表:**
```
POST   /api/add       → handleAddUrl
PUT    /api/update    → handleUpdateUrl
DELETE /api/delete    → handleDeleteUrl
GET    /api/urls      → handleFetchUrls
GET    /api/url       → handleGetUrl
POST   /api/trigger   → 手动触发定时任务
GET    /               → 返回首页 HTML
GET    /style.css     → 返回样式
GET    /script.js     → 返回脚本
```

#### 2.2 API 处理模块 (`workers/api.ts`)

**模块化设计:**
- 每个操作对应一个独立的处理函数
- 统一的错误处理和验证
- 一致的响应格式

**函数:**
```typescript
handleAddUrl(request, env)      // 添加新网址
handleUpdateUrl(request, env)   // 修改网址
handleDeleteUrl(request, env)   // 删除网址
handleFetchUrls(request, env)   // 获取列表
handleGetUrl(request, env)      // 获取单个
```

#### 2.3 定时任务处理 (`workers/cron-trigger.ts`)

**特性:**
- Cron 触发器支持
- 并发访问多个网址
- 完整的错误处理
- 超时控制（30秒）
- 详细的日志记录

**流程:**
```
Cron 触发 → 读取所有 URLs
         → 并发访问每个 URL
         → 捕获响应状态
         → 更新数据库记录
         → 记录执行日志
```

#### 2.4 数据库操作模块 (`workers/db.ts`)

**设计模式:** ORM（对象关系映射）

**类: UrlDatabase**
```typescript
class UrlDatabase {
  addUrl(url, scheduleTime)          // 新增
  updateUrl(id, url, scheduleTime)   // 修改
  deleteUrl(id)                      // 删除
  fetchAllUrls()                     // 查询全部
  getUrlById(id)                     // 查询单个
  updateStatus(id, status, timestamp) // 更新状态
}
```

### 3. 数据层 (D1 Database)

**表结构:**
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

**索引:**
- `idx_schedule_time` - 优化定时查询
- `idx_last_accessed` - 优化历史查询

**数据流:**
```
用户输入 → 验证 → 转换 → SQL 执行 → 数据持久化
```

## 工作流程

### 1. 添加网址流程

```
用户界面
   ↓
输入URL和时间
   ↓
POST /api/add
   ↓
handleAddUrl()
   ├─ 验证输入
   ├─ 验证URL格式
   └─ 调用 db.addUrl()
       ├─ 生成SQL语句
       └─ 执行INSERT
   ↓
返回 201 Created
   ↓
前端刷新列表
```

### 2. 定时任务执行流程

```
Cron 触发 (每小时)
   ↓
scheduled() 函数
   ↓
db.fetchAllUrls()
   ├─ 读取所有记录
   └─ 返回 URL 数组
   ↓
并发处理每个 URL
   ├─ 发起 HTTP 请求
   ├─ 设置 30秒超时
   ├─ 捕获响应或错误
   └─ 生成状态字符串
   ↓
db.updateStatus()
   ├─ 更新 last_status
   └─ 更新 last_accessed
   ↓
记录日志
```

### 3. 查询网址流程

```
GET /api/urls
   ↓
handleFetchUrls()
   ↓
db.fetchAllUrls()
   ├─ 构建 SELECT 查询
   ├─ 按创建时间倒序排列
   └─ 返回 JSON 数组
   ↓
Response with 200 OK
```

## 错误处理策略

### 按层级的错误处理

**前端层:**
- 用户输入验证
- 网络错误捕获
- 友好的错误提示

**API 层:**
- 请求数据验证
- 业务逻辑错误
- HTTP 状态码映射

**数据库层:**
- SQL 执行错误
- 连接异常
- 事务回滚

**定时任务层:**
- 网络超时
- DNS 解析失败
- HTTP 错误响应

### 错误分类

| 错误类型 | 状态码 | 示例 |
|---------|--------|------|
| 验证错误 | 400 | Missing required fields |
| 未找到 | 404 | URL not found |
| 服务器错误 | 500 | Database connection failed |
| 网络错误 | - | timeout, network_error |

## 性能优化

### 1. 数据库优化

- **索引:** 在高频查询字段上创建索引
- **查询优化:** 使用 ORDER BY、LIMIT 限制结果集
- **批量操作:** 支持并发处理多个网址

### 2. 缓存策略

- 前端使用浏览器缓存
- 静态资源（HTML/CSS/JS）启用浏览器缓存
- API 响应不缓存（数据实时性要求高）

### 3. 并发处理

```typescript
// 并发访问多个 URL
const promises = urls.map(url => visitUrl(url.id, url.url, db));
await Promise.all(promises);
```

### 4. 资源限制

- HTTP 请求超时: 30 秒
- Workers 最大执行时间: 30 秒（定时任务）
- API 响应大小限制: Cloudflare 默认限制

## 安全设计

### 1. 输入验证

```typescript
// URL 格式验证
try {
    new URL(url);
} catch {
    return error("Invalid URL format");
}
```

### 2. SQL 注入防护

使用参数化查询：
```typescript
db.prepare("SELECT * FROM urls WHERE id = ?")
  .bind(id)
  .run()
```

### 3. 跨域安全 (CORS)

```typescript
headers['Access-Control-Allow-Origin'] = '*';
headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS';
```

### 4. 请求限制

- 设置请求超时
- 限制并发访问数量
- 验证请求来源

## 扩展性设计

### 1. 模块化架构

- 独立的 API 处理函数
- 可重用的数据库操作类
- 分离的业务逻辑

### 2. 容易添加新功能

**例如：添加网址分组功能**
```sql
-- 添加分组表
CREATE TABLE groups (id, name);
ALTER TABLE urls ADD group_id;
```

**例如：添加通知功能**
```typescript
// 在 cron-trigger.ts 中添加
await notifyUser(url.id, status);
```

### 3. 数据库迁移支持

- 版本化的迁移脚本
- 易于回滚和升级

## 部署架构

```
开发环境 (本地)
   ↓ wrangler deploy
生产环境 (Cloudflare Edge)
   ├─ 100+ 数据中心
   ├─ 自动故障转移
   ├─ CDN 加速
   └─ 无需维护服务器
```

## 监控和日志

### 1. 日志输出

```typescript
console.log('操作描述');
console.error('错误信息');
```

### 2. 查看日志

```bash
# 实时日志
wrangler tail

# 历史日志（Cloudflare Dashboard）
Dashboard → Workers → Logs
```

### 3. 监控指标

- API 调用次数
- 错误率
- 平均响应时间
- 定时任务执行状态

## 常见问题解答

### Q: 如何处理网址访问超时？

A: 设置 AbortController 和 setTimeout：
```typescript
const controller = new AbortController();
setTimeout(() => controller.abort(), 30000);
```

### Q: 如何支持更多并发访问？

A: 调整 Promise.all() 的并发策略，或使用 pQueue 库。

### Q: 如何实现网址优先级访问？

A: 在 fetchAllUrls() 中添加 ORDER BY 子句排序。

### Q: 如何备份数据库？

A: 使用 Cloudflare D1 的导出功能或定期备份脚本。

## 总结

这个架构设计遵循以下原则：

1. **模块化** - 清晰的职责划分
2. **可维护性** - 易于理解和修改
3. **可扩展性** - 支持新功能添加
4. **性能** - 优化查询和并发
5. **安全性** - 完整的输入验证和错误处理
6. **可靠性** - 完善的错误恢复机制

该架构充分利用 Cloudflare 的优势，提供了一个高效、可靠、易于扩展的解决方案。

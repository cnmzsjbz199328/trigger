# AGENTS.md - 项目开发指南

本文档定义了项目的开发规范、最佳实践和工作流程。所有团队成员必须遵循本指南。

## 目录

1. [核心原则](#核心原则)
2. [项目结构](#项目结构)
3. [代码规范](#代码规范)
4. [命令速查](#命令速查)
5. [开发流程](#开发流程)
6. [代码审查清单](#代码审查清单)

---

## 核心原则

### 1. 单文件代码行数限制 (SLC - Single Line Count)

**规则:** 每个文件不超过 200 行代码

```
✅ 好的做法:
- controllers/ - API 路由处理 (100-150 行)
- services/ - 业务逻辑 (100-150 行)
- utils/ - 工具函数 (50-100 行)
- models/ - 数据模型 (50-100 行)

❌ 不好的做法:
- 单个文件包含路由、业务逻辑、UI、样式 (700+ 行)
```

**计算方式:**
```bash
# 查看文件行数
wc -l src/**/*.ts

# 找出超过限制的文件
find . -name "*.ts" | xargs wc -l | awk '$1 > 200'
```

### 2. 高内聚低耦合 (HCLC - High Cohesion, Low Coupling)

**高内聚:** 同一文件中的代码只处理一个明确的职责

```typescript
❌ 低内聚 - 混合多个职责:
// 同时处理：路由、验证、业务逻辑、数据库操作、HTML生成
export default {
  async fetch(req, env) {
    const pathname = new URL(req.url).pathname;
    // ... 70+ 行路由逻辑
    // ... 80+ 行 API 处理
    // ... 300+ 行 HTML/CSS/JS
  }
}

✅ 高内聚 - 单一职责:
// router.ts - 仅处理路由分发
export async function handleRequest(req, env): Response

// api.ts - 仅处理 API 端点
export async function handleAddUrl(req, env): Response

// assets.ts - 仅处理静态资源
export function getIndexHtml(): string
```

**低耦合:** 模块之间通过清晰的接口通信

```typescript
❌ 高耦合 - 直接依赖内部实现:
class Handler {
  constructor(private db: D1Database) {}
  async handle() {
    const urls = await this.db.prepare(...).all();
    urls.forEach(url => {
      // 直接访问内部属性
      console.log(url._internal_id);
    })
  }
}

✅ 低耦合 - 通过接口通信:
interface UrlEntry {
  id: number;
  url: string;
  schedule_time: string;
}

class UrlDatabase {
  async fetchAll(): Promise<UrlEntry[]> { ... }
}

class Handler {
  constructor(private db: UrlDatabase) {}
  async handle() {
    const urls = await this.db.fetchAll();
    urls.forEach(url => {
      // 仅通过公共接口访问
      console.log(url.id);
    })
  }
}
```

### 3. 模块化设计原则

```
src/
├── index.ts           (主入口, <50 行)
├── router/            (路由层)
│   ├── router.ts      (路由分发)
│   └── types.ts       (路由类型定义)
├── api/               (API 层)
│   ├── handlers.ts    (API 处理函数)
│   └── validators.ts  (输入验证)
├── services/          (业务逻辑层)
│   ├── url.service.ts (URL 服务)
│   └── cron.service.ts(定时任务服务)
├── database/          (数据访问层)
│   └── db.ts          (数据库操作)
├── utils/             (工具层)
│   ├── response.ts    (响应处理)
│   ├── errors.ts      (错误定义)
│   └── helpers.ts     (辅助函数)
└── assets/            (静态资源)
    ├── html.ts        (HTML 模板)
    ├── css.ts         (CSS 样式)
    └── js.ts          (JavaScript 脚本)
```

---

## 项目结构

### 当前问题

| 问题 | 严重程度 | 影响 |
|------|--------|------|
| `src/index.ts` 745 行 | 🔴 严重 | 难以维护、单一职责违反 |
| 混合路由+UI+业务逻辑 | 🔴 严重 | 代码复用性低、测试困难 |
| HTML/CSS/JS 硬编码 | 🟠 中等 | 维护复杂、版本控制困难 |
| 无明确的层级划分 | 🟠 中等 | 开发效率低、容易引入 bug |

### 改进方案

#### 步骤 1: 分离路由层

**创建 `src/router/router.ts` (< 150 行)**
```typescript
// 职责: 处理 HTTP 路由分发
// 依赖: api handlers, services, utils

export async function handleRequest(
  request: Request,
  env: Env
): Promise<Response>
```

**创建 `src/router/types.ts` (< 50 行)**
```typescript
// 职责: 路由相关类型定义

export interface RouteHandler {
  path: RegExp;
  methods: string[];
  handler: (req: Request, env: Env) => Promise<Response>;
}
```

#### 步骤 2: 分离 API 处理层

**创建 `src/api/handlers.ts` (< 180 行)**
```typescript
// 职责: 处理 API 端点逻辑
// 内容: handleAddUrl, handleUpdateUrl 等

export async function handleAddUrl(request: Request, env: Env): Promise<Response>
```

**创建 `src/api/validators.ts` (< 100 行)**
```typescript
// 职责: 输入验证逻辑

export function validateUrl(url: string): boolean
export function validateScheduleTime(time: string): boolean
```

#### 步骤 3: 分离业务逻辑层

**创建 `src/services/url.service.ts` (< 120 行)**
```typescript
// 职责: URL 管理业务逻辑

export class UrlService {
  constructor(private db: UrlDatabase) {}
  async addUrl(url: string, time: string): Promise<void>
  async updateUrl(id: number, ...): Promise<void>
}
```

**创建 `src/services/cron.service.ts` (< 150 行)**
```typescript
// 职责: 定时任务业务逻辑

export class CronService {
  constructor(private db: UrlDatabase) {}
  async executeCronJob(): Promise<void>
}
```

#### 步骤 4: 分离工具层

**创建 `src/utils/response.ts` (< 80 行)**
```typescript
// 职责: 响应处理工具

export function successResponse(data: any): Response
export function errorResponse(message: string, status: number): Response
export function addCorsHeaders(response: Response): Response
```

**创建 `src/utils/helpers.ts` (< 100 行)**
```typescript
// 职责: 通用辅助函数

export function escapeHtml(text: string): string
export function formatDate(date: string): string
```

#### 步骤 5: 分离静态资源

**创建 `src/assets/html.ts` (< 120 行)**
```typescript
// 职责: HTML 模板生成

export function getIndexHtml(): string
```

**创建 `src/assets/css.ts` (< 120 行)**
```typescript
// 职责: CSS 样式字符串

export function getStyleCss(): string
```

**创建 `src/assets/js.ts` (< 120 行)**
```typescript
// 职责: JavaScript 脚本字符串

export function getScriptJs(): string
```

#### 步骤 6: 简化主入口

**改进 `src/index.ts` (< 50 行)**
```typescript
// 职责: 应用入口点，委托给其他模块

import { handleRequest } from './router/router';
import { handleScheduled } from './services/cron.service';
import { Env } from './database/db';

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return handleRequest(request, env);
  },
  async scheduled(controller: ScheduledController, env: Env, ctx: ExecutionContext) {
    return handleScheduled(controller, env, ctx);
  }
};
```

---

## 代码规范

### TypeScript 规范

#### 类型定义

```typescript
// ❌ 不好: 使用 any
function process(data: any): void {}

// ✅ 好: 明确类型定义
interface UrlData {
  url: string;
  schedule_time: string;
}
function process(data: UrlData): void {}
```

#### 接口设计

```typescript
// ❌ 不好: 暴露内部实现
export interface UrlEntry {
  _id?: number;
  _internal_status?: string;
}

// ✅ 好: 清晰的公共接口
export interface UrlEntry {
  id: number;
  url: string;
  schedule_time: string;
  lastStatus: string | null;
  lastAccessed: string | null;
}
```

#### 错误处理

```typescript
// ❌ 不好: 忽略错误
try {
  await db.execute(sql);
} catch (error) {
  // 无错误处理
}

// ✅ 好: 完整的错误处理
try {
  await db.execute(sql);
} catch (error) {
  const message = error instanceof Error ? error.message : 'Unknown error';
  console.error('Database error:', message);
  throw new DatabaseError(message);
}
```

### 命名规范

```typescript
// 常量: UPPER_SNAKE_CASE
export const DEFAULT_TIMEOUT = 30000;
export const API_VERSION = 'v1';

// 函数: camelCase
export function getUserById(id: number): User | null
export async function fetchUrlsFromDatabase(): Promise<Url[]>

// 类: PascalCase
export class UrlDatabase { }
export class UrlService { }

// 接口: PascalCase (I 前缀可选)
export interface UrlEntry { }
export interface IUrlRepository { }

// 变量: camelCase
let currentUser: User;
const maxRetries = 3;
```

### 文件组织规范

```
每个文件顶部的导入顺序:
1. 外部库导入
2. 类型定义导入
3. 内部模块导入
4. 常量定义
5. 代码实现

❌ 坏的导入顺序:
import { doSomething } from './utils';
import { Env } from './db';
import { Request } from '@cloudflare/workers-types';

✅ 好的导入顺序:
import { Request } from '@cloudflare/workers-types';

import type { Env, UrlEntry } from './database/db';
import { UrlDatabase } from './database/db';
import { UrlService } from './services/url.service';
import { errorResponse } from './utils/response';

export const TIMEOUT = 30000;
```

### 注释规范

```typescript
// ❌ 不好: 自释的代码还要注释
// 增加计数器
count++;

// ✅ 好: 注释解释为什么，不是什么
// Increment counter to track retry attempts (max 3 retries)
count++;

// ✅ 好: 使用 JSDoc 记录公共 API
/**
 * 获取指定 ID 的 URL 记录
 * @param id - URL 的唯一标识符
 * @returns URL 记录，如果不存在则返回 null
 * @throws {DatabaseError} 如果数据库查询失败
 */
export async function getUrlById(id: number): Promise<UrlEntry | null>
```

---

## 命令速查

### 开发命令

```bash
# 启动本地开发服务
npm run dev

# 编译 TypeScript
npm run build

# 检查代码行数
find . -name "*.ts" -not -path "./node_modules/*" | xargs wc -l | sort -rn

# 找出超过 200 行的文件
find . -name "*.ts" | xargs wc -l | awk '$1 > 200 && NF > 0'

# 查看特定文件的行数
wc -l src/index.ts workers/api.ts

# 格式化代码
npm run format

# 检查代码质量
npm run lint
```

### 部署命令

```bash
# 部署到 Cloudflare
npm run deploy

# 查看实时日志
wrangler tail

# 执行数据库迁移
wrangler d1 execute trigger-db --file ./migrations/001_create_urls.sql

# 创建新的数据库
wrangler d1 create trigger-db

# 连接到数据库
wrangler d1 shell trigger-db
```

### Git 命令

```bash
# 创建新分支（功能开发）
git checkout -b feature/feature-name

# 创建新分支（bug 修复）
git checkout -b fix/bug-name

# 提交代码（遵循规范）
git commit -m "feat: 添加用户认证功能"
git commit -m "fix: 修复 URL 验证问题"
git commit -m "refactor: 重构数据库操作模块"

# 推送代码
git push origin feature/feature-name

# 创建 Pull Request
# 在 GitHub/GitLab 上创建 PR，关联 issue
```

---

## 开发流程

### 1. 需求分析阶段

```
目标: 明确需求并评估工作量

□ 阅读 AGENTS.md 确保理解规范
□ 阅读相关文档 (doc/user_stories.md, architecture.md)
□ 确认需求范围和验收条件
□ 评估工作量和依赖关系
```

### 2. 设计阶段

```
目标: 设计合理的代码结构

□ 根据 HCLC 原则设计模块
□ 确定各模块职责（< 200 行）
□ 识别模块之间的依赖关系
□ 定义公共接口和数据结构
□ 更新 README 或文档说明变更

示例: 添加新功能时
需要的文件：
- src/api/handlers.ts (新增 handleFeatureX)
- src/services/feature.service.ts (新服务类)
- src/database/db.ts (新增数据库方法)
- src/utils/validators.ts (新增验证函数)

文件行数预算：
- handlers: 15-20 行新增
- service: 50-80 行新增
- db: 20-30 行新增
- validators: 10-20 行新增
总计: < 200 行新增
```

### 3. 实现阶段

```
目标: 高质量地实现设计

□ 创建或修改相关文件
□ 遵循命名规范和代码规范
□ 每个文件控制在 200 行以内
□ 添加适当的注释和 JSDoc
□ 导入顺序：外部库 → 类型 → 内部模块 → 常量 → 代码
□ 完整的错误处理

文件检查清单:
□ 行数 < 200
□ 单一职责
□ 类型完整
□ 导入顺序正确
□ 有 JSDoc 文档
□ 错误处理完善
□ 无 console.log（仅允许 console.error）
```

### 4. 测试阶段

```
目标: 确保代码质量

□ 本地测试 (npm run dev)
□ 检查代码行数 (wc -l)
□ 检查类型错误 (npm run build)
□ 测试新增功能
□ 验证现有功能未损坏
□ 检查性能（如有可能）
```

### 5. 代码审查阶段

```
目标: 质量把关

审查人员检查:
□ 是否遵循本文档规范
□ 代码质量和可读性
□ 测试覆盖率
□ 文档更新
□ 错误处理的完整性
□ 性能和安全性

常见审查意见:
- "这个文件超过了 200 行限制，需要分离"
- "缺少类型定义，请补充"
- "缺少 JSDoc 文档"
- "错误处理不完善"
```

### 6. 部署阶段

```
目标: 安全地部署到生产环境

□ 确保所有测试通过
□ 更新 CHANGELOG
□ 创建 release notes
□ 执行数据库迁移（如有）
□ 部署: npm run deploy
□ 验证生产环境功能
□ 监控日志 (wrangler tail)
```

---

## 代码审查清单

### 每个 PR 审查时检查项

#### 1. 文件结构检查

```
□ 新增文件是否遵循目录结构规范？
□ 文件是否放在了合适的目录？
□ 是否创建了不必要的文件？

示例审查:
❌ PR: src/features/user-auth/handlers.ts (401 行)
✅ PR: src/api/handlers.ts (180 行) + src/services/auth.service.ts (120 行)
```

#### 2. 代码质量检查

```
□ 所有文件行数 < 200？
□ 类型定义完整？
□ JSDoc 文档完整？
□ 错误处理完善？
□ 没有硬编码值？

检查命令:
wc -l src/**/*.ts  # 检查行数
npm run build      # 检查类型错误
```

#### 3. 命名规范检查

```
□ 函数使用 camelCase？
□ 类使用 PascalCase？
□ 常量使用 UPPER_SNAKE_CASE？
□ 文件名使用 kebab-case (utilities.ts, not utilsFile.ts)？

❌ 不好:
export class urlService { }
export const api_timeout = 30000;
export function FetchAllUrls() { }

✅ 好:
export class UrlService { }
export const API_TIMEOUT = 30000;
export function fetchAllUrls() { }
```

#### 4. 模块化检查

```
□ 职责是否单一？
□ 依赖是否通过接口传入？
□ 是否有循环依赖？
□ 是否避免了全局状态？

依赖检查:
import * as everything from './utils'  ❌ 避免

import { specificFunction } from './utils'  ✅ 好
```

#### 5. 文档更新检查

```
□ README 是否需要更新？
□ 新增了公共 API 是否添加了 JSDoc？
□ 架构文档是否需要更新？
□ CHANGELOG 是否需要更新？

不需要更新的情况:
- 仅内部重构
- 仅修复 bug
- 代码不改变公开 API
```

### 审查模板

```markdown
## 代码审查反馈

### ✅ 通过审查

- [x] 文件行数在限制内
- [x] 职责明确
- [x] 错误处理完善
- [x] 文档齐全

### ⚠️ 需要改进

1. 文件 `src/api/handlers.ts` 行数超过 200，建议分离为两个文件
2. 函数 `processData` 缺少 JSDoc 注释
3. 类型定义不完整，`data: any` 需要替换为具体类型

### 建议

- 参考 [src/services/url.service.ts](link) 的模块化设计
- 使用 `UrlEntry` 接口替代 `any`
```

---

## 最佳实践总结

### 按照优先级排列

| 优先级 | 实践 | 检查方式 |
|--------|------|--------|
| P0 🔴 | 每个文件 ≤ 200 行 | `wc -l` |
| P0 🔴 | 单一职责原则 | 代码审查 |
| P0 🔴 | 完整的错误处理 | `grep -c "catch"` |
| P1 🟠 | 完整的类型定义 | `npm run build` |
| P1 🟠 | 模块间低耦合 | 导入语句审查 |
| P2 🟡 | JSDoc 文档 | 代码审查 |
| P2 🟡 | 清晰的命名 | 代码审查 |

### 红线原则

```
以下违规会被要求修复:

1. ❌ 单个文件超过 200 行
   → 必须分离为多个文件

2. ❌ 使用 any 类型
   → 必须定义具体的接口/类型

3. ❌ 没有 try-catch 的 async 操作
   → 必须添加错误处理

4. ❌ 缺少公共 API 的 JSDoc
   → 必须添加文档

5. ❌ 循环依赖
   → 必须重构模块结构
```

---

## 常见问题解答

### Q: 如何判断一个模块是否职责过多？

A: 问自己这些问题：
1. 这个类/文件是否有多个改变的原因？
2. 如果要修改一个功能，是否只需要改这一个文件？
3. 这个类/文件能用一句话简洁地描述它的职责吗？

如果有任何答案是"不"，说明职责需要分离。

### Q: 如何处理跨模块的共享状态？

A: 使用依赖注入，不要使用全局变量：

```typescript
❌ 不好: 全局变量
let globalDb: D1Database;
export function init(db: D1Database) {
  globalDb = db;
}
export function getDb() {
  return globalDb;
}

✅ 好: 依赖注入
export class Service {
  constructor(private db: UrlDatabase) {}
}

// 在主入口注入
const db = new UrlDatabase(env.DB);
const service = new Service(db);
```

### Q: 一个文件接近 200 行，如何确定是否需要分离？

A: 检查内聚度：

```
如果可以找到一个清晰的"切割线"，将相关的代码
分组到一个新文件中，就应该分离。

例如:
- handlers.ts (150 行) 包含了 API 处理和验证
  → 分离为 handlers.ts (API) + validators.ts (验证)

- service.ts (190 行) 包含业务逻辑
  → 保持不变（只是接近限制）

- service.ts (195 行) 包含业务逻辑 + 数据访问
  → 分离为 service.ts (业务) + repository.ts (数据访问)
```

### Q: 如何重构一个巨大的遗留文件？

A:
```
分步骤重构，不要一次全部改:

1. 第一步: 提取 UI 相关代码到 assets/ 目录
   - getIndexHtml() → assets/html.ts
   - getStyleCss() → assets/css.ts
   - getScriptJs() → assets/js.ts

2. 第二步: 提取路由层
   - 路由匹配逻辑 → router/router.ts

3. 第三步: 提取 API 处理层
   - 各个 handler 函数 → api/handlers.ts

4. 第四步: 提取工具函数
   - 共用工具 → utils/ 目录

5. 最后: 简化主入口
   - 仅保留委托调用 → src/index.ts (< 50 行)

每步之间都要测试确保功能不变。
```

---

## 相关资源

- [项目 README](./README.md) - 使用指南
- [架构文档](./doc/architecture.md) - 系统设计
- [用户故事](./doc/user_stories.md) - 需求定义
- [TypeScript 最佳实践](https://www.typescriptlang.org/docs/handbook/)
- [Clean Code 原则](https://en.wikipedia.org/wiki/Code_smell)

---

**最后更新:** 2024-01-15  
**维护者:** 开发团队

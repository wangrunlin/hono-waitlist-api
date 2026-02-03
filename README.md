# Hono Waitlist API

> 通用 Waitlist 收集 API，自动通知到飞书

## 功能

- ✅ 接收 Waitlist 提交（email + product + source + message）
- ✅ 邮箱格式验证
- ✅ 飞书卡片通知
- ✅ CORS 支持（允许任意域名调用）
- ✅ 健康检查端点

## 技术栈

- **框架**: Hono
- **运行时**: Cloudflare Workers
- **语言**: TypeScript

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

编辑 `wrangler.toml`，添加飞书 Webhook URL：

```toml
[vars]
FEISHU_WEBHOOK_URL = "https://open.feishu.cn/open-apis/bot/v2/hook/YOUR_WEBHOOK_TOKEN"
```

### 3. 本地开发

```bash
npm run dev
```

访问 http://localhost:8787

### 4. 部署

**开发环境**:
```bash
npm run deploy
```

**生产环境** (部署到 api.alin.run):
```bash
npm run deploy:prod
```

## API 文档

### POST /waitlist

提交 Waitlist 请求

**请求体**:
```json
{
  "email": "user@example.com",
  "product": "openclaw-watch",
  "source": "twitter",
  "message": "期待这个功能！"
}
```

**字段说明**:
- `email` (必填): 用户邮箱
- `product` (必填): 产品标识（只允许字母、数字、连字符、下划线）
- `source` (可选): 来源渠道
- `message` (可选): 用户留言

**成功响应** (200):
```json
{
  "success": true
}
```

**失败响应** (400/500):
```json
{
  "success": false,
  "error": "错误信息"
}
```

### GET /

健康检查

**响应**:
```json
{
  "service": "Waitlist API",
  "version": "1.0.0",
  "status": "ok",
  "endpoints": {
    "waitlist": "POST /waitlist"
  }
}
```

## 使用示例

### JavaScript/TypeScript

```javascript
const response = await fetch('https://api.alin.run/waitlist', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    email: 'user@example.com',
    product: 'openclaw-watch',
    source: 'landing-page'
  })
})

const data = await response.json()
if (data.success) {
  console.log('已加入 Waitlist！')
}
```

### cURL

```bash
curl -X POST https://api.alin.run/waitlist \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "product": "openclaw-watch",
    "source": "twitter"
  }'
```

## 飞书通知格式

提交成功后，飞书会收到卡片消息：

```
🔔 新用户催更！

产品: openclaw-watch
邮箱: user@example.com
来源: twitter
留言: 期待这个功能！
时间: 2026-02-04 00:30:00
```

## 项目结构

```
hono-waitlist-api/
├── src/
│   ├── index.ts              # Hono app 入口
│   ├── types.ts              # TypeScript 类型定义
│   ├── routes/
│   │   └── waitlist.ts       # Waitlist 路由
│   └── services/
│       ├── feishu.ts         # 飞书通知服务
│       └── validator.ts      # 邮箱验证服务
├── wrangler.toml             # Cloudflare Workers 配置
├── tsconfig.json             # TypeScript 配置
└── package.json
```

## 未来扩展

- [ ] 速率限制（Cloudflare KV）
- [ ] D1 数据库存储
- [ ] 统计 Dashboard
- [ ] 邮件确认（双重确认）
- [ ] 导出功能

---

*创建于: 2026-02-04*

# 测试脚本

## 测试本地开发环境

```bash
# 启动本地开发服务器
npm run dev

# 在另一个终端测试
curl -X POST http://localhost:8787/waitlist \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "product": "openclaw-watch",
    "source": "test",
    "message": "测试消息"
  }'
```

## 测试生产环境

```bash
curl -X POST https://api.alin.run/waitlist \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "product": "openclaw-watch",
    "source": "production-test"
  }'
```

## 健康检查

```bash
# 本地
curl http://localhost:8787/

# 生产
curl https://api.alin.run/
```

## 错误测试

### 缺少必填字段
```bash
curl -X POST http://localhost:8787/waitlist \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com"}'
```

### 邮箱格式错误
```bash
curl -X POST http://localhost:8787/waitlist \
  -H "Content-Type: application/json" \
  -d '{
    "email": "invalid-email",
    "product": "test"
  }'
```

### 产品名格式错误
```bash
curl -X POST http://localhost:8787/waitlist \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "product": "invalid product!"
  }'
```

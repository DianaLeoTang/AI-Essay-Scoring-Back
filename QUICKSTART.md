# 快速开始指南

本指南将帮助您快速启动 AI Essay Scoring Backend 项目。

## 前置要求

- Node.js >= 18.0.0
- PostgreSQL >= 12.0
- Redis >= 6.0
- npm 或 yarn

## 步骤 1: 克隆项目

```bash
cd AI-Essay-Scoring-Back
```

## 步骤 2: 安装依赖

```bash
npm install
```

## 步骤 3: 配置环境变量

创建 `.env` 文件：

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入您的配置信息：

```env
PORT=3000
NODE_ENV=development

JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRES_IN=7d

DB_HOST=localhost
DB_PORT=5432
DB_NAME=essay_scoring
DB_USER=postgres
DB_PASSWORD=your-db-password

REDIS_HOST=localhost
REDIS_PORT=6379

AI_API_KEY=your-openai-api-key
AI_API_URL=https://api.openai.com/v1
AI_MODEL=gpt-4
```

## 步骤 4: 设置数据库

### 创建数据库

```bash
# 使用 psql 连接到 PostgreSQL
psql -U postgres

# 创建数据库
CREATE DATABASE essay_scoring;

# 退出
\q
```

### 运行数据库迁移

```bash
psql -U postgres -d essay_scoring -f database/schema.sql
```

或者使用 psql 直接执行：

```bash
psql -U postgres -d essay_scoring < database/schema.sql
```

## 步骤 5: 启动 Redis

### macOS (使用 Homebrew)

```bash
brew services start redis
```

### Linux

```bash
sudo systemctl start redis
```

### Docker

```bash
docker run -d -p 6379:6379 redis:latest
```

## 步骤 6: 创建日志目录

```bash
mkdir -p logs
```

## 步骤 7: 启动开发服务器

```bash
npm run dev
```

服务器将在 `http://localhost:3000` 启动。

## 步骤 8: 测试 API

### 使用 Postman

1. 导入 `postman_collection.json` 到 Postman
2. 设置环境变量 `base_url` 为 `http://localhost:3000`
3. 测试注册接口：
   - POST `http://localhost:3000/api/auth/register`
   - Body:
     ```json
     {
       "username": "testuser",
       "email": "test@example.com",
       "password": "password123"
     }
     ```
4. 测试登录接口获取 token
5. 使用 token 测试评分接口

### 使用 curl

```bash
# 注册
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123"
  }'

# 登录
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'

# 提交作文（需要替换 YOUR_TOKEN）
curl -X POST http://localhost:3000/api/grading/submit \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "essay": "This is a sample essay about artificial intelligence...",
    "prompt": "Write about AI"
  }'
```

## 健康检查

访问 `http://localhost:3000/health` 应该返回：

```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## 常见问题

### 数据库连接失败

- 确保 PostgreSQL 服务正在运行
- 检查 `.env` 中的数据库配置是否正确
- 确保数据库用户有足够的权限

### Redis 连接失败

- 确保 Redis 服务正在运行
- 检查 Redis 端口是否正确
- 如果使用密码，确保在 `.env` 中配置

### AI 服务错误

- 确保 `AI_API_KEY` 已正确配置
- 检查 API 密钥是否有效
- 确认网络可以访问 OpenAI API

## 下一步

- 查看 [README.md](./README.md) 了解完整功能
- 查看 [DEPLOYMENT.md](./DEPLOYMENT.md) 了解部署指南
- 查看 API 文档了解所有接口详情


# AI Essay Scoring Backend

AI 驱动的作文评分后端 API 服务。

## 功能特性

- 🔐 用户认证和授权（JWT）
- 📝 作文提交和评分
- 🤖 AI 驱动的自动评分
- 📷 OCR 图片文字识别
- 📊 评分结果查询和历史记录
- 🗄️ PostgreSQL 数据库存储
- ⚡ Redis 缓存支持

## 技术栈

- **运行时**: Node.js + TypeScript
- **框架**: Express.js
- **数据库**: PostgreSQL
- **缓存**: Redis
- **认证**: JWT (jsonwebtoken)
- **文件上传**: Multer
- **日志**: Winston
- **AI 服务**: OpenAI API (可配置)
- **OCR 服务**: 可配置的外部 OCR API

## 项目结构

```
AI-Essay-Scoring-Back/
├── src/
│   ├── app.ts                 # 应用入口
│   ├── config/                # 配置文件
│   │   ├── config.ts          # 主配置
│   │   ├── database.ts        # 数据库连接
│   │   └── redis.ts           # Redis 连接
│   ├── controllers/           # 控制器
│   │   ├── auth.controller.ts
│   │   └── grading.controller.ts
│   ├── services/              # 业务逻辑层
│   │   ├── ai.service.ts
│   │   ├── auth.service.ts
│   │   ├── grading.service.ts
│   │   ├── ocr.service.ts
│   │   └── user.service.ts
│   ├── routes/                # 路由定义
│   │   ├── auth.routes.ts
│   │   ├── grading.routes.ts
│   │   └── index.ts
│   ├── middlewares/           # 中间件
│   │   └── auth.middleware.ts
│   ├── utils/                 # 工具函数
│   │   └── logger.ts
│   └── types/                 # TypeScript 类型定义
│       └── index.ts
├── database/
│   └── schema.sql             # 数据库表结构
├── package.json
├── tsconfig.json
└── postman_collection.json    # Postman API 集合
```

## 快速开始

请查看 [QUICKSTART.md](./QUICKSTART.md) 了解快速启动指南。

## API 文档

### 认证接口

- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录

### 评分接口

- `POST /api/grading/submit` - 提交作文进行评分
- `GET /api/grading/result/:id` - 获取评分结果
- `GET /api/grading/essays` - 获取用户的作文列表

### 健康检查

- `GET /health` - 服务健康状态

## 环境变量

创建 `.env` 文件并配置以下变量：

```env
# 服务器配置
PORT=3000
NODE_ENV=development

# JWT 配置
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=7d

# 数据库配置
DB_HOST=localhost
DB_PORT=5432
DB_NAME=essay_scoring
DB_USER=postgres
DB_PASSWORD=postgres

# Redis 配置
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# AI 服务配置
AI_API_KEY=your-openai-api-key
AI_API_URL=https://api.openai.com/v1
AI_MODEL=gpt-4

# OCR 服务配置（可选）
OCR_API_KEY=your-ocr-api-key
OCR_API_URL=https://api.ocr-service.com

# 文件上传配置
MAX_FILE_SIZE=10485760
```

## 开发

```bash
# 安装依赖
npm install

# 开发模式运行
npm run dev

# 构建项目
npm run build

# 生产模式运行
npm start
```

## 部署

请查看 [DEPLOYMENT.md](./DEPLOYMENT.md) 了解部署指南。

## 许可证

MIT


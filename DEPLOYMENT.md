# 部署指南

本文档介绍如何将 AI Essay Scoring Backend 部署到生产环境。

## 部署选项

### 1. Docker 部署（推荐）

#### 创建 Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

#### 创建 docker-compose.yml

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DB_HOST=postgres
      - REDIS_HOST=redis
    env_file:
      - .env
    depends_on:
      - postgres
      - redis
    restart: unless-stopped

  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: essay_scoring
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./database/schema.sql:/docker-entrypoint-initdb.d/schema.sql
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    restart: unless-stopped

volumes:
  postgres_data:
```

#### 部署步骤

```bash
# 构建和启动
docker-compose up -d

# 查看日志
docker-compose logs -f app

# 停止服务
docker-compose down
```

### 2. 传统服务器部署

#### 服务器要求

- Ubuntu 20.04+ / CentOS 7+
- Node.js 18+
- PostgreSQL 12+
- Redis 6+
- Nginx (可选，用于反向代理)

#### 部署步骤

1. **安装 Node.js**

```bash
# 使用 nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 18
nvm use 18
```

2. **克隆项目**

```bash
cd /var/www
git clone <your-repo-url> AI-Essay-Scoring-Back
cd AI-Essay-Scoring-Back
```

3. **安装依赖**

```bash
npm ci --only=production
```

4. **构建项目**

```bash
npm run build
```

5. **配置环境变量**

```bash
cp .env.example .env
nano .env  # 编辑配置
```

6. **设置数据库**

```bash
# 创建数据库
sudo -u postgres createdb essay_scoring

# 运行迁移
sudo -u postgres psql -d essay_scoring -f database/schema.sql
```

7. **使用 PM2 管理进程**

```bash
# 安装 PM2
npm install -g pm2

# 启动应用
pm2 start dist/app.js --name essay-scoring-api

# 设置开机自启
pm2 startup
pm2 save
```

8. **配置 Nginx 反向代理**

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 3. 云平台部署

#### Heroku

```bash
# 安装 Heroku CLI
heroku login

# 创建应用
heroku create your-app-name

# 添加 PostgreSQL 插件
heroku addons:create heroku-postgresql:hobby-dev

# 添加 Redis 插件
heroku addons:create heroku-redis:hobby-dev

# 设置环境变量
heroku config:set JWT_SECRET=your-secret
heroku config:set AI_API_KEY=your-key

# 部署
git push heroku main

# 运行数据库迁移
heroku run psql $DATABASE_URL -f database/schema.sql
```

#### AWS Elastic Beanstalk

1. 创建 `Procfile`:
```
web: npm start
```

2. 使用 EB CLI 部署:
```bash
eb init
eb create production
eb deploy
```

#### Google Cloud Run

```bash
# 构建镜像
gcloud builds submit --tag gcr.io/PROJECT_ID/essay-scoring-api

# 部署
gcloud run deploy essay-scoring-api \
  --image gcr.io/PROJECT_ID/essay-scoring-api \
  --platform managed \
  --region us-central1
```

## 环境变量配置

生产环境必须配置以下变量：

```env
NODE_ENV=production
PORT=3000

# 使用强随机密钥
JWT_SECRET=<generate-strong-random-secret>
JWT_EXPIRES_IN=7d

# 数据库配置
DB_HOST=<your-db-host>
DB_PORT=5432
DB_NAME=essay_scoring
DB_USER=<db-user>
DB_PASSWORD=<strong-password>

# Redis 配置
REDIS_HOST=<your-redis-host>
REDIS_PORT=6379
REDIS_PASSWORD=<redis-password>

# AI 服务
AI_API_KEY=<your-api-key>
AI_API_URL=https://api.openai.com/v1
AI_MODEL=gpt-4

# OCR 服务（可选）
OCR_API_KEY=<ocr-api-key>
OCR_API_URL=<ocr-api-url>
```

## 安全建议

1. **使用 HTTPS**: 配置 SSL/TLS 证书
2. **环境变量安全**: 不要将 `.env` 文件提交到版本控制
3. **数据库安全**: 
   - 使用强密码
   - 限制数据库访问 IP
   - 定期备份
4. **API 密钥**: 定期轮换 API 密钥
5. **日志管理**: 配置日志轮转，避免磁盘空间不足
6. **防火墙**: 只开放必要的端口
7. **依赖更新**: 定期更新依赖包，修复安全漏洞

## 监控和日志

### 日志位置

- 应用日志: `logs/combined.log`
- 错误日志: `logs/error.log`

### 监控建议

- 使用 PM2 监控（本地部署）
- 集成 Sentry 进行错误追踪
- 使用 New Relic 或 Datadog 进行性能监控
- 设置健康检查端点监控

### 日志轮转

使用 `logrotate` 配置日志轮转：

```
/var/www/AI-Essay-Scoring-Back/logs/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 www-data www-data
    sharedscripts
}
```

## 性能优化

1. **启用 Redis 缓存**: 缓存频繁查询的数据
2. **数据库索引**: 确保关键字段已建立索引
3. **连接池**: 调整数据库连接池大小
4. **负载均衡**: 使用多实例部署
5. **CDN**: 静态资源使用 CDN

## 备份策略

1. **数据库备份**: 每日自动备份
2. **配置文件备份**: 备份 `.env` 文件
3. **代码备份**: 使用 Git 版本控制

## 故障排查

### 查看日志

```bash
# PM2 日志
pm2 logs essay-scoring-api

# Docker 日志
docker-compose logs -f app

# 应用日志
tail -f logs/combined.log
tail -f logs/error.log
```

### 常见问题

1. **内存不足**: 增加服务器内存或优化代码
2. **数据库连接超时**: 检查数据库配置和网络
3. **Redis 连接失败**: 检查 Redis 服务状态

## 回滚策略

```bash
# Git 回滚
git checkout <previous-commit>
npm run build
pm2 restart essay-scoring-api

# Docker 回滚
docker-compose down
docker-compose up -d
```


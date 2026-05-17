# AI 命理网页应用

## 项目说明

本项目是一个面向年轻人的 AI 命理网页应用，支持多种传统命理测算模块，提供娱乐性的命理解读服务。

### 已实现功能

1. **7种命理模块**：梅花易数、四柱八字、六爻占卜、紫微斗数、奇门遁甲、姓名解析、生辰推算
2. **智能追问流程**：支持返回、暂停、修改已填信息
3. **结构化解读**：按"核心结果 → 详细解析 → 个性化建议"顺序展示
4. **结果答疑**：支持围绕当前解读继续追问
5. **合规提示**：首屏隐私提示、顶部/底部合规提示、退出即清除前端暂态信息
6. **移动端优先**：中国风界面与轻量动效

项目不使用冷门第三方插件，不使用废弃 API，不包含任何硬编码凭证。

## 技术方案

1. **前端**：原生 HTML + CSS + ES Module JavaScript
2. **后端**：Node.js 原生 `http` 服务，不依赖额外安装包
3. **AI 接入**：使用 DeepSeek API 进行命理推演；需配置 API Key 才能正常使用
4. **隐私策略**：前端不使用 `localStorage` 持久化草稿，页面离开时主动清理前端暂态信息；已生成的测算记录会匿名保存到 Supabase

## 功能模块

| 模块 | 描述 | 图标 |
|------|------|------|
| 梅花易数 | 基于时间和问题起卦，快速判断事情吉凶 | 🌸 |
| 四柱八字 | 根据出生年月日时排盘，分析人生格局 | 📅 |
| 六爻占卜 | 通过六爻卦象，预测具体事项发展 | 🔮 |
| 紫微斗数 | 根据生辰排盘，分析十四主星与四化飞星 | ⭐ |
| 奇门遁甲 | 古代兵家秘术，用于决策与趋吉避凶 | 🏯 |
| 姓名解析 | 分析姓名笔画数理与五行配置 | ✍️ |
| 生辰推算 | 根据年龄与生肖，推算本命年与流年运势 | 🎂 |

## 文件清单

### 根目录

1. `package.json`
   - 作用：定义项目名称、模块类型与启动脚本

2. `server.js`
   - 作用：项目启动入口，负责读取配置并启动 HTTP 服务

3. `.env.example`
   - 作用：提供 AI 接口与端口配置示例，不包含真实凭证

4. `README.md`
   - 作用：说明项目结构、运行步骤和实现范围

### 后端目录 `src`

1. `src/app.js`
   - 作用：统一处理静态资源访问与 API 路由分发

2. `src/config/env.js`
   - 作用：读取 `.env` 配置并生成服务端运行参数

3. `src/controllers/fortune-controller.js`
   - 作用：承接追问、解读、答疑三个接口请求

4. `src/services/fortune-service.js`
   - 作用：编排追问逻辑、调用 DeepSeek AI 进行命理推演和结果答疑

5. `src/services/openai-service.js`
   - 作用：封装 DeepSeek API 的结构化输出调用

6. `src/services/local-fortune-service.js`
   - 作用：本地演示版解读与答疑结果（当前版本不使用）

7. `src/services/bazi-service.js`
   - 作用：四柱八字算法模块（当前版本不使用，AI 直接进行推演）

8. `src/services/liuyao-service.js`
   - 作用：六爻占卜算法模块（当前版本不使用，AI 直接进行推演）

9. `src/services/ziwei-service.js`
   - 作用：紫微斗数算法模块（当前版本不使用，AI 直接进行推演）

10. `src/services/qimen-service.js`
    - 作用：奇门遁甲算法模块（当前版本不使用，AI 直接进行推演）

11. `src/services/name-service.js`
    - 作用：姓名解析算法模块（当前版本不使用，AI 直接进行推演）

12. `src/services/age-service.js`
    - 作用：生辰年龄推算模块（当前版本不使用，AI 直接进行推演）

13. `src/templates/question-flow.js`
    - 作用：集中维护追问字段、题目顺序、进度计算与摘要整理

14. `src/templates/system-prompts.js`
    - 作用：集中维护 AI 提问润色、命理解读和结果答疑的提示词与 JSON Schema

15. `src/utils/http.js`
    - 作用：封装 JSON 请求体读取和统一响应格式

16. `src/utils/static.js`
    - 作用：处理静态资源分发与单页应用入口回退

### 前端目录 `public`

1. `public/index.html`
   - 作用：前端入口页面，挂载单页应用并引入样式与脚本

2. `public/styles/variables.css`
   - 作用：统一定义中国风配色、字体、间距、阴影和圆角变量

3. `public/styles/base.css`
   - 作用：处理全局布局、基础排版与整体背景氛围

4. `public/styles/components.css`
   - 作用：定义卡片、按钮、表单、结果面板、消息区等可复用组件样式

5. `public/styles/animations.css`
   - 作用：定义页面进入动效、八卦加载动效和祥云浮动效果

6. `public/scripts/main.js`
   - 作用：前端启动入口，负责事件绑定、接口调度和页面状态切换

7. `public/scripts/services/api-service.js`
   - 作用：统一封装前端访问后端接口的请求方法

8. `public/scripts/modules/state-manager.js`
   - 作用：集中维护前端状态，包括当前视图、追问草稿、结果答疑消息等

9. `public/scripts/modules/renderers.js`
   - 作用：根据状态渲染首页、追问页、结果页、加载页和隐私弹窗

10. `public/scripts/modules/question-metadata.js`
    - 作用：维护前端展示用的追问字段顺序和摘要映射

11. `public/scripts/utils/dom.js`
    - 作用：封装 HTML 转义、文本格式化和表单取值方法

## 运行步骤

### 环境要求

- Node.js >= 18.x（推荐 20.x LTS）
- Windows / macOS / Linux

### 方式一：直接运行

1. 确保本机已安装 Node.js 18 或更高版本
2. 进入项目目录：
   ```bash
   cd d:\codexproject
   ```
3. 如需启用真实 AI，把 `.env.example` 复制为 `.env`，并填写 `DEEPSEEK_API_KEY`
4. 运行：
   ```bash
   node server.js
   ```
5. 浏览器打开：`http://localhost:3000`

### 方式二：使用 npm 脚本运行

```bash
# 开发模式（支持热更新）
npm run dev

# 或生产模式
npm start
```

### 方式三：部署到公网

#### 方法 1：使用 PM2 进程管理

```bash
# 安装 PM2
npm install -g pm2

# 启动应用（后台运行）
pm2 start server.js --name ai-fortune

# 查看运行状态
pm2 status

# 查看日志
pm2 logs ai-fortune

# 设置开机自启
pm2 startup
pm2 save
```

#### 方法 2：使用 Nginx 反向代理

1. 安装 Nginx
2. 配置 Nginx（示例配置）：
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
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```
3. 重启 Nginx：
   ```bash
   sudo systemctl restart nginx
   ```

#### 方法 3：使用 Docker 部署

1. 创建 `Dockerfile`：
   ```dockerfile
   FROM node:20-alpine
   WORKDIR /app
   COPY package*.json ./
   RUN npm ci --only=production
   COPY . .
   EXPOSE 3000
   CMD ["node", "server.js"]
   ```

2. 构建并运行：
   ```bash
   # 构建镜像
   docker build -t ai-fortune .

   # 运行容器
   docker run -d -p 3000:3000 --name ai-fortune ai-fortune
   ```

#### 方法 4：部署到云服务器（阿里云/腾讯云/华为云）

1. 购买云服务器（推荐配置：2核4G内存以上）
2. 登录服务器，安装 Node.js
3. 上传项目代码到服务器
4. 配置环境变量（`.env` 文件）
5. 使用 PM2 启动应用
6. 配置安全组，开放 80/443 端口
7. （可选）申请 SSL 证书，配置 HTTPS

#### 部署注意事项

1. **环境变量配置**：确保 `.env` 文件中的 `DEEPSEEK_API_KEY` 正确配置
2. **端口配置**：确保服务器防火墙开放相应端口（默认 3000）
3. **日志管理**：建议配置日志轮转，避免日志文件过大
4. **HTTPS**：生产环境建议配置 HTTPS，可使用 Let's Encrypt 免费证书
5. **安全加固**：
   - 使用非 root 用户运行应用
   - 限制 API 调用频率
   - 定期更新 Node.js 版本

## 环境变量说明

1. `PORT`
   - 作用：本地服务端口，默认 `3000`

2. `DEEPSEEK_API_KEY`
   - 作用：DeepSeek API Key，必须配置此 Key 才能使用命理推演功能

3. `DEEPSEEK_MODEL`
   - 作用：DeepSeek 模型名称，默认 `deepseek-chat`

4. `ENABLE_LOCAL_FALLBACK`
   - 作用：当未配置真实模型或接口异常时，是否允许自动回退到本地演示逻辑，默认 `true`

## 工作流程

1. **选择命理模块** → 2. **回答追问问题** → 3. **查看解读结果** → 4. **继续追问答疑**

## 已完成验收

1. ✅ 本地首页可正常打开
2. ✅ 隐私提示可正常展示与关闭
3. ✅ 所有命理模块追问流程可完整走通
4. ✅ 解读结果页可正常生成并展示核心结果、解析、建议
5. ✅ 结果答疑可继续追问并返回回答
6. ✅ 移动端适配良好
#   a i -  
 
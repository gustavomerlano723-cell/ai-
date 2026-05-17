/**
 * 文件名称：server.js
 * 文件作用：项目启动入口，负责读取环境变量并启动 HTTP 服务。
 */

import http from 'node:http';
import { createRequestHandler } from './src/app.js';
import { getServerConfig, loadEnvConfig } from './src/config/env.js';

// 先读取根目录下的环境变量配置。
loadEnvConfig();

// 统一生成服务端配置。
const serverConfig = getServerConfig();
const server = http.createServer(createRequestHandler(serverConfig));

// 启动服务并输出本地访问地址。
server.listen(serverConfig.port, () => {
  console.log(`AI 命理网页应用已启动：http://localhost:${serverConfig.port}`);
});

// 优雅关闭服务，避免开发时残留端口。
process.on('SIGINT', () => {
  server.close(() => {
    console.log('服务已停止。');
    process.exit(0);
  });
});

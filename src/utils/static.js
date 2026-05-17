/**
 * 文件名称：src/utils/static.js
 * 文件作用：负责静态资源分发与单页应用入口回退。
 */

import fs from 'node:fs/promises';
import path from 'node:path';

// 常见文件类型映射，保证浏览器按正确 MIME 类型解析资源。
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

/**
 * 将请求路径安全地解析为绝对路径，避免目录穿越。
 * @param {string} publicDir 静态资源根目录
 * @param {string} requestPath 浏览器请求路径
 * @returns {string}
 */
function resolveSafePath(publicDir, requestPath) {
  const decodedPath = decodeURIComponent(requestPath);
  const normalizedPath = path.normalize(decodedPath).replace(/^([/\\])+/u, '');
  const absolutePath = path.resolve(publicDir, normalizedPath);

  if (!absolutePath.toLowerCase().startsWith(publicDir.toLowerCase())) {
    throw new Error('非法资源路径。');
  }

  return absolutePath;
}

/**
 * 输出单个静态文件。
 * @param {import('node:http').ServerResponse} res HTTP 响应对象
 * @param {string} filePath 资源绝对路径
 */
async function sendFile(res, filePath) {
  const extension = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[extension] || 'application/octet-stream';
  const fileBuffer = await fs.readFile(filePath);

  res.writeHead(200, {
    'Content-Type': contentType,
    'Cache-Control': 'no-store, max-age=0',
    Pragma: 'no-cache',
    Expires: '0'
  });
  res.end(fileBuffer);
}

/**
 * 处理静态资源请求。
 * @param {import('node:http').ServerResponse} res HTTP 响应对象
 * @param {string} pathname 浏览器请求路径
 * @param {string} publicDir 静态资源根目录
 * @returns {Promise<boolean>}
 */
export async function serveStaticAsset(res, pathname, publicDir) {
  const targetPath = pathname === '/' ? '/index.html' : pathname;

  try {
    const filePath = resolveSafePath(publicDir, targetPath);
    const stat = await fs.stat(filePath);

    if (stat.isDirectory()) {
      const indexFilePath = path.join(filePath, 'index.html');
      await sendFile(res, indexFilePath);
      return true;
    }

    await sendFile(res, filePath);
    return true;
  } catch (error) {
    // 单页应用的前端路由没有文件后缀时，统一回退到 index.html。
    if (!path.extname(targetPath)) {
      const fallbackPath = path.join(publicDir, 'index.html');
      await sendFile(res, fallbackPath);
      return true;
    }

    return false;
  }
}

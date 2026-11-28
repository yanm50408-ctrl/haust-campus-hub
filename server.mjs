import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.join(__dirname, 'dist');
const uploadsDir = path.join(__dirname, 'data', 'uploads');
const port = Number(process.env.PORT || 3000);
const MAX_UPLOAD_BYTES = 30 * 1024 * 1024; // 单个 PDF 最大 30MB

fs.mkdirSync(uploadsDir, { recursive: true });

// 兼容 Node 20 (编译后的 dist/forum.js) 与 Node 24+ (直接运行 forum.ts)
const compiledForumPath = path.join(__dirname, 'netlify', 'functions', 'dist', 'forum.js');
const forumModule = fs.existsSync(compiledForumPath)
  ? await import('./netlify/functions/dist/forum.js')
  : await import('./netlify/functions/forum.ts');
const forumHandler = forumModule.default;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

function readRequestBody(req, maxBytes = 10 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    let exceeded = false;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        exceeded = true;
        req.destroy();
        reject(Object.assign(new Error('FILE_TOO_LARGE'), { code: 'FILE_TOO_LARGE' }));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (!exceeded) resolve(Buffer.concat(chunks));
    });
    req.on('error', (err) => {
      if (!exceeded) reject(err);
    });
  });
}

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const method = (req.method || 'GET').toUpperCase();

  // 0. 成员上传 PDF 文件接口：POST /api/upload
  if (reqUrl.pathname === '/api/upload') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-File-Name, X-User-Id');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');

    if (method === 'OPTIONS') {
      res.statusCode = 204;
      res.end();
      return;
    }

    if (method !== 'POST') {
      res.statusCode = 405;
      res.end(JSON.stringify({ success: false, error: '仅支持 POST 上传' }));
      return;
    }

    const userId = String(req.headers['x-user-id'] || '').trim();
    if (!userId || userId.toLowerCase() === 'guest' || userId.toLowerCase().startsWith('guest_')) {
      res.statusCode = 401;
      res.end(JSON.stringify({ success: false, error: '请先登录后再上传 PDF 文件' }));
      return;
    }

    let originalName = '学习资料.pdf';
    try {
      const rawHeaderName = String(req.headers['x-file-name'] || '');
      if (rawHeaderName) originalName = decodeURIComponent(rawHeaderName).trim() || originalName;
    } catch {
      // keep default
    }

    try {
      const buf = await readRequestBody(req, MAX_UPLOAD_BYTES);
      if (!buf || buf.length < 5) {
        res.statusCode = 400;
        res.end(JSON.stringify({ success: false, error: '上传的文件内容为空' }));
        return;
      }

      // 校验 PDF 文件魔数 (%PDF)
      const headerMagic = buf.subarray(0, 4).toString('ascii');
      if (headerMagic !== '%PDF') {
        res.statusCode = 400;
        res.end(JSON.stringify({ success: false, error: '仅支持上传有效的 PDF 格式文件' }));
        return;
      }

      const storedName = `pdf-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.pdf`;
      const destPath = path.join(uploadsDir, storedName);
      fs.writeFileSync(destPath, buf);

      res.statusCode = 201;
      res.end(
        JSON.stringify({
          success: true,
          url: `/uploads/${storedName}`,
          fileName: originalName,
          fileSize: formatFileSize(buf.length),
          sizeBytes: buf.length,
        })
      );
    } catch (err) {
      if (err && err.code === 'FILE_TOO_LARGE') {
        res.statusCode = 413;
        res.end(JSON.stringify({ success: false, error: 'PDF 文件大小不能超过 30 MB' }));
      } else {
        res.statusCode = 500;
        res.end(JSON.stringify({ success: false, error: err?.message || '上传保存失败' }));
      }
    }
    return;
  }

  // 0.5 已上传 PDF 静态下载服务：GET /uploads/<filename>
  if (reqUrl.pathname.startsWith('/uploads/')) {
    const fileName = path.basename(decodeURIComponent(reqUrl.pathname));
    if (!fileName || !fileName.toLowerCase().endsWith('.pdf')) {
      res.statusCode = 403;
      res.end('Forbidden');
      return;
    }
    const filePath = path.normalize(path.join(uploadsDir, fileName));
    if (!filePath.startsWith(uploadsDir) || !fs.existsSync(filePath)) {
      res.statusCode = 404;
      res.end('Not Found');
      return;
    }
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    fs.createReadStream(filePath).pipe(res);
    return;
  }

  // 1. 转发 /api/forum 与 /.netlify/functions/forum 到 forum.ts 处理器
  if (
    reqUrl.pathname === '/api/forum' ||
    reqUrl.pathname === '/.netlify/functions/forum'
  ) {
    try {
      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers)) {
        if (typeof v === 'string') headers.set(k, v);
        else if (Array.isArray(v)) headers.set(k, v.join(', '));
      }
      const body = method === 'GET' || method === 'HEAD' ? undefined : await readRequestBody(req);
      const webReq = new Request(reqUrl.toString(), {
        method,
        headers,
        body: body && body.length > 0 ? body : undefined,
      });
      const webRes = await forumHandler(webReq);
      res.statusCode = webRes.status;
      webRes.headers.forEach((value, key) => {
        res.setHeader(key, value);
      });
      const resBuf = Buffer.from(await webRes.arrayBuffer());
      res.end(resBuf);
    } catch (err) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ success: false, error: err?.message || 'Internal Server Error' }));
    }
    return;
  }

  // 2. 静态资源服务（dist 目录）
  let safePath = decodeURIComponent(reqUrl.pathname);
  if (safePath === '/') safePath = '/index.html';
  const targetPath = path.normalize(path.join(distDir, safePath));

  // 防止路径穿越
  if (!targetPath.startsWith(distDir)) {
    res.statusCode = 403;
    res.end('Forbidden');
    return;
  }

  let fileToServe = targetPath;
  if (!fs.existsSync(fileToServe) || fs.statSync(fileToServe).isDirectory()) {
    // SPA 回退到 index.html（非静态扩展名请求）
    fileToServe = path.join(distDir, 'index.html');
  }

  try {
    const ext = path.extname(fileToServe).toLowerCase();
    res.statusCode = 200;
    res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
    fs.createReadStream(fileToServe).pipe(res);
  } catch {
    res.statusCode = 404;
    res.end('Not Found');
  }
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Server listening on http://0.0.0.0:${port}`);
});

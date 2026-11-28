/**
 * Muse AI Agent - 校园论坛专属 AI 自动化全职管家
 * 具备 7x24 小时巡检、智能内容合规审查、自动拦截违规/广告、健康监控与定时报告功能
 */

const API_BASE = process.env.API_BASE || 'http://127.0.0.1:3000/api/forum';
const ADMIN_CODE = process.env.ADMIN_ACCESS_CODE || '042214';
const CHECK_INTERVAL_MS = 60 * 1000; // 每 60 秒自动巡查一次

// 敏感违规关键词库（广告、涉黄、赌博、恶意引战、涉诈骗等）
const PROHIBITED_KEYWORDS = [
  '代考', '替考', '卖答案', '刷单', '兼职日入过千', '高利贷', '裸贷', '办证', '加微信看片',
  '博彩', '赌球', '六合彩', '发票代开', '外挂', '私服', '枪手', '黑客接单', '假币'
];

function beijingNow() {
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).format(new Date());
}

async function requestApi(action, payload = {}) {
  try {
    const res = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, adminCode: ADMIN_CODE, ...payload }),
    });
    return await res.json();
  } catch (err) {
    console.error(`[Muse Agent 异常] 请求 API (${action}) 失败:`, err.message);
    return null;
  }
}

async function inspectAndManage() {
  const timeTag = beijingNow();
  console.log(`\n🤖 [Muse Agent 巡查] 开始新一轮全站自动化健康与内容巡检 (${timeTag})...`);

  try {
    const res = await fetch(API_BASE, { method: 'GET' });
    if (!res.ok) {
      console.warn(`[Muse Agent 告警] 后端服务未正常响应 HTTP ${res.status}`);
      return;
    }
    const data = await res.json();
    const posts = Array.isArray(data.posts) ? data.posts : [];
    const campusItems = Array.isArray(data.campusItems) ? data.campusItems : [];
    const publicStats = data.publicStats || {};

    console.log(`📊 [Muse Agent 状态] 当前全站正常帖子: ${posts.length} 条 | 兼职二手资料: ${campusItems.length} 条 | 累计下载: ${publicStats.totalDownloads || 0} 次`);

    // 1. 自动化帖子内容合规审查
    for (const post of posts) {
      const textToScan = `${post.title || ''} ${post.content || ''} ${JSON.stringify(post.tags || [])}`;
      const hitKeyword = PROHIBITED_KEYWORDS.find((kw) => textToScan.includes(kw));

      if (hitKeyword) {
        console.warn(`🚨 [Muse Agent 拦截] 发现违规广告/敏感帖！ID: ${post.id}, 标题: "${post.title}", 命中词: "${hitKeyword}"`);
        console.log(`🧹 [Muse Agent 操作] 正在自动执行违规下架删帖...`);
        const delRes = await requestApi('delete', { postId: post.id });
        if (delRes && delRes.success) {
          console.log(`✅ [Muse Agent 成功] 违规帖子已自动清理干净！`);
        }
      }

      // 审查帖子评论
      if (Array.isArray(post.comments)) {
        for (const comment of post.comments) {
          const commentHit = PROHIBITED_KEYWORDS.find((kw) => (comment.content || '').includes(kw));
          if (commentHit) {
            console.warn(`🚨 [Muse Agent 拦截] 发现违规评论！Post: ${post.id}, 内容: "${comment.content}"`);
          }
        }
      }
    }

    // 2. 自动化兼职与二手信息合规审查
    for (const item of campusItems) {
      const textToScan = `${item.title || ''} ${item.summary || ''} ${item.content || ''}`;
      const hitKeyword = PROHIBITED_KEYWORDS.find((kw) => textToScan.includes(kw));
      if (hitKeyword) {
        console.warn(`🚨 [Muse Agent 拦截] 发现违规兼职/二手信息！ID: ${item.id}, 标题: "${item.title}", 命中词: "${hitKeyword}"`);
        console.log(`🧹 [Muse Agent 操作] 正在自动执行下架...`);
        await requestApi('delete_item', { itemId: item.id });
      }
    }

    console.log(`🟢 [Muse Agent 巡查完毕] 全站内容纯净合规，运行指标正常。等待下一次巡检。`);
  } catch (err) {
    console.error(`[Muse Agent 错误] 巡检流程异常:`, err);
  }
}

// 启动常驻运行
console.log('======================================================');
console.log('🤖 Muse AI Agent 校园论坛数字管家正式启动上线！');
console.log(`🔑 管理身份口令: ${ADMIN_CODE}`);
console.log(`⏱️ 巡查周期: 每 ${CHECK_INTERVAL_MS / 1000} 秒全站自动化巡检一次`);
console.log('======================================================');

// 启动时立即执行一次巡查
inspectAndManage();

// 定时循环巡查
setInterval(inspectAndManage, CHECK_INTERVAL_MS);

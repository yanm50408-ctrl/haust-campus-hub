import { getStore } from '@netlify/blobs';
import { FORUM_SEED_POSTS } from '../../src/data/forumSeed.ts';
import type { ForumComment, ForumPost } from '../../src/types/campus.ts';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function cloneSeedPosts(): ForumPost[] {
  return FORUM_SEED_POSTS.map((p) => ({
    ...p,
    tags: [...p.tags],
    comments: p.comments.map((c) => ({ ...c })),
  }));
}

function formatBeijingTime(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value || '00';
  const hour = get('hour') === '24' ? '00' : get('hour');
  return `${get('year')}-${get('month')}-${get('day')} ${hour}:${get('minute')}`;
}

// 内存回退缓存（仅用于无 Netlify Blobs 环境下的本地函数运行）
let inMemoryPosts: ForumPost[] = cloneSeedPosts();

const SEED_VERSION = 'v3_real_campus_posts';

async function getLivePosts(): Promise<{ posts: ForumPost[]; source: 'blobs' | 'memory' }> {
  try {
    const store = getStore({ name: 'haust_forum_store', consistency: 'strong' });
    const saved = await store.get('posts', { type: 'json' });
    if (Array.isArray(saved)) {
      const seedVersion = await store.get('seed_version', { type: 'text' });
      if (seedVersion !== SEED_VERSION) {
        const seedById = new Map(cloneSeedPosts().map((p) => [p.id, p]));
        const migrated = (saved as ForumPost[]).map((existing) => {
          const seedPost = seedById.get(existing.id);
          if (!seedPost) {
            return existing;
          }
          const existingComments = Array.isArray(existing.comments) ? existing.comments : [];
          const seedCommentIds = new Set(seedPost.comments.map((c) => c.id));
          const extraComments = existingComments
            .filter((c) => !seedCommentIds.has(c.id))
            .map((c) => ({ ...c, likes: typeof c.likes === 'number' ? c.likes : 0 }));
          return {
            ...seedPost,
            views: Math.max(seedPost.views, existing.views || 0),
            likes: Math.max(seedPost.likes, existing.likes || 0),
            comments: [...seedPost.comments, ...extraComments],
          };
        });
        await store.setJSON('posts', migrated);
        await store.set('seed_version', SEED_VERSION);
        inMemoryPosts = migrated;
        return { posts: migrated, source: 'blobs' };
      }
      return { posts: saved as ForumPost[], source: 'blobs' };
    }
    // 仅当 Blob 为 null / undefined（首次初始化）时写入种子帖
    const seed = cloneSeedPosts();
    await store.setJSON('posts', seed);
    await store.set('seed_version', SEED_VERSION);
    return { posts: seed, source: 'blobs' };
  } catch (err) {
    console.warn('Netlify Blobs inaccessible, fallback to memory:', err);
    return { posts: inMemoryPosts, source: 'memory' };
  }
}

async function saveLivePosts(posts: ForumPost[]): Promise<'blobs' | 'memory'> {
  inMemoryPosts = posts;
  try {
    const store = getStore({ name: 'haust_forum_store', consistency: 'strong' });
    await store.setJSON('posts', posts);
    return 'blobs';
  } catch (err) {
    console.warn('Failed to save to Netlify Blobs:', err);
    return 'memory';
  }
}

export default async (req: Request) => {
  const responseHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store, no-cache, must-revalidate',
  };

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: responseHeaders });
  }

  try {
    if (req.method === 'GET') {
      const { posts, source } = await getLivePosts();
      return new Response(
        JSON.stringify({
          success: true,
          count: posts.length,
          data: posts,
          posts,
          source,
        }),
        { status: 200, headers: responseHeaders }
      );
    }

    if (req.method === 'DELETE') {
      const url = new URL(req.url);
      let postId = (url.searchParams.get('postId') || '').trim();
      if (!postId) {
        const rawDeleteBody = await req.json().catch(() => null);
        if (isPlainObject(rawDeleteBody) && isNonEmptyString(rawDeleteBody.postId)) {
          postId = rawDeleteBody.postId.trim();
        }
      }
      if (!postId) {
        return new Response(
          JSON.stringify({ success: false, error: '缺少 postId 参数', message: '缺少 postId 参数' }),
          { status: 400, headers: responseHeaders }
        );
      }
      const { posts } = await getLivePosts();
      const filtered = posts.filter((p) => p.id !== postId);
      const source = await saveLivePosts(filtered);
      return new Response(
        JSON.stringify({ success: true, count: filtered.length, posts: filtered, source }),
        { status: 200, headers: responseHeaders }
      );
    }

    if (req.method === 'POST') {
      let rawBody: unknown;
      try {
        rawBody = await req.json();
      } catch {
        return new Response(
          JSON.stringify({ success: false, error: '请求体 JSON 格式错误' }),
          { status: 400, headers: responseHeaders }
        );
      }
      if (!isPlainObject(rawBody)) {
        return new Response(
          JSON.stringify({ success: false, error: '请求体 JSON 格式错误' }),
          { status: 400, headers: responseHeaders }
        );
      }

      const body = rawBody;
      const action = typeof body.action === 'string' ? body.action.trim() : '';
      const { posts } = await getLivePosts();

      if (action === 'create') {
        const postInput = body.post;
        if (!isPlainObject(postInput)) {
          return new Response(
            JSON.stringify({ success: false, error: '帖子参数格式错误', message: '帖子参数格式错误' }),
            { status: 400, headers: responseHeaders }
          );
        }
        if (!isNonEmptyString(postInput.title) || !isNonEmptyString(postInput.content)) {
          return new Response(
            JSON.stringify({ success: false, error: '标题与正文不能为空', message: '标题与正文不能为空' }),
            { status: 400, headers: responseHeaders }
          );
        }
        if (postInput.category !== undefined && !isNonEmptyString(postInput.category)) {
          return new Response(
            JSON.stringify({ success: false, error: '帖子分类格式错误', message: '帖子分类格式错误' }),
            { status: 400, headers: responseHeaders }
          );
        }
        if (postInput.campus !== undefined && !isNonEmptyString(postInput.campus)) {
          return new Response(
            JSON.stringify({ success: false, error: '校区参数格式错误', message: '校区参数格式错误' }),
            { status: 400, headers: responseHeaders }
          );
        }
        for (const field of ['authorId', 'authorName', 'college', 'avatarText'] as const) {
          if (postInput[field] !== undefined && typeof postInput[field] !== 'string') {
            return new Response(
              JSON.stringify({ success: false, error: '发帖人信息格式错误', message: '发帖人信息格式错误' }),
              { status: 400, headers: responseHeaders }
            );
          }
        }
        if (postInput.isAnonymous !== undefined && typeof postInput.isAnonymous !== 'boolean') {
          return new Response(
            JSON.stringify({ success: false, error: '匿名标志格式错误', message: '匿名标志格式错误' }),
            { status: 400, headers: responseHeaders }
          );
        }
        if (postInput.tags !== undefined && !Array.isArray(postInput.tags)) {
          return new Response(
            JSON.stringify({ success: false, error: '标签格式错误', message: '标签格式错误' }),
            { status: 400, headers: responseHeaders }
          );
        }

        const category = isNonEmptyString(postInput.category)
          ? (postInput.category.trim() as ForumPost['category'])
          : '校园生活';
        const campus = isNonEmptyString(postInput.campus)
          ? (postInput.campus.trim() as ForumPost['campus'])
          : '全部校区';
        const authorId = isNonEmptyString(postInput.authorId)
          ? postInput.authorId.trim()
          : 'guest';
        const authorName = isNonEmptyString(postInput.authorName)
          ? postInput.authorName.trim()
          : '热心同学';
        const college = isNonEmptyString(postInput.college)
          ? postInput.college.trim()
          : '河南科技大学';
        const avatarText = isNonEmptyString(postInput.avatarText)
          ? postInput.avatarText.trim()
          : authorName.slice(0, 1) || '友';
        const tags = Array.isArray(postInput.tags)
          ? postInput.tags
              .filter((t): t is string => isNonEmptyString(t))
              .map((t) => t.trim())
          : [];

        const newPost: ForumPost = {
          id: `post-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title: postInput.title.trim(),
          content: postInput.content.trim(),
          category,
          campus,
          authorId,
          authorName,
          college,
          avatarText,
          isAnonymous: Boolean(postInput.isAnonymous),
          tags,
          createdAt: formatBeijingTime(),
          views: 1,
          likes: 0,
          comments: [],
        };
        const updated = [newPost, ...posts];
        const source = await saveLivePosts(updated);
        return new Response(
          JSON.stringify({
            success: true,
            post: newPost,
            posts: updated,
            total: updated.length,
            source,
          }),
          { status: 201, headers: responseHeaders }
        );
      }

      if (action === 'comment') {
        const rawPostId = body.postId;
        const commentInput = body.comment;
        if (!isNonEmptyString(rawPostId)) {
          return new Response(
            JSON.stringify({ success: false, error: '缺少有效的 postId 参数', message: '缺少有效的 postId 参数' }),
            { status: 400, headers: responseHeaders }
          );
        }
        if (!isPlainObject(commentInput) || !isNonEmptyString(commentInput.content)) {
          return new Response(
            JSON.stringify({ success: false, error: '评论内容不能为空', message: '评论内容不能为空' }),
            { status: 400, headers: responseHeaders }
          );
        }
        for (const field of ['authorId', 'authorName', 'college', 'avatarText'] as const) {
          if (commentInput[field] !== undefined && typeof commentInput[field] !== 'string') {
            return new Response(
              JSON.stringify({ success: false, error: '评论者信息格式错误', message: '评论者信息格式错误' }),
              { status: 400, headers: responseHeaders }
            );
          }
        }

        const postId = rawPostId.trim();
        const target = posts.find((p) => p.id === postId);
        if (!target) {
          return new Response(
            JSON.stringify({ success: false, error: '帖子不存在', message: '帖子不存在' }),
            { status: 404, headers: responseHeaders }
          );
        }

        const authorName = isNonEmptyString(commentInput.authorName)
          ? commentInput.authorName.trim()
          : '热心同学';
        const newComment: ForumComment = {
          id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          authorId: isNonEmptyString(commentInput.authorId)
            ? commentInput.authorId.trim()
            : 'guest',
          authorName,
          college: isNonEmptyString(commentInput.college)
            ? commentInput.college.trim()
            : undefined,
          avatarText: isNonEmptyString(commentInput.avatarText)
            ? commentInput.avatarText.trim()
            : authorName.slice(0, 1) || '同',
          content: commentInput.content.trim(),
          createdAt: formatBeijingTime(),
          likes: 0,
        };
        target.comments = Array.isArray(target.comments)
          ? [...target.comments, newComment]
          : [newComment];
        const source = await saveLivePosts(posts);
        return new Response(
          JSON.stringify({
            success: true,
            comment: newComment,
            post: target,
            posts,
            source,
          }),
          { status: 200, headers: responseHeaders }
        );
      }

      if (action === 'like') {
        const rawPostId = body.postId;
        if (!isNonEmptyString(rawPostId)) {
          return new Response(
            JSON.stringify({ success: false, error: '缺少有效的 postId 参数', message: '缺少有效的 postId 参数' }),
            { status: 400, headers: responseHeaders }
          );
        }
        const postId = rawPostId.trim();
        const target = posts.find((p) => p.id === postId);
        if (!target) {
          return new Response(
            JSON.stringify({ success: false, error: '未找到该帖子', message: '未找到该帖子' }),
            { status: 404, headers: responseHeaders }
          );
        }
        target.likes = (target.likes || 0) + 1;
        const source = await saveLivePosts(posts);
        return new Response(
          JSON.stringify({
            success: true,
            likes: target.likes,
            post: target,
            posts,
            source,
          }),
          { status: 200, headers: responseHeaders }
        );
      }

      if (action === 'view') {
        const rawPostId = body.postId;
        if (!isNonEmptyString(rawPostId)) {
          return new Response(
            JSON.stringify({ success: false, error: '缺少有效的 postId 参数', message: '缺少有效的 postId 参数' }),
            { status: 400, headers: responseHeaders }
          );
        }
        const postId = rawPostId.trim();
        const target = posts.find((p) => p.id === postId);
        if (!target) {
          return new Response(
            JSON.stringify({ success: false, error: '未找到该帖子', message: '未找到该帖子' }),
            { status: 404, headers: responseHeaders }
          );
        }
        target.views = (target.views || 0) + 1;
        const source = await saveLivePosts(posts);
        return new Response(
          JSON.stringify({
            success: true,
            views: target.views,
            post: target,
            posts,
            source,
          }),
          { status: 200, headers: responseHeaders }
        );
      }

      if (action === 'delete') {
        const rawPostId = body.postId;
        if (!isNonEmptyString(rawPostId)) {
          return new Response(
            JSON.stringify({ success: false, error: '缺少 postId 参数', message: '缺少 postId 参数' }),
            { status: 400, headers: responseHeaders }
          );
        }
        const postId = rawPostId.trim();
        const filtered = posts.filter((p) => p.id !== postId);
        const source = await saveLivePosts(filtered);
        return new Response(
          JSON.stringify({ success: true, count: filtered.length, posts: filtered, source }),
          { status: 200, headers: responseHeaders }
        );
      }

      return new Response(
        JSON.stringify({ success: false, error: '未知操作指令', message: '未知操作指令' }),
        { status: 400, headers: responseHeaders }
      );
    }

    return new Response(
      JSON.stringify({ success: false, message: '不支持的请求方法' }),
      { status: 405, headers: responseHeaders }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '服务器内部异常';
    return new Response(JSON.stringify({ success: false, error: message }), {
      status: 500,
      headers: responseHeaders,
    });
  }
};

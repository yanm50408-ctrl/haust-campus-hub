import type { ForumComment, ForumPost } from '../types/campus';

const API_BASE = '/api/forum';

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

function isJsonResponse(res: Response): boolean {
  const ct = res.headers.get('content-type') || '';
  return res.ok && ct.includes('application/json');
}

function normalizePost(raw: ForumPost): ForumPost {
  return {
    ...raw,
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    comments: Array.isArray(raw.comments)
      ? raw.comments.map((c) => ({ ...c, likes: c.likes ?? 0 }))
      : [],
  };
}

export const forumApi = {
  /**
   * 从后端拉取最新全局真实帖子；不可达或非 JSON 响应时返回 { posts: null, isRemote: false }，避免覆盖本地缓存
   */
  async getPosts(): Promise<{ posts: ForumPost[] | null; isRemote: boolean }> {
    try {
      const res = await fetch(API_BASE, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      });
      if (!isJsonResponse(res)) {
        return { posts: null, isRemote: false };
      }
      const json = await res.json();
      const rawList = Array.isArray(json.posts)
        ? json.posts
        : Array.isArray(json.data)
          ? json.data
          : null;
      if (rawList) {
        return { posts: rawList.map(normalizePost), isRemote: true };
      }
      return { posts: null, isRemote: false };
    } catch (err) {
      console.warn('后端论坛服务不可达，保持本地缓存:', err);
      return { posts: null, isRemote: false };
    }
  },

  /**
   * 发布新话题帖子到云端后端
   */
  async createPost(
    post: Omit<ForumPost, 'id' | 'createdAt' | 'views' | 'likes' | 'comments'>
  ): Promise<{ post: ForumPost; isRemote: boolean }> {
    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ action: 'create', post }),
      });
      if (isJsonResponse(res)) {
        const json = await res.json();
        if (json.success && json.post) {
          return { post: normalizePost(json.post), isRemote: true };
        }
      }
    } catch (err) {
      console.warn('云端发帖失败，转本地保存:', err);
    }

    const localPost: ForumPost = {
      ...post,
      tags: Array.isArray(post.tags) ? post.tags : [],
      id: `post-local-${Date.now()}`,
      createdAt: formatBeijingTime(),
      views: 1,
      likes: 0,
      comments: [],
    };
    return { post: localPost, isRemote: false };
  },

  /**
   * 提交评论到云端后端
   */
  async addComment(
    postId: string,
    comment: Omit<ForumComment, 'id' | 'createdAt' | 'likes'>
  ): Promise<{ comment: ForumComment; isRemote: boolean }> {
    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ action: 'comment', postId, comment }),
      });
      if (isJsonResponse(res)) {
        const json = await res.json();
        if (json.success && json.comment) {
          return {
            comment: { ...json.comment, likes: json.comment.likes ?? 0 },
            isRemote: true,
          };
        }
      }
    } catch (err) {
      console.warn('云端评论失败，转本地记录:', err);
    }

    const localComment: ForumComment = {
      ...comment,
      id: `c-local-${Date.now()}`,
      createdAt: formatBeijingTime(),
      likes: 0,
    };
    return { comment: localComment, isRemote: false };
  },

  /**
   * 点赞帖子
   */
  async likePost(postId: string): Promise<boolean> {
    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ action: 'like', postId }),
      });
      if (!isJsonResponse(res)) return false;
      const json = await res.json();
      return Boolean(json.success);
    } catch {
      return false;
    }
  },

  /**
   * 累加帖子围观次数
   */
  async incrementView(postId: string): Promise<boolean> {
    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ action: 'view', postId }),
      });
      if (!isJsonResponse(res)) return false;
      const json = await res.json();
      return Boolean(json.success);
    } catch {
      return false;
    }
  },

  /**
   * 删除帖子
   */
  async deletePost(postId: string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}?postId=${encodeURIComponent(postId)}`, {
        method: 'DELETE',
        headers: { Accept: 'application/json' },
      });
      if (!isJsonResponse(res)) return false;
      const json = await res.json();
      return Boolean(json.success);
    } catch {
      return false;
    }
  },
};

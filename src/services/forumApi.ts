import type { ForumComment, ForumPost } from '../types/campus';
import { INITIAL_FORUM_POSTS } from '../data/mockData';

const API_BASE = '/api/forum';

export interface ForumApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export const forumApi = {
  /**
   * 从后端拉取最新的全局真实帖子
   */
  async getPosts(): Promise<{ posts: ForumPost[]; isRemote: boolean }> {
    try {
      const res = await fetch(API_BASE, {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json.success && Array.isArray(json.data) && json.data.length > 0) {
        return { posts: json.data, isRemote: true };
      }
      return { posts: INITIAL_FORUM_POSTS, isRemote: false };
    } catch (err) {
      console.warn('后端论坛服务不可达，使用本地/基线数据:', err);
      return { posts: INITIAL_FORUM_POSTS, isRemote: false };
    }
  },

  /**
   * 发布新话题帖子到云端后端
   */
  async createPost(
    post: Omit<ForumPost, 'id' | 'createdAt' | 'views' | 'likes' | 'comments'>
  ): Promise<{ post: ForumPost | null; isRemote: boolean }> {
    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create', post }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.post) {
          return { post: json.post, isRemote: true };
        }
      }
    } catch (err) {
      console.warn('云端发帖失败，转本地保存:', err);
    }
    // 降级本地生成
    const localPost: ForumPost = {
      ...post,
      id: 'post-local-' + Date.now(),
      createdAt: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-').slice(0, 16),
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
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'comment', postId, comment }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.comment) {
          return { comment: json.comment, isRemote: true };
        }
      }
    } catch (err) {
      console.warn('云端评论失败，转本地记录:', err);
    }
    const localComment: ForumComment = {
      ...comment,
      id: 'c-local-' + Date.now(),
      createdAt: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-').slice(0, 16),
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
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'like', postId }),
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  /**
   * 删除帖子
   */
  async deletePost(postId: string): Promise<boolean> {
    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete', postId }),
      });
      return res.ok;
    } catch {
      return false;
    }
  },
};

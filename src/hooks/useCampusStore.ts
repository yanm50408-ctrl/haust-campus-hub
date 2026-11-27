import { useState, useEffect, useCallback } from 'react';
import type {
  CampusItem,
  CategoryConfig,
  ForumComment,
  ForumPost,
  LoginRecord,
  ReportItem,
  SectionType,
  UserAccount,
  VerifyStatus,
} from '../types/campus';
import {
  DEFAULT_CATEGORIES,
  DEMO_USERS,
  INITIAL_CAMPUS_ITEMS,
  INITIAL_FORUM_POSTS,
  INITIAL_LOGIN_RECORDS,
  INITIAL_REPORTS,
} from '../data/mockData';
import { forumApi } from '../services/forumApi';

export const ACTIVE_SECTIONS: SectionType[] = ['study', 'official'];

export const ADMIN_ACCESS_CODE = 'haust2026admin';

const STORAGE_KEYS = {
  items: 'haust_hub_items_v8_detailed_notes',
  reports: 'haust_hub_reports_v4_clean',
  favorites: 'haust_hub_favorites_v4_clean',
  categories: 'haust_hub_categories_v5_all_colleges',
  user: 'haust_hub_user_v5_clean',
  forum: 'haust_hub_forum_v3_real_campus_posts',
  loginRecords: 'haust_hub_login_records_v1',
};

export function getDaysRemaining(expiresAt: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(expiresAt);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function getClientDevice(): string {
  if (typeof window === 'undefined') return '网页端';
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) return 'Android 移动端 (微信/浏览器)';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'iOS 移动端 (Safari)';
  if (/Mac/i.test(ua)) return 'macOS 桌面端 (Chrome)';
  if (/Windows/i.test(ua)) return 'Windows 桌面端 (Edge/Chrome)';
  return 'Web 浏览器';
}

export function useCampusStore() {
  const [items, setItems] = useState<CampusItem[]>(() => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('haust_hub_items_v6_expanded');
      }
      const saved = localStorage.getItem(STORAGE_KEYS.items);
      return saved ? JSON.parse(saved) : INITIAL_CAMPUS_ITEMS;
    } catch {
      return INITIAL_CAMPUS_ITEMS;
    }
  });

  const [reports, setReports] = useState<ReportItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.reports);
      return saved ? JSON.parse(saved) : INITIAL_REPORTS;
    } catch {
      return INITIAL_REPORTS;
    }
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.favorites);
      return saved ? JSON.parse(saved) : ['study-101', 'comp-201'];
    } catch {
      return ['study-101', 'comp-201'];
    }
  });

  const [categories, setCategories] = useState<CategoryConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.categories);
      return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
    } catch {
      return DEFAULT_CATEGORIES;
    }
  });

  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('haust_hub_user_v4_clean');
      }
      const saved = localStorage.getItem(STORAGE_KEYS.user);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [forumPosts, setForumPosts] = useState<ForumPost[]>(() => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('haust_hub_forum_v1');
        localStorage.removeItem('haust_hub_forum_v2_clean');
      }
      const saved = localStorage.getItem(STORAGE_KEYS.forum);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
      return INITIAL_FORUM_POSTS;
    } catch {
      return INITIAL_FORUM_POSTS;
    }
  });

  const [isRemoteForum, setIsRemoteForum] = useState(false);
  const [isSyncingForum, setIsSyncingForum] = useState(false);

  // 页面挂载时自动从真实后端拉取最新帖子
  const refreshForumPosts = useCallback(async () => {
    setIsSyncingForum(true);
    try {
      const { posts, isRemote } = await forumApi.getPosts();
      if (posts && posts.length > 0) {
        setForumPosts(posts);
        setIsRemoteForum(isRemote);
      }
    } catch (err) {
      console.warn('获取论坛数据失败:', err);
    } finally {
      setIsSyncingForum(false);
    }
  }, []);

  useEffect(() => {
    refreshForumPosts();
  }, [refreshForumPosts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.items, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.reports, JSON.stringify(reports));
  }, [reports]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.forum, JSON.stringify(forumPosts));
  }, [forumPosts]);

  const [loginRecords, setLoginRecords] = useState<LoginRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.loginRecords);
      return saved ? JSON.parse(saved) : INITIAL_LOGIN_RECORDS;
    } catch {
      return INITIAL_LOGIN_RECORDS;
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.loginRecords, JSON.stringify(loginRecords));
  }, [loginRecords]);

  const recordLogin = useCallback((user: UserAccount) => {
    const now = new Date();
    const timeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const device = getClientDevice();
    const newRecord: LoginRecord = {
      id: user.id,
      name: user.name,
      college: user.college,
      role: user.role,
      loginTime: timeStr,
      device,
      avatarText: user.avatarText,
    };
    setLoginRecords((prev) => {
      const filtered = prev.filter((r) => r.name !== user.name);
      return [newRecord, ...filtered];
    });
  }, []);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(STORAGE_KEYS.user);
    }
  }, [currentUser]);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const incrementView = useCallback((id: string) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, views: it.views + 1 } : it))
    );
  }, []);

  const incrementDownload = useCallback((id: string) => {
    setItems((prev) =>
      prev.map((it) =>
        it.id === id && it.study
          ? {
              ...it,
              study: { ...it.study, downloads: it.study.downloads + 1 },
            }
          : it
      )
    );
  }, []);

  const addItem = useCallback((newItem: CampusItem) => {
    setItems((prev) => [newItem, ...prev]);
  }, []);

  const updateItem = useCallback((id: string, patch: Partial<CampusItem>) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, ...patch } : it))
    );
  }, []);

  const updateItemStatus = useCallback((id: string, status: VerifyStatus) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, status } : it))
    );
  }, []);

  const deleteItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  }, []);

  const addReport = useCallback((report: Omit<ReportItem, 'id' | 'createdAt' | 'status'>) => {
    const newReport: ReportItem = {
      ...report,
      id: `rep-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
      status: 'pending',
    };
    setReports((prev) => [newReport, ...prev]);
  }, []);

  const resolveReport = useCallback(
    (reportId: string, resolution: string, markItemStatus?: VerifyStatus) => {
      const target = reports.find((r) => r.id === reportId);
      setReports((prev) =>
        prev.map((r) =>
          r.id === reportId ? { ...r, status: 'resolved', resolution } : r
        )
      );
      if (target && markItemStatus) {
        setItems((prev) =>
          prev.map((it) =>
            it.id === target.itemId ? { ...it, status: markItemStatus } : it
          )
        );
      }
    },
    [reports]
  );

  const addCategoryOption = useCallback(
    (key: keyof CategoryConfig, value: string) => {
      const trimmed = value.trim();
      if (!trimmed) return;
      setCategories((prev) => ({
        ...prev,
        [key]: prev[key].includes(trimmed) ? prev[key] : [...prev[key], trimmed],
      }));
    },
    []
  );

  const removeCategoryOption = useCallback(
    (key: keyof CategoryConfig, value: string) => {
      setCategories((prev) => ({
        ...prev,
        [key]: prev[key].filter((v) => v !== value),
      }));
    },
    []
  );

  const loginAsDemo = useCallback((role: 'student') => {
    const found = DEMO_USERS.find((u) => u.role === role);
    if (found) {
      setCurrentUser(found);
      recordLogin(found);
    }
  }, [recordLogin]);

  const loginAdminWithCode = useCallback((code: string): boolean => {
    if (code.trim() !== ADMIN_ACCESS_CODE) return false;
    const admin = DEMO_USERS.find((u) => u.role === 'admin');
    if (admin) {
      setCurrentUser(admin);
      recordLogin(admin);
    }
    return true;
  }, [recordLogin]);

  const registerStudent = useCallback((name: string, college: string) => {
    const user: UserAccount = {
      id: `stu_${Date.now()}`,
      name,
      college,
      role: 'student',
      avatarText: name.slice(0, 1) || '同',
    };
    setCurrentUser(user);
    recordLogin(user);
  }, [recordLogin]);

  const logout = useCallback(() => {
    setCurrentUser(null);
  }, []);

  const addForumPost = useCallback(
    async (postData: Omit<ForumPost, 'id' | 'createdAt' | 'views' | 'likes' | 'comments'>) => {
      // 乐观即时写入视图
      const now = new Date();
      const timeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const tempId = `post-${Date.now()}`;
      const newPost: ForumPost = {
        ...postData,
        id: tempId,
        createdAt: timeStr,
        views: 1,
        likes: 0,
        comments: [],
      };
      setForumPosts((prev) => [newPost, ...prev]);

      // 同步提交到后端云数据库
      try {
        const { post, isRemote } = await forumApi.createPost(postData);
        if (post && isRemote) {
          setForumPosts((prev) => prev.map((p) => (p.id === tempId ? post : p)));
          setIsRemoteForum(true);
        }
      } catch (e) {
        console.warn('后端发帖同步失败，保存在本地:', e);
      }
    },
    []
  );

  const likeForumPost = useCallback((postId: string) => {
    setForumPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, likes: p.likes + 1 } : p))
    );
    forumApi.likePost(postId).catch(() => {});
  }, []);

  const incrementForumView = useCallback((postId: string) => {
    setForumPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, views: p.views + 1 } : p))
    );
  }, []);

  const addForumComment = useCallback(
    async (postId: string, commentData: Omit<ForumComment, 'id' | 'createdAt' | 'likes'>) => {
      const now = new Date();
      const timeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const tempCommentId = `comm-${Date.now()}`;
      const newComment: ForumComment = {
        ...commentData,
        id: tempCommentId,
        createdAt: timeStr,
      };
      setForumPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, comments: [...p.comments, newComment] } : p
        )
      );

      // 同步到后端
      try {
        const { comment, isRemote } = await forumApi.addComment(postId, commentData);
        if (comment && isRemote) {
          setForumPosts((prev) =>
            prev.map((p) =>
              p.id === postId
                ? {
                    ...p,
                    comments: p.comments.map((c) => (c.id === tempCommentId ? comment : c)),
                  }
                : p
            )
          );
        }
      } catch (e) {
        console.warn('后端评论同步异常:', e);
      }
    },
    []
  );

  const deleteForumPost = useCallback((postId: string) => {
    setForumPosts((prev) => prev.filter((p) => p.id !== postId));
    forumApi.deletePost(postId).catch(() => {});
  }, []);

  const deleteLoginRecord = useCallback((id: string) => {
    setLoginRecords((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const resetDemoData = useCallback(() => {
    setItems(INITIAL_CAMPUS_ITEMS);
    setReports(INITIAL_REPORTS);
    setCategories(DEFAULT_CATEGORIES);
    setFavorites(['study-101', 'comp-201']);
    setForumPosts(INITIAL_FORUM_POSTS);
    setLoginRecords(INITIAL_LOGIN_RECORDS);
  }, []);

  return {
    items,
    reports,
    favorites,
    categories,
    currentUser,
    forumPosts,
    loginRecords,
    isRemoteForum,
    isSyncingForum,
    refreshForumPosts,
    toggleFavorite,
    incrementView,
    incrementDownload,
    addItem,
    updateItem,
    updateItemStatus,
    deleteItem,
    addReport,
    resolveReport,
    addCategoryOption,
    removeCategoryOption,
    loginAsDemo,
    loginAdminWithCode,
    registerStudent,
    logout,
    resetDemoData,
    addForumPost,
    likeForumPost,
    incrementForumView,
    addForumComment,
    deleteForumPost,
    deleteLoginRecord,
  };
}

export const SECTION_META: Record<
  SectionType,
  { label: string; shortLabel: string; accent: string; badgeBg: string; desc: string }
> = {
  study: {
    label: '学习资料区',
    shortLabel: '学习资料',
    accent: 'text-blue-600',
    badgeBg: 'bg-blue-50 text-blue-700 border-blue-200',
    desc: '期末试题 · 课程笔记 · 考研真题',
  },
  competition: {
    label: '竞赛项目区',
    shortLabel: '竞赛项目',
    accent: 'text-indigo-600',
    badgeBg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    desc: '学科竞赛 · 科研招募 · 队友匹配',
  },
  job: {
    label: '兼职就业区',
    shortLabel: '兼职就业',
    accent: 'text-emerald-600',
    badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    desc: '校内勤工 · 家教直聘 · 名企实习',
  },
  market: {
    label: '二手交易区',
    shortLabel: '二手交易',
    accent: 'text-amber-600',
    badgeBg: 'bg-amber-50 text-amber-700 border-amber-200',
    desc: '教材书籍 · 数码外设 · 校内面交',
  },
  official: {
    label: '官网信息发布',
    shortLabel: '官网信息',
    accent: 'text-cyan-600',
    badgeBg: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    desc: '教务通知 · 评奖评优 · 校内官方公告',
  },
};

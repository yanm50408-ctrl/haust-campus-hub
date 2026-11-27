import { useState, useMemo } from 'react';
import {
  MessageSquare,
  Heart,
  Plus,
  Search,
  Send,
  X,
  Sparkles,
  MapPin,
  Clock,
  ShieldAlert,
  UserCheck,
  Trash2,
  RefreshCw,
  Globe,
  Lock,
} from 'lucide-react';
import type { ForumCategory, ForumPost, UserAccount } from '../types/campus';

interface ForumViewProps {
  posts: ForumPost[];
  currentUser: UserAccount | null;
  isRemoteForum?: boolean;
  isSyncingForum?: boolean;
  onRefreshPosts?: () => Promise<void> | void;
  onAddPost: (
    post: Omit<ForumPost, 'id' | 'createdAt' | 'views' | 'likes' | 'comments'>
  ) => Promise<boolean> | void;
  onLikePost: (postId: string) => void;
  onIncrementView: (postId: string) => void;
  onAddComment: (
    postId: string,
    comment: {
      authorId: string;
      authorName: string;
      college?: string;
      avatarText: string;
      content: string;
    }
  ) => Promise<boolean> | void;
  onDeletePost?: (postId: string) => void;
  onRequireLogin: (reason?: string) => void;
}

const CATEGORIES: { key: '全部' | ForumCategory; label: string; icon: string }[] = [
  { key: '全部', label: '全部动态', icon: '🔥' },
  { key: '学习交流', label: '学习交流', icon: '🎓' },
  { key: '校园生活', label: '校园生活', icon: '💬' },
  { key: '组队打卡', label: '组队打卡', icon: '🤝' },
  { key: '失物互助', label: '失物互助', icon: '📢' },
];

const CAMPUSES = ['全部校区', '开元校区', '西苑校区'] as const;

export function ForumView({
  posts,
  currentUser,
  isRemoteForum = false,
  isSyncingForum = false,
  onRefreshPosts,
  onAddPost,
  onLikePost,
  onIncrementView,
  onAddComment,
  onDeletePost,
  onRequireLogin,
}: ForumViewProps) {
  const [activeCategory, setActiveCategory] = useState<'全部' | ForumCategory>('全部');
  const [activeCampus, setActiveCampus] = useState<'全部校区' | '开元校区' | '西苑校区'>('全部校区');
  const [searchQuery, setSearchQuery] = useState('');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [detailPostId, setDetailPostId] = useState<string | null>(null);

  // 发帖表单状态
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState<ForumCategory>('校园生活');
  const [newCampus, setNewCampus] = useState<'开元校区' | '西苑校区' | '全部校区'>('开元校区');
  const [newTagInput, setNewTagInput] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 评论输入状态
  const [commentInput, setCommentInput] = useState('');
  const [isCommentSubmitting, setIsCommentSubmitting] = useState(false);

  // 过滤后的帖子
  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      if (activeCategory !== '全部' && p.category !== activeCategory) return false;
      if (activeCampus !== '全部校区' && p.campus !== '全部校区' && p.campus !== activeCampus)
        return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const inTitle = (p.title || '').toLowerCase().includes(q);
        const inContent = (p.content || '').toLowerCase().includes(q);
        const inTags = (p.tags || []).some((t) => t.toLowerCase().includes(q));
        if (!inTitle && !inContent && !inTags) return false;
      }
      return true;
    });
  }, [posts, activeCategory, activeCampus, searchQuery]);

  // 当前打开详情的帖子
  const activePost = useMemo(() => {
    return posts.find((p) => p.id === detailPostId) || null;
  }, [posts, detailPostId]);

  const handleOpenDetail = (post: ForumPost) => {
    onIncrementView(post.id);
    setDetailPostId(post.id);
  };

  const handleCreatePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setCreateModalOpen(false);
      onRequireLogin('请先完成校园账号登录后再发布新话题');
      return;
    }
    if (isSubmitting || !newTitle.trim() || !newContent.trim()) return;

    const tags = newTagInput
      .split(/[,，\s]+/)
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    setIsSubmitting(true);
    try {
      await onAddPost({
        title: newTitle.trim(),
        content: newContent.trim(),
        category: newCategory,
        campus: newCampus,
        authorId: currentUser.id,
        authorName: isAnonymous ? '匿名河科校友' : currentUser.name,
        college: isAnonymous ? '校园树洞' : currentUser.college,
        avatarText: isAnonymous ? '匿' : currentUser.avatarText,
        isAnonymous,
        tags: tags.length > 0 ? tags : [newCategory, newCampus],
      });

      setNewTitle('');
      setNewContent('');
      setNewTagInput('');
      setIsAnonymous(false);
      setCreateModalOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setDetailPostId(null);
      onRequireLogin('请先完成校园账号登录后再发表评论回复');
      return;
    }
    if (isCommentSubmitting || !commentInput.trim() || !activePost) return;

    setIsCommentSubmitting(true);
    try {
      await onAddComment(activePost.id, {
        authorId: currentUser.id,
        authorName: currentUser.name,
        college: currentUser.college,
        avatarText: currentUser.avatarText,
        content: commentInput.trim(),
      });

      setCommentInput('');
    } finally {
      setIsCommentSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-6 md:space-y-8">
      {/* 顶部标题与发帖快捷栏 */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-xs md:p-6 lg:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-500 text-white shadow-sm">
                <MessageSquare className="h-4 w-4" />
              </span>
              <h1 className="text-xl font-bold tracking-tight text-zinc-950 md:text-2xl">
                河科校园论坛
              </h1>
              <span className="rounded-full bg-violet-50 px-2 py-0.5 text-xs font-semibold text-violet-700">
                {posts.length} 条热帖
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs md:text-sm text-slate-500">
              <span>开元 · 西苑双校区同学的真实交流天地 ｜ 学习答疑 · 校园生活 · 组队打卡</span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                  isSyncingForum
                    ? 'bg-violet-50 text-violet-700'
                    : isRemoteForum
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                }`}
              >
                <Globe className="h-3 w-3" />
                {isSyncingForum
                  ? '云端同步中...'
                  : isRemoteForum
                    ? '云端实时互通'
                    : '本地缓存模式'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onRefreshPosts && (
              <button
                type="button"
                onClick={() => void onRefreshPosts()}
                disabled={isSyncingForum}
                title="拉取其他同学最新动态"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${
                    isSyncingForum ? 'animate-spin text-violet-600' : 'text-slate-500'
                  }`}
                />
                <span>{isSyncingForum ? '同步中...' : '刷新动态'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (!currentUser) {
                  onRequireLogin('请先完成校园账号登录后再发布新话题');
                } else {
                  setCreateModalOpen(true);
                }
              }}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-2xl bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-600 active:scale-95"
            >
              <Plus className="h-4 w-4" />
              发布新话题
            </button>
          </div>
        </div>

        {/* 搜索与校区切换 */}
        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center md:mt-5">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索论坛帖子、食堂夜宵、选修课避坑、自习搭子..."
              className="h-11 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-xs text-zinc-900 placeholder-slate-400 outline-none transition focus:border-violet-500 focus:bg-white sm:text-sm"
            />
          </div>

          <div className="flex shrink-0 items-center gap-1 rounded-2xl bg-slate-100 p-1">
            {CAMPUSES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setActiveCampus(c)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                  activeCampus === c
                    ? 'bg-white text-zinc-950 shadow-sm'
                    : 'text-slate-500 hover:text-zinc-900'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* 分类标签导航 */}
        <div className="-mx-1 mt-3.5 flex items-center gap-1.5 overflow-x-auto px-1 no-scrollbar">
          {CATEGORIES.map((cat) => {
            const count =
              cat.key === '全部'
                ? posts.length
                : posts.filter((p) => p.category === cat.key).length;
            const isActive = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setActiveCategory(cat.key)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-zinc-950 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-200/80 text-slate-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 帖子列表 */}
      {filteredPosts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white/80 py-16 px-4 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 shadow-xs">
            <MessageSquare className="h-7 w-7" />
          </div>
          <p className="mt-4 text-base font-bold text-zinc-950">
            {searchQuery || activeCategory !== '全部' || activeCampus !== '全部校区'
              ? '未找到匹配的话题帖子'
              : '论坛暂无动态'}
          </p>
          <p className="mt-1.5 max-w-sm text-xs text-slate-500 leading-relaxed">
            {searchQuery || activeCategory !== '全部' || activeCampus !== '全部校区'
              ? '尝试更换关键词或清除筛选条件查看更多内容。'
              : '欢迎河科大同学在此畅所欲言，提问答疑、组队打卡、分享校园生活或发布失物互助。'}
          </p>
          <button
            type="button"
            onClick={() => {
              if (!currentUser) onRequireLogin('请先完成校园账号登录后再发布新话题');
              else setCreateModalOpen(true);
            }}
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-violet-600/20 transition hover:bg-violet-500 active:scale-95"
          >
            <Plus className="h-4 w-4" />
            发布第一条动态
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredPosts.map((post) => (
            <article
              key={post.id}
              onClick={() => handleOpenDetail(post)}
              className="group flex cursor-pointer flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-md md:p-5"
            >
              <div>
                {/* 顶部发布者与标签 */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white shadow-xs ${
                        post.isAnonymous
                          ? 'bg-slate-400'
                          : 'bg-gradient-to-br from-indigo-500 to-violet-600'
                      }`}
                    >
                      {post.avatarText}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-bold text-zinc-900">
                          {post.authorName}
                        </span>
                        {post.isAnonymous ? (
                          <span className="rounded bg-slate-100 px-1 py-0.2 text-[10px] text-slate-500">
                            匿名
                          </span>
                        ) : (
                          <span className="truncate text-[11px] text-slate-400">
                            · {post.college}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                        <Clock className="h-3 w-3" />
                        <span>{post.createdAt}</span>
                        <span>·</span>
                        <MapPin className="h-3 w-3 text-violet-500" />
                        <span>{post.campus}</span>
                      </div>
                    </div>
                  </div>

                  <span className="shrink-0 rounded-lg bg-violet-50 px-2 py-0.5 text-[11px] font-semibold text-violet-700">
                    {post.category}
                  </span>
                </div>

                {/* 标题与正文摘要 */}
                <h3 className="mt-3 line-clamp-2 text-sm font-bold leading-snug text-zinc-950 group-hover:text-violet-600 sm:text-[15px]">
                  {post.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                  {post.content}
                </p>

                {/* 话题标签 */}
                <div className="mt-3 flex flex-wrap gap-1">
                  {(post.tags || []).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* 底部互动栏 */}
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span className="text-[11px] text-slate-400">
                  {post.views} 次围观
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onLikePost(post.id);
                    }}
                    className="inline-flex items-center gap-1 rounded-full px-2 py-1 transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Heart className="h-3.5 w-3.5 text-rose-500" />
                    <span className="tabular-nums font-semibold">{post.likes}</span>
                  </button>

                  <div className="inline-flex items-center gap-1 text-slate-500">
                    <MessageSquare className="h-3.5 w-3.5 text-blue-500" />
                    <span className="tabular-nums font-semibold">{(post.comments || []).length}</span>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* 帖子详情与讨论弹窗 */}
      {activePost && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setDetailPostId(null)}
        >
          <div
            className="animate-fade-in relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 顶部标题栏 */}
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 sm:px-6">
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-violet-50 px-2 py-0.5 text-xs font-semibold text-violet-700">
                  {activePost.category}
                </span>
                <span className="text-xs text-slate-500">{activePost.campus}</span>
              </div>
              <div className="flex items-center gap-2">
                {onDeletePost &&
                  currentUser &&
                  (currentUser.id === activePost.authorId || currentUser.role === 'admin') && (
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm('确认删除此帖子吗？此操作不可撤销。')) {
                          onDeletePost(activePost.id);
                          setDetailPostId(null);
                        }
                      }}
                      className="flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
                      title="删除帖子"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>删除</span>
                    </button>
                  )}
                <button
                  type="button"
                  onClick={() => setDetailPostId(null)}
                  className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-zinc-900"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* 帖子完整内容 */}
            <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white shadow-xs">
                  {activePost.avatarText}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-zinc-950">
                      {activePost.authorName}
                    </span>
                    {!activePost.isAnonymous && (
                      <span className="text-xs text-slate-500">
                        {activePost.college}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    发布于 {activePost.createdAt}
                  </div>
                </div>
              </div>

              <h2 className="mt-4 text-lg font-bold leading-snug text-zinc-950 sm:text-xl">
                {activePost.title}
              </h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-zinc-800">
                {activePost.content}
              </p>

              {/* 标签 */}
              <div className="mt-4 flex flex-wrap gap-1.5">
                {(activePost.tags || []).map((t) => (
                  <span
                    key={t}
                    className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600"
                  >
                    #{t}
                  </span>
                ))}
              </div>

              {/* 点赞与热度 */}
              <div className="mt-6 flex items-center justify-between border-y border-slate-100 py-3">
                <span className="text-xs text-slate-400">
                  {activePost.views} 次浏览 · {(activePost.comments || []).length} 条评论
                </span>
                <button
                  type="button"
                  onClick={() => onLikePost(activePost.id)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-4 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 active:scale-95"
                >
                  <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
                  <span>点赞 ({activePost.likes})</span>
                </button>
              </div>

              {/* 评论列表 */}
              <div className="mt-5 space-y-4">
                <h3 className="text-sm font-bold text-zinc-900">
                  讨论回复 ({(activePost.comments || []).length})
                </h3>

                {(activePost.comments || []).length === 0 ? (
                  <div className="rounded-2xl bg-slate-50 p-6 text-center text-xs text-slate-400">
                    还没有同学回复，快留下第一条评论吧！
                  </div>
                ) : (
                  <div className="space-y-3">
                    {(activePost.comments || []).map((comm) => (
                      <div
                        key={comm.id}
                        className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-zinc-900 text-[11px] font-bold text-white">
                              {comm.avatarText}
                            </span>
                            <span className="text-xs font-semibold text-zinc-900">
                              {comm.authorName}
                            </span>
                            {comm.college && (
                              <span className="text-[10px] text-slate-400">
                                · {comm.college}
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-400">{comm.createdAt}</span>
                        </div>
                        <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-zinc-800">
                          {comm.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* 底部发表评论栏 */}
            {currentUser ? (
              <form
                onSubmit={handleAddCommentSubmit}
                className="border-t border-slate-100 bg-white p-3.5 sm:px-6"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    placeholder={`以 ${currentUser.name} 身份发表回复...`}
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-zinc-900 outline-none transition focus:border-violet-500 focus:bg-white sm:text-sm"
                  />
                  <button
                    type="submit"
                    disabled={!commentInput.trim() || isCommentSubmitting}
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-violet-700 disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{isCommentSubmitting ? '发送中...' : '回复'}</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/90 p-3.5 sm:px-6">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <Lock className="h-4 w-4 text-slate-400" />
                  <span>登录后即可发表回复与参与话题讨论</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDetailPostId(null);
                    onRequireLogin('请先完成校园账号登录后再发表评论回复');
                  }}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition hover:bg-violet-600"
                >
                  去登录回复
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 发表新话题弹窗 */}
      {createModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setCreateModalOpen(false)}
        >
          <div
            className="animate-fade-in relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-violet-600" />
                <h2 className="text-base font-bold text-zinc-950">发布校园新话题</h2>
              </div>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-zinc-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePostSubmit} className="space-y-4 overflow-y-auto p-5 sm:p-6">
              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-800">
                  话题标题 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="清晰简明，如：【求助】高数期末考场具体安排在哪查？"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-zinc-900 outline-none focus:border-violet-500 sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-800">话题分区</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as ForumCategory)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-violet-500"
                  >
                    <option value="学习交流">🎓 学习交流</option>
                    <option value="校园生活">💬 校园生活</option>
                    <option value="组队打卡">🤝 组队打卡</option>
                    <option value="失物互助">📢 失物互助</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-800">所属校区</label>
                  <select
                    value={newCampus}
                    onChange={(e) => setNewCampus(e.target.value as '开元校区' | '西苑校区' | '全部校区')}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-violet-500"
                  >
                    <option value="开元校区">开元校区</option>
                    <option value="西苑校区">西苑校区</option>
                    <option value="全部校区">全校通用</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-800">
                  正文详细描述 <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={5}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="详细描述你的想法、问题或互助需求，支持换行..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-zinc-900 outline-none focus:border-violet-500 sm:text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-800">
                  标签 (以空格或逗号分隔)
                </label>
                <input
                  type="text"
                  value={newTagInput}
                  onChange={(e) => setNewTagInput(e.target.value)}
                  placeholder="如：考研 复习经验 开元三期"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-violet-500"
                />
              </div>

              {/* 匿名发帖开关 */}
              <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                <div className="flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-slate-500" />
                  <div>
                    <div className="text-xs font-semibold text-zinc-900">匿名发布（树洞模式）</div>
                    <div className="text-[11px] text-slate-500">
                      开启后隐藏真实姓名与学院，显示为“匿名河科校友”
                    </div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="h-4 w-4 rounded text-violet-600 focus:ring-violet-500"
                />
              </div>

              {/* 规范提醒 */}
              <div className="flex items-start gap-2 rounded-xl border border-amber-200/80 bg-amber-50/60 p-3 text-xs text-amber-800">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <span>文明发言，请勿发布广告、人身攻击、违规信息及虚假交易。</span>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  disabled={isSubmitting}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !newTitle.trim() || !newContent.trim()}
                  className="rounded-xl bg-violet-600 px-5 py-2 text-xs font-semibold text-white transition hover:bg-violet-700 disabled:opacity-50"
                >
                  {isSubmitting ? '发布同步中...' : '立即发布'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

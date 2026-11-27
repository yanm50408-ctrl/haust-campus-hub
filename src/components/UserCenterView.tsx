import { useState } from 'react';
import {
  Bookmark,
  FileText,
  Flag,
  LogOut,
  Trash2,
  RefreshCw,
  Shield,
  Plus,
  Sparkles,
  AlertCircle,
  History,
  UserCheck,
  X,
} from 'lucide-react';
import type {
  CampusItem,
  ReportItem,
  SavedLoginProfile,
  UserAccount,
  VerifyStatus,
} from '../types/campus';
import { ItemCard } from './ItemCard';
import { StatusBadge } from './StatusBadge';

interface UserCenterViewProps {
  currentUser: UserAccount | null;
  items: CampusItem[];
  favorites: string[];
  reports: ReportItem[];
  colleges: string[];
  authNotice?: string | null;
  onDismissAuthNotice?: () => void;
  savedAccounts?: SavedLoginProfile[];
  onLoginSavedAccount?: (profile: SavedLoginProfile) => void;
  onRemoveSavedAccount?: (userId: string) => void;
  onLoginDemo: (role: 'student') => void;
  onRegisterStudent: (name: string, college: string) => void;
  onLogout: () => void;
  onToggleFavorite: (id: string) => void;
  onSelectItem: (item: CampusItem) => void;
  onUpdateStatus: (id: string, status: VerifyStatus) => void;
  onDeleteItem: (id: string) => void;
  onOpenPublish: () => void;
  onGoAdmin: () => void;
}

export function UserCenterView({
  currentUser,
  items,
  favorites,
  reports,
  colleges,
  authNotice = null,
  onDismissAuthNotice,
  savedAccounts = [],
  onLoginSavedAccount,
  onRemoveSavedAccount,
  onLoginDemo,
  onRegisterStudent,
  onLogout,
  onToggleFavorite,
  onSelectItem,
  onUpdateStatus,
  onDeleteItem,
  onOpenPublish,
  onGoAdmin,
}: UserCenterViewProps) {
  const [tab, setTab] = useState<'favorites' | 'published' | 'reports'>('favorites');
  const [regName, setRegName] = useState('');
  const [regCollege, setRegCollege] = useState(colleges[0] || '信息工程学院');

  const favoriteItems = items.filter((i) => favorites.includes(i.id));
  const myPublishedItems = currentUser
    ? items.filter((i) => i.authorId === currentUser.id)
    : [];

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim()) return;
    onRegisterStudent(regName.trim(), regCollege);
    setRegName('');
  };

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-md space-y-5 py-6">
        {authNotice && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 shadow-xs"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <div className="font-bold">需要登录校园账号</div>
                <p className="mt-0.5 text-amber-800">{authNotice}</p>
              </div>
            </div>
            {onDismissAuthNotice && (
              <button
                type="button"
                aria-label="关闭提示"
                onClick={onDismissAuthNotice}
                className="rounded-lg p-1 text-amber-600 hover:bg-amber-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}

        {savedAccounts.length > 0 && onLoginSavedAccount && (
          <div className="rounded-3xl border border-blue-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-950">
                <History className="h-4 w-4 text-blue-600" />
                已保留的登录记录（点击一键免输登录）
              </div>
              <span className="text-[11px] text-slate-400">
                已保存 {savedAccounts.length} 个账号
              </span>
            </div>
            <div className="mt-3 space-y-2">
              {savedAccounts.map((profile) => (
                <div
                  key={profile.userId}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-2.5 transition hover:border-blue-300 hover:bg-blue-50/40"
                >
                  <button
                    type="button"
                    onClick={() => onLoginSavedAccount(profile)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-950 text-xs font-bold text-white">
                      {profile.avatarText}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-bold text-zinc-950">
                          {profile.name}
                        </span>
                        <span className="inline-flex items-center gap-0.5 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                          <UserCheck className="h-2.5 w-2.5" />
                          快捷续登
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-slate-500">
                        {profile.college} · 上次登录 {profile.lastLoginAt}
                      </div>
                    </div>
                  </button>
                  {onRemoveSavedAccount && (
                    <button
                      type="button"
                      aria-label={`移除 ${profile.name} 的快捷登录记录`}
                      onClick={() => onRemoveSavedAccount(profile.userId)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="移除此记录"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-xl font-bold text-zinc-950">登录河科汇校园账号</h1>
          <p className="mt-1 text-xs text-slate-500">
            填写真实姓名与所属学院即可实名登录（登录后将自动保留记录，下次无需重新输入）。
          </p>

          <form onSubmit={handleRegister} className="mt-5 space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-800">真实姓名</label>
              <input
                type="text"
                required
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="请输入您的真实姓名，如：李明"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-800">所属学院</label>
              <select
                value={regCollege}
                onChange={(e) => setRegCollege(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
              >
                {colleges.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-zinc-950 py-2.5 text-sm font-semibold text-white hover:bg-blue-600"
            >
              实名一键登录
            </button>
          </form>

          <div className="mt-5 border-t border-slate-100 pt-4">
            <div className="mb-2 text-center text-[11px] text-slate-400">快速体验学生账号</div>
            <button
              type="button"
              onClick={() => onLoginDemo('student')}
              className="w-full rounded-xl border border-slate-200 py-2 text-xs font-semibold text-zinc-800 hover:bg-slate-50"
            >
              演示账号快速登录
            </button>
            <div className="mt-3 flex justify-center">
              <button
                type="button"
                onClick={onGoAdmin}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium text-slate-400 transition hover:bg-slate-50 hover:text-zinc-700"
              >
                <Shield className="h-3 w-3" />
                站长管理登录
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-6">
      {/* 个人名片 */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-zinc-950 text-lg font-bold text-white">
            {currentUser.avatarText}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-zinc-950">{currentUser.name}</h1>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  currentUser.role === 'admin'
                    ? 'bg-blue-50 text-blue-700'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {currentUser.role === 'admin' ? '平台管理员' : '认证在校生'}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              {currentUser.role === 'admin' ? '平台管理员' : '已实名认证'} · {currentUser.college}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenPublish}
            className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-600"
          >
            <Plus className="h-3.5 w-3.5" />
            发布信息
          </button>
          {currentUser.role === 'admin' && (
            <button
              type="button"
              onClick={onGoAdmin}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <Shield className="h-3.5 w-3.5" />
              进入管理后台
            </button>
          )}
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-600 hover:bg-slate-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            退出
          </button>
        </div>
      </div>

      {/* 切换标签 */}
      <div className="flex gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          onClick={() => setTab('favorites')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            tab === 'favorites'
              ? 'bg-zinc-950 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Bookmark className="h-3.5 w-3.5" />
          我的收藏 ({favoriteItems.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('published')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            tab === 'published'
              ? 'bg-zinc-950 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FileText className="h-3.5 w-3.5" />
          我的发布 ({myPublishedItems.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('reports')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            tab === 'reports'
              ? 'bg-zinc-950 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Flag className="h-3.5 w-3.5" />
          举报与纠错记录 ({reports.length})
        </button>
      </div>

      {/* 我的收藏 */}
      {tab === 'favorites' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {favoriteItems.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center text-sm text-slate-500">
              暂无收藏，浏览资料或竞赛时点击右上角书签即可收藏。
            </div>
          ) : (
            favoriteItems.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                showSectionBadge
                isFavorite
                onToggleFavorite={onToggleFavorite}
                onSelect={onSelectItem}
              />
            ))
          )}
        </div>
      )}

      {/* 我的发布 */}
      {tab === 'published' && (
        <div className="space-y-3">
          {myPublishedItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center text-sm text-slate-500">
              你还没有发布过校园信息，点击右上角「发布信息」即可投稿。
            </div>
          ) : (
            myPublishedItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1 cursor-pointer" onClick={() => onSelectItem(item)}>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={item.status} />
                    <span className="text-xs text-slate-400">发布于 {item.publishedAt}</span>
                  </div>
                  <h3 className="mt-1.5 truncate text-sm font-bold text-zinc-950">
                    {item.title}
                  </h3>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {item.status !== 'expired' ? (
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(item.id, 'expired')}
                      className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
                    >
                      下架
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(item.id, 'pending')}
                      className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700"
                    >
                      <RefreshCw className="h-3 w-3" />
                      重新上架
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3 w-3" />
                    删除
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* 举报与纠错记录 */}
      {tab === 'reports' && (
        <div className="space-y-3">
          {reports.map((rep) => (
            <div
              key={rep.id}
              className="rounded-2xl border border-slate-200 bg-white p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700">
                  {rep.reason}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                    rep.status === 'resolved'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {rep.status === 'resolved' ? '已核实处理' : '待管理员核查'}
                </span>
              </div>
              <div className="mt-2 text-sm font-semibold text-zinc-900">{rep.itemTitle}</div>
              <p className="mt-1 text-xs text-slate-600">{rep.detail}</p>
              {rep.resolution && (
                <div className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-emerald-700">
                  处理结果：{rep.resolution}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 未来扩展路线图 + 站长专属入口 */}
      <div className="rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-900 to-zinc-900 p-5 text-white">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
            <Sparkles className="h-4 w-4" />
            平台持续演进中 · 即将上线功能
          </div>
          {currentUser.role !== 'admin' && (
            <button
              type="button"
              onClick={onGoAdmin}
              className="text-[11px] text-zinc-500 transition hover:text-zinc-300"
            >
              站长登录
            </button>
          )}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-zinc-300 sm:grid-cols-3">
          <span className="rounded-lg bg-white/10 px-3 py-2">社团及学生组织招新</span>
          <span className="rounded-lg bg-white/10 px-3 py-2">竞赛智能组队匹配</span>
          <span className="rounded-lg bg-white/10 px-3 py-2">二手物品校内代卖</span>
          <span className="rounded-lg bg-white/10 px-3 py-2">校园周边商家服务</span>
          <span className="rounded-lg bg-white/10 px-3 py-2">校园活动日历订阅</span>
          <span className="rounded-lg bg-white/10 px-3 py-2">学院个性化信息推荐</span>
        </div>
      </div>
    </div>
  );
}

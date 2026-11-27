import { useState, useMemo } from 'react';
import {
  ShieldCheck,
  BarChart3,
  CheckCircle2,
  Trash2,
  Clock,
  Flag,
  FolderCog,
  Plus,
  X,
  RotateCcw,
  Users,
  Search,
  Laptop,
  Smartphone,
} from 'lucide-react';
import type {
  CampusItem,
  CategoryConfig,
  LoginRecord,
  ReportItem,
  UserAccount,
  VerifyStatus,
} from '../types/campus';
import { SECTION_META } from '../hooks/useCampusStore';
import { StatusBadge } from './StatusBadge';

function countPublishedByUser(items: CampusItem[], user: LoginRecord): number {
  return items.filter((item) => {
    if (user.userId) {
      return item.authorId === user.userId;
    }
    if (user.role === 'admin') {
      return !item.authorId.startsWith('stu_') && item.authorName === user.name;
    }
    if (item.authorId.startsWith('stu_') || item.authorId.startsWith('admin')) {
      return false;
    }
    if (item.authorName !== user.name) {
      return false;
    }
    if (item.study?.college && item.study.college !== user.college) {
      return false;
    }
    return true;
  }).length;
}

interface AdminDashboardViewProps {
  currentUser: UserAccount | null;
  items: CampusItem[];
  reports: ReportItem[];
  categories: CategoryConfig;
  loginRecords?: LoginRecord[];
  onDeleteLoginRecord?: (id: string) => void;
  onLoginAdminWithCode: (code: string) => boolean;
  onUpdateStatus: (id: string, status: VerifyStatus) => void;
  onUpdateExpiry: (id: string, expiresAt: string) => void;
  onDeleteItem: (id: string) => void;
  onResolveReport: (
    reportId: string,
    resolution: string,
    markItemStatus?: VerifyStatus
  ) => void;
  onAddCategory: (key: keyof CategoryConfig, value: string) => void;
  onRemoveCategory: (key: keyof CategoryConfig, value: string) => void;
  onResetDemo: () => void;
  onSelectItem: (item: CampusItem) => void;
}

export function AdminDashboardView({
  currentUser,
  items,
  reports,
  categories,
  loginRecords = [],
  onDeleteLoginRecord,
  onLoginAdminWithCode,
  onUpdateStatus,
  onUpdateExpiry,
  onDeleteItem,
  onResolveReport,
  onAddCategory,
  onRemoveCategory,
  onResetDemo,
  onSelectItem,
}: AdminDashboardViewProps) {
  const [adminTab, setAdminTab] = useState<'review' | 'all' | 'reports' | 'categories' | 'users'>('review');
  const [newCatValue, setNewCatValue] = useState('');
  const [activeCatKey, setActiveCatKey] = useState<keyof CategoryConfig>('studyColleges');
  const [adminCode, setAdminCode] = useState('');
  const [authError, setAuthError] = useState(false);
  const [userQuery, setUserQuery] = useState('');
  const [userCollegeFilter, setUserCollegeFilter] = useState('全部学院');
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | 'student' | 'admin'>('all');

  const studentLoginRecords = useMemo(
    () => loginRecords.filter((r) => r.role !== 'admin'),
    [loginRecords]
  );

  const filteredUsers = useMemo(() => {
    return loginRecords.filter((user) => {
      const matchRole = userRoleFilter === 'all' || user.role === userRoleFilter;
      const matchCollege =
        userCollegeFilter === '全部学院' || user.college === userCollegeFilter;
      const matchSearch =
        !userQuery.trim() ||
        user.name.toLowerCase().includes(userQuery.trim().toLowerCase()) ||
        user.college.toLowerCase().includes(userQuery.trim().toLowerCase()) ||
        user.device.toLowerCase().includes(userQuery.trim().toLowerCase());
      return matchRole && matchCollege && matchSearch;
    });
  }, [loginRecords, userRoleFilter, userCollegeFilter, userQuery]);

  const handleAdminAuth = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = onLoginAdminWithCode(adminCode);
    if (!ok) {
      setAuthError(true);
    } else {
      setAuthError(false);
      setAdminCode('');
    }
  };

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="mx-auto max-w-md py-10">
        <form
          onSubmit={handleAdminAuth}
          className="rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-950 text-cyan-300">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-lg font-bold text-zinc-950">站长管理后台鉴权</h1>
          <p className="mt-1.5 text-xs text-slate-500">
            本后台仅限站长本人访问，普通学生无权进入。请输入站长管理口令：
          </p>
          <input
            type="password"
            required
            value={adminCode}
            onChange={(e) => {
              setAdminCode(e.target.value);
              setAuthError(false);
            }}
            placeholder="请输入站长管理口令"
            className="mt-4 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
          />
          {authError && (
            <p className="mt-2 text-xs font-medium text-rose-600">
              口令错误，拒绝访问管理后台
            </p>
          )}
          <button
            type="submit"
            className="mt-4 w-full rounded-xl bg-zinc-950 py-2.5 text-sm font-semibold text-white hover:bg-blue-600"
          >
            验证并进入管理后台
          </button>
        </form>
      </div>
    );
  }

  const pendingItems = items.filter((i) => i.status === 'pending');
  const verifiedItems = items.filter((i) => i.status === 'verified');
  const expiredItems = items.filter((i) => i.status === 'expired');
  const pendingReports = reports.filter((r) => r.status === 'pending');
  const totalViews = items.reduce((sum, it) => sum + it.views, 0);

  const handleAddCat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatValue.trim()) return;
    onAddCategory(activeCatKey, newCatValue);
    setNewCatValue('');
  };

  return (
    <div className="space-y-6 pb-8">
      {/* 顶部标题 */}
      <div className="flex flex-col justify-between gap-3 rounded-3xl bg-zinc-950 p-5 text-white sm:flex-row sm:items-center sm:p-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
            <ShieldCheck className="h-4 w-4" />
            河科汇 · 校园信息管理后台
          </div>
          <h1 className="mt-1 text-xl font-bold">内容审核、有效期与运营数据中心</h1>
        </div>
        <button
          type="button"
          onClick={onResetDemo}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-medium text-white hover:bg-white/20"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          恢复初始演示数据
        </button>
      </div>

      {/* 运营数据统计卡片 */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">全站信息总量</div>
          <div className="mt-1 text-2xl font-bold text-zinc-950">{items.length}</div>
          <div className="mt-1 text-[11px] text-emerald-600">
            已核实 {verifiedItems.length} · 已过期 {expiredItems.length}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">待审核投稿</div>
          <div className="mt-1 text-2xl font-bold text-amber-600">{pendingItems.length}</div>
          <div className="mt-1 text-[11px] text-slate-500">需人工核验来源与真实性</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">待处理举报/纠错</div>
          <div className="mt-1 text-2xl font-bold text-rose-600">{pendingReports.length}</div>
          <div className="mt-1 text-[11px] text-slate-500">累计反馈 {reports.length} 条</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">实名登录学生</div>
          <div className="mt-1 text-2xl font-bold text-indigo-600">{studentLoginRecords.length}</div>
          <div className="mt-1 text-[11px] text-slate-500">
            覆盖 {new Set(studentLoginRecords.map((r) => r.college)).size} 个学院/书院
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">全站累计访问量</div>
          <div className="mt-1 text-2xl font-bold text-blue-600">{totalViews}</div>
          <div className="mt-1 text-[11px] text-slate-500">多板块活跃浏览</div>
        </div>
      </div>

      {/* 板块分布统计条 */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex items-center gap-1.5 text-xs font-bold text-zinc-900">
          <BarChart3 className="h-4 w-4 text-blue-600" />
          各板块信息占比分布
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {(['study', 'competition', 'official'] as const).map((sec) => {
            const count = items.filter((i) => i.section === sec).length;
            const pct = items.length ? Math.round((count / items.length) * 100) : 0;
            return (
              <div key={sec} className="rounded-xl bg-slate-50 p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-zinc-800">{SECTION_META[sec].shortLabel}</span>
                  <span className="text-slate-500">{count} 条 ({pct}%)</span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-zinc-950"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 管理功能选项卡 */}
      <div className="flex gap-2 overflow-x-auto border-b border-slate-200 pb-2 no-scrollbar">
        <button
          type="button"
          onClick={() => setAdminTab('review')}
          className={`shrink-0 rounded-xl px-4 py-2 text-xs font-semibold ${
            adminTab === 'review' ? 'bg-zinc-950 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          投稿审核队列 ({pendingItems.length})
        </button>
        <button
          type="button"
          onClick={() => setAdminTab('all')}
          className={`shrink-0 rounded-xl px-4 py-2 text-xs font-semibold ${
            adminTab === 'all' ? 'bg-zinc-950 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          全量信息与有效期管理 ({items.length})
        </button>
        <button
          type="button"
          onClick={() => setAdminTab('reports')}
          className={`shrink-0 rounded-xl px-4 py-2 text-xs font-semibold ${
            adminTab === 'reports' ? 'bg-zinc-950 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          举报与纠错处理 ({pendingReports.length})
        </button>
        <button
          type="button"
          onClick={() => setAdminTab('categories')}
          className={`shrink-0 rounded-xl px-4 py-2 text-xs font-semibold ${
            adminTab === 'categories'
              ? 'bg-zinc-950 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          信息分类管理
        </button>
        <button
          type="button"
          onClick={() => setAdminTab('users')}
          className={`shrink-0 rounded-xl px-4 py-2 text-xs font-semibold ${
            adminTab === 'users'
              ? 'bg-zinc-950 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          登录者与访客档案 ({loginRecords.length})
        </button>
      </div>

      {/* 1. 投稿审核 */}
      {adminTab === 'review' && (
        <div className="space-y-3">
          {pendingItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center text-sm text-slate-500">
              当前暂无待审核的用户投稿，所有信息均已核验完毕。
            </div>
          ) : (
            pendingItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-200 bg-white p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1 cursor-pointer" onClick={() => onSelectItem(item)}>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                      {SECTION_META[item.section].shortLabel}
                    </span>
                    <StatusBadge status={item.status} />
                    <span className="text-xs text-slate-400">投稿人：{item.authorName}</span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-zinc-950">{item.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">{item.summary}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(item.id, 'verified')}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    核实通过
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(item.id, 'expired')}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
                  >
                    驳回/下架
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* 2. 全量管理与有效期 */}
      {adminTab === 'all' && (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                    {SECTION_META[item.section].shortLabel}
                  </span>
                  <StatusBadge status={item.status} />
                  <span className="text-xs text-slate-400">来源：{item.source}</span>
                </div>
                <h3
                  onClick={() => onSelectItem(item)}
                  className="mt-1.5 cursor-pointer truncate text-sm font-bold text-zinc-950 hover:text-blue-600"
                >
                  {item.title}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600">
                  <Clock className="h-3.5 w-3.5" />
                  有效期
                  <input
                    type="date"
                    value={item.expiresAt}
                    onChange={(e) => onUpdateExpiry(item.id, e.target.value)}
                    className="bg-transparent font-medium text-zinc-900 outline-none"
                  />
                </label>

                <select
                  value={item.status}
                  onChange={(e) => onUpdateStatus(item.id, e.target.value as VerifyStatus)}
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-800"
                >
                  <option value="verified">已核实</option>
                  <option value="pending">待核实</option>
                  <option value="expired">已过期/下架</option>
                </select>

                <button
                  type="button"
                  onClick={() => onDeleteItem(item.id)}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  删除
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. 举报处理 */}
      {adminTab === 'reports' && (
        <div className="space-y-3">
          {reports.map((rep) => (
            <div key={rep.id} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Flag className="h-4 w-4 text-rose-500" />
                  <span className="rounded bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700">
                    {rep.reason}
                  </span>
                  <span className="text-xs text-slate-400">
                    举报人：{rep.reporterName} · {rep.createdAt}
                  </span>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    rep.status === 'resolved'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {rep.status === 'resolved' ? '已处理' : '待处理'}
                </span>
              </div>
              <div className="mt-2 text-sm font-bold text-zinc-950">{rep.itemTitle}</div>
              <p className="mt-1 text-xs text-slate-600">{rep.detail}</p>

              {rep.status === 'pending' ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onResolveReport(rep.id, '管理员已核实问题并将原信息下架处理。', 'expired')
                    }
                    className="rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    核实并下架原信息
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onResolveReport(rep.id, '已核对并修正信息内容，恢复「已核实」状态。', 'verified')
                    }
                    className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    纠错并标记已核实
                  </button>
                </div>
              ) : (
                <div className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-emerald-700">
                  处理记录：{rep.resolution}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 4. 分类管理 */}
      {adminTab === 'categories' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-4 flex items-center gap-2 text-sm font-bold text-zinc-950">
            <FolderCog className="h-4 w-4 text-blue-600" />
            四大板块分类标签配置
          </div>

          <div className="mb-4 flex flex-wrap gap-2">
            {(
              [
                ['studyColleges', '学习资料 · 学院'],
                ['competitionLevels', '竞赛项目 · 级别'],
                ['jobTypes', '兼职就业 · 类型'],
                ['marketCategories', '二手交易 · 分类'],
                ['officialDepartments', '官网信息 · 部门'],
              ] as [keyof CategoryConfig, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveCatKey(key)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold ${
                  activeCatKey === key
                    ? 'bg-zinc-950 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {categories[activeCatKey].map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-zinc-800"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => onRemoveCategory(activeCatKey, tag)}
                  className="text-slate-400 hover:text-rose-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>

          <form onSubmit={handleAddCat} className="mt-4 flex gap-2">
            <input
              type="text"
              value={newCatValue}
              onChange={(e) => setNewCatValue(e.target.value)}
              placeholder="输入新分类名称（如：农学院 / 校级重点实验室）"
              className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-zinc-950 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-600"
            >
              <Plus className="h-3.5 w-3.5" />
              添加分类
            </button>
          </form>
        </div>
      )}

      {/* 5. 登录者与访客档案 */}
      {adminTab === 'users' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[180px] max-w-xs">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                  placeholder="搜索学生姓名、学院或访问设备..."
                  className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs outline-none focus:border-blue-500"
                />
              </div>
              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value as 'all' | 'student' | 'admin')}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-500 bg-white"
              >
                <option value="all">全部角色</option>
                <option value="student">仅看学生</option>
                <option value="admin">仅看站长</option>
              </select>
              <select
                value={userCollegeFilter}
                onChange={(e) => setUserCollegeFilter(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-500 bg-white"
              >
                <option value="全部学院">全部学院</option>
                {Array.from(new Set(loginRecords.map((r) => r.college))).map((col) => (
                  <option key={col} value={col}>
                    {col}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500">
              <span>
                共记录 <strong className="text-zinc-950">{studentLoginRecords.length}</strong> 位学生
              </span>
              <span>•</span>
              <span>
                覆盖 <strong className="text-zinc-950">{new Set(studentLoginRecords.map((r) => r.college)).size}</strong> 个学院
              </span>
              {loginRecords.length > studentLoginRecords.length && (
                <>
                  <span>•</span>
                  <span className="text-purple-700">
                    站长 {loginRecords.length - studentLoginRecords.length} 条
                  </span>
                </>
              )}
            </div>
          </div>

          {filteredUsers.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-white py-12 text-center">
              <Users className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-2 text-sm font-semibold text-slate-600">未找到符合条件的登录记录</p>
              {(userQuery || userCollegeFilter !== '全部学院' || userRoleFilter !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setUserQuery('');
                    setUserCollegeFilter('全部学院');
                    setUserRoleFilter('all');
                  }}
                  className="mt-3 inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  重置筛选
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredUsers.map((user) => {
                const publishedCount = countPublishedByUser(items, user);
                return (
                  <div
                    key={user.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 transition-all hover:border-slate-300 hover:shadow-xs"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-sm font-bold text-white shadow-xs">
                            {user.avatarText}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-sm text-zinc-950">{user.name}</span>
                              <span
                                className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                                  user.role === 'admin'
                                    ? 'bg-purple-100 text-purple-700'
                                    : 'bg-emerald-50 text-emerald-700'
                                }`}
                              >
                                {user.role === 'admin' ? '站长' : '实名认证'}
                              </span>
                            </div>
                            <div className="mt-0.5 text-xs text-slate-500 truncate max-w-[180px]">
                              {user.college}
                            </div>
                          </div>
                        </div>

                        {onDeleteLoginRecord && (
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`确认删除 ${user.name} 的登录记录吗？`)) {
                                onDeleteLoginRecord(user.id);
                              }
                            }}
                            className="rounded-lg p-1 text-slate-300 hover:bg-rose-50 hover:text-rose-600"
                            title="移除记录"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>

                      <div className="mt-3.5 space-y-1.5 rounded-xl bg-slate-50 p-2.5 text-[11px] text-slate-600">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">最近登录</span>
                          <span className="font-medium text-zinc-700">{user.loginTime}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">访问设备</span>
                          <span className="inline-flex items-center gap-1 font-medium text-zinc-700 truncate max-w-[150px]">
                            {user.device.includes('移动') ? (
                              <Smartphone className="h-3 w-3 text-slate-500" />
                            ) : (
                              <Laptop className="h-3 w-3 text-slate-500" />
                            )}
                            {user.device}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">站内投稿</span>
                          <span className="font-semibold text-blue-600">
                            {publishedCount > 0 ? `${publishedCount} 篇发布` : '暂无投稿'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

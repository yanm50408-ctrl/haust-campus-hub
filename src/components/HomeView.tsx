import {
  BookOpen,
  Megaphone,
  MessageSquare,
  ShoppingBag,
  Search,
  ArrowRight,
  Clock,
  ChevronRight,
  Download,
  X,
} from 'lucide-react';
import type { CampusItem, SectionType, SiteAnnouncement } from '../types/campus';
import { ACTIVE_SECTIONS, getDaysRemaining } from '../hooks/useCampusStore';
import { ItemCard } from './ItemCard';

interface HomeViewProps {
  items: CampusItem[];
  announcement?: SiteAnnouncement | null;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onNavigateSection: (section: SectionType | 'forum' | 'life') => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onSelectItem: (item: CampusItem) => void;
  onOpenPublish: () => void;
  forumCount?: number;
}

const SECTION_CARDS: {
  key: SectionType | 'forum' | 'life';
  title: string;
  subtitle: string;
  icon: typeof BookOpen;
  iconBg: string;
  ring: string;
}[] = [
  {
    key: 'study',
    title: '学习资料',
    subtitle: '真题笔记 · PDF 下载',
    icon: BookOpen,
    iconBg: 'bg-gradient-to-br from-blue-600 to-cyan-500',
    ring: 'hover:border-blue-300',
  },
  {
    key: 'life',
    title: '兼职/二手',
    subtitle: '校内兼职 · 闲置转让',
    icon: ShoppingBag,
    iconBg: 'bg-gradient-to-br from-emerald-500 to-teal-500',
    ring: 'hover:border-emerald-300',
  },
  {
    key: 'forum',
    title: '校园论坛',
    subtitle: '吐槽交流 · 组队互助',
    icon: MessageSquare,
    iconBg: 'bg-gradient-to-br from-violet-600 to-indigo-500',
    ring: 'hover:border-violet-300',
  },
  {
    key: 'official',
    title: '官网信息',
    subtitle: '教务考务 · 官方公告',
    icon: Megaphone,
    iconBg: 'bg-gradient-to-br from-cyan-600 to-sky-500',
    ring: 'hover:border-cyan-300',
  },
];

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

export function HomeView({
  items,
  announcement = null,
  searchQuery,
  onSearchChange,
  onNavigateSection,
  favorites,
  onToggleFavorite,
  onSelectItem,
  onOpenPublish,
  forumCount = 0,
}: HomeViewProps) {
  const activeItems = items.filter((i) => ACTIVE_SECTIONS.includes(i.section));
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const searchResults = normalizedQuery
    ? activeItems.filter((item) => {
        const haystack = [
          item.title,
          item.summary,
          item.content,
          item.source,
          ...item.tags,
          item.study?.college,
          item.study?.course,
          item.study?.major,
          item.official?.department,
          item.official?.category,
          item.official?.docNumber,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(normalizedQuery);
      })
    : [];

  const liveItems = activeItems.filter((i) => i.status !== 'expired');
  const byDate = (a: CampusItem, b: CampusItem) => b.publishedAt.localeCompare(a.publishedAt);

  const latestStudy = liveItems.filter((i) => i.section === 'study').sort(byDate).slice(0, 4);
  const latestOfficial = liveItems
    .filter((i) => i.section === 'official')
    .sort((a, b) => {
      const pin = Number(!!b.official?.isPinned) - Number(!!a.official?.isPinned);
      return pin !== 0 ? pin : byDate(a, b);
    })
    .slice(0, 5);

  const urgentDeadlines = liveItems.filter((i) => {
    const d = getDaysRemaining(i.expiresAt);
    return d >= 0 && d <= 20;
  });

  const totalDownloads = liveItems.reduce((sum, i) => sum + (i.study?.downloads || 0), 0);
  const studyCount = liveItems.filter((i) => i.section === 'study').length;
  const officialCount = liveItems.filter((i) => i.section === 'official').length;

  const now = new Date();
  const dateLabel = `${now.getMonth() + 1} 月 ${now.getDate()} 日 · 星期${WEEKDAYS[now.getDay()]}`;
  const hotKeywords = ['高等数学', '数据结构', '大学物理', '考研英语', '期末考试'];

  const showAnnouncement = Boolean(
    announcement && announcement.isActive && announcement.content.trim().length > 0
  );

  return (
    <div className="space-y-6 pb-6 md:space-y-8">
      {/* 欢迎 + 搜索区（浅色极简，无大横幅） */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-xs md:p-6 lg:p-7">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400">{dateLabel}</p>
            <h1 className="mt-1 text-xl font-bold tracking-tight text-zinc-950 md:text-2xl">
              同学你好，今天想找点什么？
            </h1>
          </div>
          {/* 数据概览：平板/电脑显示 */}
          <div className="hidden gap-2 md:flex">
            {[
              { label: '学习资料', value: studyCount },
              { label: '官网通知', value: officialCount },
              { label: '累计下载', value: totalDownloads },
            ].map((s) => (
              <div key={s.label} className="min-w-[96px] rounded-2xl bg-slate-50 px-4 py-2.5">
                <div className="text-lg font-bold tabular-nums text-zinc-950">{s.value}</div>
                <div className="text-[11px] text-slate-500">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2.5 md:mt-5 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="搜索课程资料、兼职二手、通知..."
              className="h-11 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-10 pr-10 text-sm text-zinc-950 placeholder-slate-400 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 md:h-12 md:pl-11"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="清空搜索"
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-zinc-900"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onOpenPublish}
            className="hidden h-12 shrink-0 items-center justify-center gap-1.5 rounded-2xl bg-zinc-950 px-6 text-sm font-semibold text-white transition hover:bg-blue-600 md:inline-flex"
          >
            分享资料
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* 热门搜索词：自动换行不截断 */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-slate-400">热门：</span>
          {hotKeywords.map((kw) => (
            <button
              key={kw}
              type="button"
              onClick={() => onSearchChange(kw)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors md:px-3 md:text-xs ${
                searchQuery === kw
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {kw}
            </button>
          ))}
        </div>
      </section>

      {/* 站主公告：仅在站主发布且处于启用状态时显示 */}
      {showAnnouncement && announcement && (
        <section
          aria-label="站主公告"
          className="rounded-3xl border border-blue-200/80 bg-gradient-to-r from-blue-50/90 via-cyan-50/70 to-white p-4 shadow-xs md:p-5"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-sm shadow-blue-600/20">
              <Megaphone className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                  站主公告
                </span>
                <h2 className="text-sm font-bold text-zinc-950 md:text-base">
                  {announcement.title || '站主公告'}
                </h2>
                <span className="text-[11px] text-slate-400">
                  {announcement.updatedAt || announcement.publishedAt} · {announcement.authorName}
                </span>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-zinc-800 md:text-sm">
                {announcement.content}
              </p>
            </div>
          </div>
        </section>
      )}

      {normalizedQuery ? (
        /* 全站搜索结果 */
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-zinc-950 md:text-lg">
              搜索结果 <span className="text-slate-400">（{searchResults.length}）</span>
            </h2>
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="text-xs font-medium text-blue-600 hover:underline"
            >
              清空搜索
            </button>
          </div>

          {searchResults.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center text-sm text-slate-500">
              未找到与 “{searchQuery}” 相关的内容，换个关键词试试。
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
              {searchResults.map((item) => (
                <ItemCard
                  key={item.id}
                  item={item}
                  showSectionBadge
                  isFavorite={favorites.includes(item.id)}
                  onToggleFavorite={onToggleFavorite}
                  onSelect={onSelectItem}
                />
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          {/* 核心板块入口：手机端 2x2 舒展宫格 / 电脑端 4 列 */}
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
            {SECTION_CARDS.map((card) => {
              const Icon = card.icon;
              const count =
                card.key === 'forum'
                  ? (forumCount ?? 0)
                  : card.key === 'life'
                    ? liveItems.filter((i) => i.section === 'job' || i.section === 'market').length
                    : liveItems.filter((i) => i.section === card.key).length;
              return (
                <button
                  key={card.key}
                  type="button"
                  onClick={() => onNavigateSection(card.key)}
                  className={`group flex flex-col items-start gap-2.5 rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left transition-all active:scale-[0.98] sm:flex-row sm:items-center sm:gap-3.5 sm:rounded-3xl sm:p-4 md:hover:-translate-y-0.5 md:hover:shadow-lg md:hover:shadow-slate-200/60 ${card.ring}`}
                >
                  <div className="flex w-full items-center justify-between sm:w-auto">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${card.iconBg} text-white shadow-sm sm:h-11 sm:w-11`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-slate-600 sm:hidden">
                      {count}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-bold text-zinc-950 sm:text-[15px]">
                        {card.title}
                      </span>
                      <span className="hidden rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-slate-600 sm:inline-block">
                        {count}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500 sm:text-xs">
                      {card.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </section>

          {/* 近期截止提醒 */}
          {urgentDeadlines.length > 0 && (
            <section className="rounded-3xl border border-amber-200/70 bg-amber-50/60 p-4 md:p-5">
              <div className="mb-3 flex items-center gap-1.5 text-xs font-bold text-amber-800">
                <Clock className="h-4 w-4" />
                近期截止提醒
              </div>
              <div className="-mx-1 flex gap-2.5 overflow-x-auto px-1 pb-1 no-scrollbar md:grid md:grid-cols-2 md:overflow-visible xl:grid-cols-4">
                {urgentDeadlines.slice(0, 4).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectItem(item)}
                    className="flex w-[240px] shrink-0 flex-col rounded-2xl border border-amber-200/70 bg-white px-3.5 py-3 text-left transition hover:border-amber-400 md:w-auto"
                  >
                    <span className="line-clamp-1 text-xs font-semibold text-zinc-900">{item.title}</span>
                    <span className="mt-1 text-[11px] text-amber-700">
                      截止 {item.expiresAt} · 剩 {getDaysRemaining(item.expiresAt)} 天
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* 内容区：电脑双栏（资料 + 通知侧栏），平板/手机上下堆叠 */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
            <section className="lg:col-span-2">
              <div className="mb-3 flex items-end justify-between">
                <div>
                  <h2 className="text-base font-bold text-zinc-950 md:text-lg">最新学习资料</h2>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                    <Download className="h-3 w-3" />
                    全部为 PDF，点开即可下载
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateSection('study')}
                  className="inline-flex items-center gap-0.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  全部资料
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                {latestStudy.map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    isFavorite={favorites.includes(item.id)}
                    onToggleFavorite={onToggleFavorite}
                    onSelect={onSelectItem}
                  />
                ))}
              </div>
            </section>

            <aside>
              <div className="mb-3 flex items-end justify-between">
                <div>
                  <h2 className="text-base font-bold text-zinc-950 md:text-lg">官网通知</h2>
                  <p className="mt-0.5 text-xs text-slate-500">教务处 · 学工部 · 图书馆</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateSection('official')}
                  className="inline-flex items-center gap-0.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  更多
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="divide-y divide-slate-100 overflow-hidden rounded-3xl border border-slate-200/80 bg-white md:grid md:grid-cols-2 md:divide-y-0 lg:block lg:divide-y">
                {latestOfficial.map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    variant="row"
                    isFavorite={favorites.includes(item.id)}
                    onToggleFavorite={onToggleFavorite}
                    onSelect={onSelectItem}
                  />
                ))}
              </div>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}

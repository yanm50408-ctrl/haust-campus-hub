import {
  BookOpen,
  Trophy,
  Megaphone,
  Search,
  ArrowRight,
  Clock,
} from 'lucide-react';
import type { CampusItem, SectionType } from '../types/campus';
import { ACTIVE_SECTIONS, getDaysRemaining } from '../hooks/useCampusStore';
import { ItemCard } from './ItemCard';

interface HomeViewProps {
  items: CampusItem[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onNavigateSection: (section: SectionType) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onSelectItem: (item: CampusItem) => void;
  onOpenPublish: () => void;
}

const SECTION_CARDS: {
  key: SectionType;
  title: string;
  subtitle: string;
  icon: typeof BookOpen;
  gradient: string;
}[] = [
  {
    key: 'study',
    title: '学习资料区',
    subtitle: '期末真题 · 课程笔记 · 考研',
    icon: BookOpen,
    gradient: 'from-blue-600 to-cyan-500',
  },
  {
    key: 'competition',
    title: '竞赛项目区',
    subtitle: '双创赛事 · 科研 · 组队',
    icon: Trophy,
    gradient: 'from-indigo-600 to-violet-500',
  },
  {
    key: 'official',
    title: '官网信息发布',
    subtitle: '教务通知 · 评奖评优 · 公告',
    icon: Megaphone,
    gradient: 'from-cyan-600 to-sky-500',
  },
];

export function HomeView({
  items,
  searchQuery,
  onSearchChange,
  onNavigateSection,
  favorites,
  onToggleFavorite,
  onSelectItem,
  onOpenPublish,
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
          item.competition?.level,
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

  const latestItems = [...activeItems]
    .filter((i) => i.status !== 'expired')
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 6);

  const urgentDeadlines = activeItems.filter((i) => {
    if (i.status === 'expired') return false;
    const d = getDaysRemaining(i.expiresAt);
    return d >= 0 && d <= 20;
  });

  return (
    <div className="space-y-6 pb-6">
      {/* 极简搜索条（已移除大块黑色横幅，直达核心服务） */}
      <section className="flex flex-col gap-2.5 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="搜索高数真题、挑战杯、期末考务通知、课程笔记..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-zinc-950 placeholder-slate-400 outline-none transition focus:border-blue-500 focus:bg-white"
          />
        </div>
        <button
          type="button"
          onClick={onOpenPublish}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-600"
        >
          快速投稿 / 发布
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>

      {/* 如果正在搜索，优先展示全站搜索结果 */}
      {normalizedQuery ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-zinc-950">
              全站搜索结果（{searchResults.length}）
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
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center text-sm text-slate-500">
              未找到与 “{searchQuery}” 相关的校园信息，试试切换关键词或直接发布求助/分享帖。
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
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
          {/* 核心服务板块入口 */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-zinc-950">核心服务板块</h2>
              <span className="text-xs text-slate-500">独立分区 · 精准筛选</span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
              {SECTION_CARDS.map((card) => {
                const Icon = card.icon;
                const count = activeItems.filter(
                  (i) => i.section === card.key && i.status !== 'expired'
                ).length;
                return (
                  <button
                    key={card.key}
                    type="button"
                    onClick={() => onNavigateSection(card.key)}
                    className="group flex flex-col items-start rounded-2xl border border-slate-200 bg-white p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-900/30 hover:shadow-md"
                  >
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${card.gradient} text-white shadow-sm`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="mt-3 flex w-full items-center justify-between">
                      <span className="text-sm font-bold text-zinc-950 group-hover:text-blue-700 sm:text-base">
                        {card.title}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {count}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500 sm:text-xs">{card.subtitle}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 即将截止提醒栏 */}
          {urgentDeadlines.length > 0 && (
            <section className="rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4">
              <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-amber-800">
                <Clock className="h-4 w-4" />
                近期截止 / 有效期提醒
              </div>
              <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                {urgentDeadlines.slice(0, 4).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectItem(item)}
                    className="flex min-w-[230px] shrink-0 flex-col rounded-xl border border-amber-200/80 bg-white px-3.5 py-2.5 text-left transition hover:border-amber-400"
                  >
                    <span className="line-clamp-1 text-xs font-semibold text-zinc-900">
                      {item.title}
                    </span>
                    <span className="mt-1 text-[11px] text-amber-700">
                      截止：{item.expiresAt}（剩 {getDaysRemaining(item.expiresAt)} 天）
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* 最新校园动态 */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-zinc-950">最新校园动态</h2>
              <span className="text-xs text-slate-500">按发布时间实时排序</span>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {latestItems.map((item) => (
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
          </section>
        </>
      )}
    </div>
  );
}

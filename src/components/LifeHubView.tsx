import { useMemo, useState } from 'react';
import {
  Briefcase,
  ShoppingBag,
  Search,
  Plus,
  MapPin,
  Clock,
  Eye,
  Bookmark,
  Tag,
} from 'lucide-react';
import type { CampusItem, CategoryConfig, SectionType } from '../types/campus';
import { StatusBadge } from './StatusBadge';

interface LifeHubViewProps {
  items: CampusItem[];
  categories: CategoryConfig;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onSelectItem: (item: CampusItem) => void;
  onOpenPublish: (section: SectionType) => void;
}

type LifeTab = 'all' | 'job' | 'market';

export function LifeHubView({
  items,
  categories,
  favorites,
  onToggleFavorite,
  onSelectItem,
  onOpenPublish,
}: LifeHubViewProps) {
  const [activeTab, setActiveTab] = useState<LifeTab>('all');
  const [subFilter, setSubFilter] = useState<string>('全部');
  const [campusFilter, setCampusFilter] = useState<string>('全部校区');
  const [searchQuery, setSearchQuery] = useState('');

  const lifeItems = useMemo(() => {
    return items.filter((item) => item.section === 'job' || item.section === 'market');
  }, [items]);

  const subFilterOptions = useMemo(() => {
    if (activeTab === 'job') return ['全部', ...categories.jobTypes];
    if (activeTab === 'market') return ['全部', ...categories.marketCategories, '出售', '求购'];
    return ['全部', ...categories.jobTypes, ...categories.marketCategories];
  }, [activeTab, categories]);

  const filteredItems = useMemo(() => {
    return lifeItems.filter((item) => {
      if (activeTab !== 'all' && item.section !== activeTab) return false;

      if (subFilter !== '全部') {
        if (item.section === 'job') {
          if (item.job?.jobType !== subFilter) return false;
        } else if (item.section === 'market') {
          if (subFilter === '出售' || subFilter === '求购') {
            if (item.market?.tradeType !== subFilter) return false;
          } else if (item.market?.category !== subFilter) {
            return false;
          }
        }
      }

      if (campusFilter !== '全部校区') {
        const loc = item.section === 'job' ? item.job?.location || '' : item.market?.campus || '';
        if (!loc.includes(campusFilter.replace('校区', ''))) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${item.title} ${item.summary} ${item.content} ${item.tags.join(' ')} ${
          item.job?.location || ''
        } ${item.market?.campus || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [lifeItems, activeTab, subFilter, campusFilter, searchQuery]);

  const jobCount = lifeItems.filter((i) => i.section === 'job').length;
  const marketCount = lifeItems.filter((i) => i.section === 'market').length;

  return (
    <div className="space-y-6 pb-8">
      {/* 顶部功能区横幅 */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs md:p-7">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-emerald-600 text-white shadow-sm">
                <ShoppingBag className="h-4.5 w-4.5" />
              </span>
              <h1 className="text-xl font-bold tracking-tight text-zinc-950 md:text-2xl">
                校园兼职 · 二手售卖广场
              </h1>
            </div>
            <p className="mt-1.5 text-xs text-slate-500 md:text-sm">
              校内勤工助学、家教实习与毕业甩卖闲置好物面对面交易 ｜ 支持登录后自由发布与云端同步
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenPublish('job')}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-500 active:scale-95 sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              发布兼职招聘
            </button>
            <button
              type="button"
              onClick={() => onOpenPublish('market')}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-amber-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-amber-500 active:scale-95 sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              发布二手物品
            </button>
          </div>
        </div>

        {/* 板块切换 & 搜索 & 校区过滤 */}
        <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="flex shrink-0 items-center gap-1 rounded-2xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setActiveTab('all');
                setSubFilter('全部');
              }}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                activeTab === 'all'
                  ? 'bg-white text-zinc-950 shadow-sm'
                  : 'text-slate-500 hover:text-zinc-900'
              }`}
            >
              全部 ({lifeItems.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('job');
                setSubFilter('全部');
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                activeTab === 'job'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-500 hover:text-zinc-900'
              }`}
            >
              <Briefcase className="h-3.5 w-3.5" />
              校园兼职 ({jobCount})
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('market');
                setSubFilter('全部');
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                activeTab === 'market'
                  ? 'bg-white text-amber-700 shadow-sm'
                  : 'text-slate-500 hover:text-zinc-900'
              }`}
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              二手售卖 ({marketCount})
            </button>
          </div>

          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索兼职家教、图书馆助管、教材书籍、自行车、键盘..."
              className="h-10 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-xs text-zinc-900 placeholder-slate-400 outline-none focus:border-amber-500 focus:bg-white sm:text-sm"
            />
          </div>

          <div className="flex shrink-0 items-center gap-1 rounded-2xl bg-slate-100 p-1">
            {['全部校区', '开元校区', '西苑校区'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCampusFilter(c)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  campusFilter === c
                    ? 'bg-white text-zinc-950 shadow-sm'
                    : 'text-slate-500 hover:text-zinc-900'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* 二级分类标签 */}
        <div className="mt-3.5 flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {subFilterOptions.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setSubFilter(opt)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                subFilter === opt
                  ? 'bg-zinc-950 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </section>

      {/* 卡片列表 */}
      {filteredItems.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white/80 py-16 text-center">
          <p className="text-base font-bold text-zinc-900">暂无符合条件的兼职或二手信息</p>
          <p className="mt-1 text-xs text-slate-500">可尝试切换筛选标签，或点击右上方发布您的信息</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => {
            const isJob = item.section === 'job';
            const isFav = favorites.includes(item.id);
            return (
              <article
                key={item.id}
                onClick={() => onSelectItem(item)}
                className="group flex cursor-pointer flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                          isJob
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {isJob ? `💼 ${item.job?.jobType || '校园兼职'}` : `🛍️ ${item.market?.tradeType || '出售'} · ${item.market?.category || '二手好物'}`}
                      </span>
                      <StatusBadge status={item.status} />
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(item.id);
                      }}
                      className={`rounded-lg p-1.5 transition ${
                        isFav ? 'text-blue-600 bg-blue-50' : 'text-slate-400 hover:bg-slate-100'
                      }`}
                    >
                      <Bookmark className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  {/* 突出价格 / 薪资 */}
                  <div className="mt-3 flex items-baseline justify-between gap-2">
                    <h3 className="line-clamp-2 text-[15px] font-bold leading-snug text-zinc-950 group-hover:text-blue-600">
                      {item.title}
                    </h3>
                  </div>

                  <div className="mt-2">
                    {isJob && item.job && (
                      <span className="inline-block rounded-xl bg-emerald-50/80 px-2.5 py-1 text-xs font-extrabold text-emerald-700">
                        {item.job.salary}
                      </span>
                    )}
                    {!isJob && item.market && (
                      <div className="flex items-baseline gap-2">
                        <span className="text-lg font-extrabold text-amber-600">
                          ¥{item.market.price}
                        </span>
                        {item.market.originalPrice && (
                          <span className="text-xs text-slate-400 line-through">
                            原价 ¥{item.market.originalPrice}
                          </span>
                        )}
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                          {item.market.condition}
                        </span>
                      </div>
                    )}
                  </div>

                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {item.summary}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1">
                    {item.tags.slice(0, 3).map((t) => (
                      <span
                        key={t}
                        className="inline-flex items-center gap-0.5 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] text-slate-600"
                      >
                        <Tag className="h-2.5 w-2.5" />
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1 truncate">
                    <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                    {isJob ? item.job?.location : item.market?.campus}
                  </span>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {item.publishedAt}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      {item.views}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

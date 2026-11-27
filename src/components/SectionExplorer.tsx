import { useState, useMemo } from 'react';
import { Search, Plus, Filter, RotateCcw } from 'lucide-react';
import type { CampusItem, CategoryConfig, SectionType, VerifyStatus } from '../types/campus';
import { SECTION_META } from '../hooks/useCampusStore';
import { ItemCard } from './ItemCard';

interface SectionExplorerProps {
  section: SectionType;
  items: CampusItem[];
  categories: CategoryConfig;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onSelectItem: (item: CampusItem) => void;
  onOpenPublish: (defaultSection: SectionType) => void;
}

export function SectionExplorer({
  section,
  items,
  categories,
  favorites,
  onToggleFavorite,
  onSelectItem,
  onOpenPublish,
}: SectionExplorerProps) {
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | VerifyStatus>('all');
  const [primaryFilter, setPrimaryFilter] = useState<string>('全部');
  const [secondaryFilter, setSecondaryFilter] = useState<string>('全部');

  const meta = SECTION_META[section];

  // 各板块独立主筛选选项
  const primaryOptions = useMemo(() => {
    if (section === 'study') return ['全部', ...categories.studyColleges];
    if (section === 'competition') return ['全部', ...categories.competitionLevels];
    if (section === 'job') return ['全部', ...categories.jobTypes];
    if (section === 'official') return ['全部', ...(categories.officialDepartments || [])];
    return ['全部', ...categories.marketCategories];
  }, [section, categories]);

  // 各板块辅助筛选选项
  const secondaryOptions = useMemo(() => {
    if (section === 'study') return ['全部', '期末复习', '历年试题', '课程笔记', '考研真题'];
    if (section === 'market') return ['全部', '出售', '求购'];
    if (section === 'official') return ['全部', '教务通知', '校园公告', '评奖评优', '校历安排', '讲座活动'];
    return [];
  }, [section]);

  const filteredItems = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return items
      .filter((item) => item.section === section)
      .filter((item) => (statusFilter === 'all' ? true : item.status === statusFilter))
      .filter((item) => {
        if (primaryFilter === '全部') return true;
        if (section === 'study') return item.study?.college === primaryFilter;
        if (section === 'competition') return item.competition?.level === primaryFilter;
        if (section === 'job') return item.job?.jobType === primaryFilter;
        if (section === 'official') return item.official?.department === primaryFilter;
        if (section === 'market') return item.market?.category === primaryFilter;
        return true;
      })
      .filter((item) => {
        if (secondaryFilter === '全部') return true;
        if (section === 'study') return item.study?.materialType === secondaryFilter;
        if (section === 'market') return item.market?.tradeType === secondaryFilter;
        if (section === 'official') return item.official?.category === secondaryFilter;
        return true;
      })
      .filter((item) => {
        if (!q) return true;
        return [
          item.title,
          item.summary,
          item.source,
          ...item.tags,
          item.study?.course,
          item.study?.major,
          item.job?.location,
          item.market?.campus,
          item.official?.department,
          item.official?.docNumber,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(q);
      });
  }, [items, section, statusFilter, primaryFilter, secondaryFilter, keyword]);

  const resetFilters = () => {
    setKeyword('');
    setStatusFilter('all');
    setPrimaryFilter('全部');
    setSecondaryFilter('全部');
  };

  return (
    <div className="space-y-5 pb-6">
      {/* 板块头部 */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-zinc-950 sm:text-2xl">{meta.label}</h1>
            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeBg}`}>
              {filteredItems.length} 条记录
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">{meta.desc}</p>
        </div>
        <button
          type="button"
          onClick={() => onOpenPublish(section)}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-2xl bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-600 sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          发布{meta.shortLabel}
        </button>
      </div>

      {/* 筛选控制栏 */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder={`在${meta.label}中搜索关键词...`}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-zinc-900 outline-none focus:border-blue-500 focus:bg-white sm:text-sm"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 shrink-0 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | VerifyStatus)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-zinc-800 outline-none focus:border-blue-500"
            >
              <option value="all">全部状态</option>
              <option value="verified">仅看已核实</option>
              <option value="pending">待核实</option>
              <option value="expired">已过期</option>
            </select>

            {(keyword || statusFilter !== 'all' || primaryFilter !== '全部' || secondaryFilter !== '全部') && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-2 text-xs text-slate-600 hover:bg-slate-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                重置
              </button>
            )}
          </div>
        </div>

        {/* 主分类胶囊滚动栏 */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {primaryOptions.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setPrimaryFilter(opt)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                primaryFilter === opt
                  ? 'bg-zinc-950 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>

        {/* 辅助分类（如资料类型 / 出售求购） */}
        {secondaryOptions.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto border-t border-slate-100 pt-2.5 no-scrollbar">
            <span className="shrink-0 text-[11px] font-medium text-slate-400">细分类型：</span>
            {secondaryOptions.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setSecondaryFilter(opt)}
                className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  secondaryFilter === opt
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 列表展示 */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
          <p className="text-sm font-medium text-slate-600">当前筛选条件下暂无匹配信息</p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-3 rounded-xl bg-slate-100 px-4 py-2 text-xs font-semibold text-zinc-900 hover:bg-slate-200"
          >
            查看全部{meta.shortLabel}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              isFavorite={favorites.includes(item.id)}
              onToggleFavorite={onToggleFavorite}
              onSelect={onSelectItem}
            />
          ))}
        </div>
      )}
    </div>
  );
}

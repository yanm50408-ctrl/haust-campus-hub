import { Bookmark, Eye, Calendar, MapPin, Download, ArrowUpRight } from 'lucide-react';
import type { CampusItem } from '../types/campus';
import { SECTION_META, getDaysRemaining } from '../hooks/useCampusStore';
import { StatusBadge } from './StatusBadge';

interface ItemCardProps {
  item: CampusItem;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onSelect: (item: CampusItem) => void;
  showSectionBadge?: boolean;
}

export function ItemCard({
  item,
  isFavorite,
  onToggleFavorite,
  onSelect,
  showSectionBadge = false,
}: ItemCardProps) {
  const sectionMeta = SECTION_META[item.section];
  const daysLeft = getDaysRemaining(item.expiresAt);
  const isExpiringSoon = item.status !== 'expired' && daysLeft >= 0 && daysLeft <= 7;

  return (
    <article
      onClick={() => onSelect(item)}
      className={`group relative flex cursor-pointer flex-col justify-between rounded-2xl border bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-900/30 hover:shadow-md ${
        item.status === 'expired' ? 'border-slate-200 opacity-75' : 'border-slate-200/90'
      }`}
    >
      <div>
        {/* 顶部标签行 */}
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {showSectionBadge && (
              <span
                className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${sectionMeta.badgeBg}`}
              >
                {sectionMeta.shortLabel}
              </span>
            )}
            <StatusBadge status={item.status} />
            {isExpiringSoon && (
              <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-600">
                {daysLeft === 0 ? '今日截止' : `剩 ${daysLeft} 天`}
              </span>
            )}
          </div>

          <button
            type="button"
            aria-label={isFavorite ? '取消收藏' : '收藏信息'}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(item.id);
            }}
            className={`rounded-full p-1.5 transition-colors ${
              isFavorite
                ? 'bg-blue-50 text-blue-600'
                : 'text-slate-400 hover:bg-slate-100 hover:text-zinc-900'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* 二手商品专属顶部视觉条 */}
        {item.section === 'market' && item.market && (
          <div
            className={`mb-3 flex items-center justify-between rounded-xl bg-gradient-to-r ${item.market.coverColor} px-3.5 py-2.5 text-white`}
          >
            <div>
              <span className="rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-medium backdrop-blur-xs">
                {item.market.tradeType} · {item.market.condition}
              </span>
              <div className="mt-1 text-xs text-white/85">{item.market.campus}</div>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold tracking-tight">¥{item.market.price}</div>
              {item.market.originalPrice && (
                <div className="text-[11px] text-white/60 line-through">
                  原价 ¥{item.market.originalPrice}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 标题与摘要 */}
        <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug text-zinc-950 group-hover:text-blue-700">
          {item.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
          {item.summary}
        </p>

        {/* 板块关键元信息 */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {item.study && (
            <>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                {item.study.college}
              </span>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
                {item.study.materialType} · {item.study.year}
              </span>
            </>
          )}
          {item.competition && (
            <>
              <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                {item.competition.level}
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
                <Calendar className="h-3 w-3" />
                截止 {item.competition.regDeadline}
              </span>
            </>
          )}
          {item.job && (
            <>
              <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                {item.job.salary}
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
                <MapPin className="h-3 w-3" />
                {item.job.location}
              </span>
            </>
          )}
          {item.market && (
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
              {item.market.category}
            </span>
          )}
          {item.official && (
            <>
              {item.official.isPinned && (
                <span className="rounded-md bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-600">
                  置顶公告
                </span>
              )}
              <span className="rounded-md bg-cyan-50 px-2 py-0.5 text-[11px] font-medium text-cyan-700">
                {item.official.department}
              </span>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
                {item.official.category}
              </span>
            </>
          )}
        </div>
      </div>

      {/* 底部来源与数据 */}
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-500">
        <span className="truncate pr-2 font-medium text-slate-600">{item.source}</span>
        <div className="flex shrink-0 items-center gap-3">
          {item.study && (
            <span className="inline-flex items-center gap-1 text-blue-600">
              <Download className="h-3 w-3" />
              {item.study.downloads}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <Eye className="h-3 w-3" />
            {item.views}
          </span>
          <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-zinc-950" />
        </div>
      </div>
    </article>
  );
}

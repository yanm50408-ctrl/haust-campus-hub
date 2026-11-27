import { Bookmark, Eye, Calendar, MapPin, Download, ArrowUpRight, FileText, Pin } from 'lucide-react';
import type { CampusItem } from '../types/campus';
import { SECTION_META, getDaysRemaining } from '../hooks/useCampusStore';
import { StatusBadge } from './StatusBadge';

interface ItemCardProps {
  item: CampusItem;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onSelect: (item: CampusItem) => void;
  showSectionBadge?: boolean;
  /** card：标准卡片；row：紧凑列表行（用于通知侧栏） */
  variant?: 'card' | 'row';
}

export function ItemCard({
  item,
  isFavorite,
  onToggleFavorite,
  onSelect,
  showSectionBadge = false,
  variant = 'card',
}: ItemCardProps) {
  const sectionMeta = SECTION_META[item.section];
  const daysLeft = getDaysRemaining(item.expiresAt);
  const isExpiringSoon = item.status !== 'expired' && daysLeft >= 0 && daysLeft <= 7;

  /* ---------- 紧凑列表行：官网通知 ---------- */
  if (variant === 'row') {
    return (
      <button
        type="button"
        onClick={() => onSelect(item)}
        className="group flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-slate-50 active:bg-slate-100 md:px-5"
      >
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
          {item.official?.isPinned ? <Pin className="h-4 w-4" /> : <FileText className="h-4 w-4" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
            {item.official?.isPinned && (
              <span className="rounded bg-rose-50 px-1.5 py-0.5 font-semibold text-rose-600">置顶</span>
            )}
            <span className="font-medium text-cyan-700">{item.official?.department || item.source}</span>
            <span>·</span>
            <span className="tabular-nums">{item.publishedAt.slice(5)}</span>
          </div>
          <h3 className="mt-1 line-clamp-2 text-[13px] font-semibold leading-snug text-zinc-900 group-hover:text-blue-700">
            {item.title}
          </h3>
        </div>
      </button>
    );
  }

  /* ---------- 标准卡片 ---------- */
  return (
    <article
      onClick={() => onSelect(item)}
      className={`group relative flex cursor-pointer flex-col justify-between rounded-3xl border bg-white p-4 transition-all duration-200 active:scale-[0.99] md:p-5 md:hover:-translate-y-0.5 md:hover:border-slate-300 md:hover:shadow-lg md:hover:shadow-slate-200/60 ${
        item.status === 'expired' ? 'border-slate-200 opacity-75' : 'border-slate-200/80'
      }`}
    >
      <div>
        {/* 顶部标签行 */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            {item.study && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                <FileText className="h-3 w-3" />
                {item.study.fileFormat}
              </span>
            )}
            {showSectionBadge && (
              <span
                className={`rounded-lg border px-2 py-0.5 text-[11px] font-semibold ${sectionMeta.badgeBg}`}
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
            className={`-m-1 shrink-0 rounded-full p-2 transition-colors ${
              isFavorite
                ? 'bg-blue-50 text-blue-600'
                : 'text-slate-400 hover:bg-slate-100 hover:text-zinc-900'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* 二手商品专属顶部视觉条（板块暂时下线，保留兼容） */}
        {item.section === 'market' && item.market && (
          <div
            className={`mb-3 flex items-center justify-between rounded-2xl bg-gradient-to-r ${item.market.coverColor} px-3.5 py-2.5 text-white`}
          >
            <div>
              <span className="rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-medium">
                {item.market.tradeType} · {item.market.condition}
              </span>
              <div className="mt-1 text-xs text-white/85">{item.market.campus}</div>
            </div>
            <div className="text-right text-lg font-bold">¥{item.market.price}</div>
          </div>
        )}

        {/* 标题与摘要 */}
        <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug text-zinc-950 group-hover:text-blue-700 md:text-base">
          {item.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500 md:text-[13px]">
          {item.summary}
        </p>

        {/* 板块关键元信息 */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {item.study && (
            <>
              <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                {item.study.course}
              </span>
              <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
                {item.study.materialType}
              </span>
            </>
          )}
          {item.competition && (
            <>
              <span className="rounded-lg bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                {item.competition.level}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
                <Calendar className="h-3 w-3" />
                截止 {item.competition.regDeadline}
              </span>
            </>
          )}
          {item.job && (
            <>
              <span className="rounded-lg bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                {item.job.salary}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
                <MapPin className="h-3 w-3" />
                {item.job.location}
              </span>
            </>
          )}
          {item.official && (
            <>
              {item.official.isPinned && (
                <span className="rounded-lg bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-600">
                  置顶公告
                </span>
              )}
              <span className="rounded-lg bg-cyan-50 px-2 py-0.5 text-[11px] font-medium text-cyan-700">
                {item.official.department}
              </span>
              <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
                {item.official.category}
              </span>
            </>
          )}
        </div>
      </div>

      {/* 底部来源与数据 */}
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-500">
        <span className="truncate pr-2 font-medium text-slate-500">{item.source}</span>
        <div className="flex shrink-0 items-center gap-3 tabular-nums">
          {item.study && (
            <span className="inline-flex items-center gap-1 font-semibold text-blue-600">
              <Download className="h-3.5 w-3.5" />
              {item.study.downloads}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <Eye className="h-3.5 w-3.5" />
            {item.views}
          </span>
          <ArrowUpRight className="hidden h-4 w-4 text-slate-300 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-zinc-950 md:block" />
        </div>
      </div>
    </article>
  );
}

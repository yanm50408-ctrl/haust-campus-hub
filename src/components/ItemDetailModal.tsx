import { useState, useMemo } from 'react';
import {
  X,
  Bookmark,
  Flag,
  ExternalLink,
  Copy,
  Check,
  Download,
  Calendar,
  MapPin,
  ShieldCheck,
  Clock,
  Tag,
  Sparkles,
  BookOpen,
  Lock,
} from 'lucide-react';
import type { CampusItem, ReportItem, UserAccount } from '../types/campus';
import { SECTION_META, getDaysRemaining } from '../hooks/useCampusStore';
import { StatusBadge } from './StatusBadge';

interface StudySectionBlock {
  title: string;
  body: string;
}

function parseStudySections(content: string): StudySectionBlock[] {
  const lines = content.split(/\r?\n/);
  const sections: StudySectionBlock[] = [];
  let currentTitle: string | null = null;
  let buffer: string[] = [];

  for (const line of lines) {
    const match = line.trim().match(/^【([^】]+)】(.*)$/);
    if (match) {
      const prevBody = buffer.join('\n').trim();
      if (currentTitle !== null) {
        sections.push({ title: currentTitle, body: prevBody });
      } else if (prevBody) {
        sections.push({ title: '导读概要', body: prevBody });
      }
      currentTitle = match[1].trim();
      buffer = match[2]?.trim() ? [match[2].trim()] : [];
    } else {
      buffer.push(line);
    }
  }

  const tailBody = buffer.join('\n').trim();
  if (currentTitle !== null) {
    sections.push({ title: currentTitle, body: tailBody });
  } else if (tailBody) {
    sections.push({ title: '核心讲义正文', body: tailBody });
  }

  return sections.length > 0 ? sections : [{ title: '核心讲义正文', body: content }];
}

function splitCodeBlocks(text: string): { type: 'text' | 'code'; lang?: string; content: string }[] {
  const parts: { type: 'text' | 'code'; lang?: string; content: string }[] = [];
  const regex = /```([^\r\n`]*)\r?\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let m: RegExpExecArray | null;

  while ((m = regex.exec(text)) !== null) {
    if (m.index > lastIndex) {
      const before = text.slice(lastIndex, m.index).trim();
      if (before) parts.push({ type: 'text', content: before });
    }
    const lang = m[1].trim() || 'code';
    parts.push({ type: 'code', lang, content: m[2].replace(/\s+$/, '') });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    const rest = text.slice(lastIndex).trim();
    if (rest) parts.push({ type: 'text', content: rest });
  }

  return parts.length > 0 ? parts : [{ type: 'text', content: text }];
}

interface ItemDetailModalProps {
  item: CampusItem | null;
  currentUser: UserAccount | null;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
  onDownload: (id: string) => void;
  onRequireLogin: (reason: string) => void;
  onSubmitReport: (
    item: CampusItem,
    reason: ReportItem['reason'],
    detail: string
  ) => void;
}

export function ItemDetailModal({
  item,
  currentUser,
  isFavorite,
  onClose,
  onToggleFavorite,
  onDownload,
  onRequireLogin,
  onSubmitReport,
}: ItemDetailModalProps) {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadedTip, setDownloadedTip] = useState(false);
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportReason, setReportReason] =
    useState<ReportItem['reason']>('信息有误需纠错');
  const [reportDetail, setReportDetail] = useState('');
  const [reportSent, setReportSent] = useState(false);

  const studySections = useMemo(
    () => (item && item.section === 'study' ? parseStudySections(item.content) : []),
    [item]
  );

  if (!item) return null;

  const sectionMeta = SECTION_META[item.section];
  const daysLeft = getDaysRemaining(item.expiresAt);
  const hasDownloadUrl = Boolean(item.study?.downloadUrl);

  const handleCopy = async (text: string) => {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        ok = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        ok = false;
      }
    }

    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = async () => {
    if (!item.study?.downloadUrl) return;
    if (!currentUser) {
      onRequireLogin('请先完成校园账号登录后再下载学习资料');
      return;
    }
    if (downloading) return;

    const downloadUrl = item.study.downloadUrl;
    const ext = (item.study.fileFormat || 'pdf').toLowerCase();
    const filename = `${item.title}.${ext}`;

    setDownloading(true);
    try {
      const res = await fetch(downloadUrl);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
    } catch {
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setDownloading(false);
      onDownload(item.id);
      setDownloadedTip(true);
      window.setTimeout(() => setDownloadedTip(false), 2200);
    }
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportDetail.trim()) return;
    onSubmitReport(item, reportReason, reportDetail.trim());
    setReportSent(true);
    setReportDetail('');
    setTimeout(() => {
      setReportSent(false);
      setShowReportForm(false);
    }, 1600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-fade-in relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 手机端底部抽屉拖拽指示条 */}
        <div className="flex justify-center pt-2 sm:hidden">
          <span className="h-1 w-10 rounded-full bg-slate-300" />
        </div>
        {/* 顶部栏 */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3 sm:py-4">
          <div className="flex items-center gap-2">
            <span
              className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${sectionMeta.badgeBg}`}
            >
              {sectionMeta.label}
            </span>
            <StatusBadge status={item.status} />
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleFavorite(item.id)}
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                isFavorite
                  ? 'border-blue-200 bg-blue-50 text-blue-700'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`} />
              {isFavorite ? '已收藏' : '收藏'}
            </button>
            <button
              type="button"
              onClick={() => setShowReportForm((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
            >
              <Flag className="h-3.5 w-3.5" />
              举报/纠错
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭详情"
              className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-zinc-900"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* 主体滚动区 */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {/* 过期或临期警告 */}
          {item.status === 'expired' && (
            <div className="mb-4 rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-xs text-slate-600">
              该信息已过有效期（{item.expiresAt}），平台已自动标记为「已过期」，仅供历史参考。
            </div>
          )}
          {item.status !== 'expired' && daysLeft >= 0 && daysLeft <= 7 && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
              <Clock className="h-4 w-4 shrink-0" />
              过期提醒：距离有效期截止（{item.expiresAt}）仅剩 {daysLeft} 天，请及时处理。
            </div>
          )}

          <h2 className="text-xl font-bold leading-snug text-zinc-950">{item.title}</h2>

          {/* 来源与时间元信息 */}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
            <span>发布者：{item.authorName}</span>
            <span>来源：{item.source}</span>
            <span>发布时间：{item.publishedAt}</span>
            <span>有效期至：{item.expiresAt}</span>
          </div>

          {/* 二手交易价格横幅 */}
          {item.market && (
            <div
              className={`mt-4 flex items-center justify-between rounded-2xl bg-gradient-to-r ${item.market.coverColor} p-4 text-white`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-white/20 px-2 py-0.5 text-xs font-medium">
                    {item.market.tradeType}
                  </span>
                  <span className="rounded bg-white/20 px-2 py-0.5 text-xs font-medium">
                    {item.market.condition}
                  </span>
                  {item.market.consignmentReady && (
                    <span className="rounded bg-emerald-400/25 px-2 py-0.5 text-xs font-medium text-emerald-100">
                      支持后续校内代卖
                    </span>
                  )}
                </div>
                <div className="mt-2 flex items-center gap-1.5 text-sm text-white/90">
                  <MapPin className="h-4 w-4" />
                  交易校区：{item.market.campus}
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold">¥{item.market.price}</div>
                {item.market.originalPrice && (
                  <div className="text-xs text-white/70 line-through">
                    原价 ¥{item.market.originalPrice}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 正文描述 / 学习资料【核心考点精析与知识体系】在线讲义面板 */}
          {item.section === 'study' ? (
            <div className="mt-5 rounded-3xl border border-blue-200/80 bg-gradient-to-b from-blue-50/70 via-slate-50/60 to-white p-4 shadow-xs sm:p-5">
              {/* 讲义面板顶部工具条 */}
              <div className="flex flex-col gap-3 border-b border-blue-100 pb-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-xs">
                    <BookOpen className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-xs font-bold text-zinc-950 sm:text-sm">
                      【核心考点精析与知识体系】在线讲义
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {studySections.length} 个核心模块 · 约 {item.content.length} 字深度精讲
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopy(item.content)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-blue-300 hover:bg-blue-50/40 hover:text-blue-700"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span className="text-emerald-600">已复制全部讲义要点 ✓</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>一键复制全部讲义要点</span>
                      </>
                    )}
                  </button>

                  {hasDownloadUrl && item.study && (
                    <button
                      type="button"
                      onClick={() => void handleDownload()}
                      disabled={downloading}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition active:scale-95 disabled:opacity-60 ${
                        currentUser
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-600 shadow-blue-600/20 hover:from-blue-500 hover:to-indigo-500'
                          : 'bg-zinc-950 hover:bg-blue-600'
                      }`}
                    >
                      {currentUser ? (
                        <Download className="h-3.5 w-3.5" />
                      ) : (
                        <Lock className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {!currentUser
                          ? `登录后下载 PDF (${item.study.fileSize})`
                          : downloading
                            ? '正在下载中...'
                            : downloadedTip
                              ? '已强制触发下载 ✓'
                              : `下载高清 PDF 母本 (${item.study.fileSize})`}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* 分块讲义卡片区 */}
              <div className="mt-4 max-h-[420px] space-y-3 overflow-y-auto pr-1">
                {studySections.map((sec, idx) => {
                  const blocks = splitCodeBlocks(sec.body);
                  return (
                    <section
                      key={`${sec.title}-${idx}`}
                      className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs sm:p-4"
                    >
                      <div className="mb-2.5 flex items-center gap-2">
                        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-blue-600 px-1.5 text-[10px] font-bold text-white">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <h3 className="text-xs font-bold text-zinc-950 sm:text-[13px]">
                          【{sec.title}】
                        </h3>
                      </div>

                      <div className="space-y-2">
                        {blocks.map((blk, bIdx) =>
                          blk.type === 'code' ? (
                            <div key={bIdx} className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
                              {blk.lang && (
                                <div className="border-b border-zinc-800 px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                                  {blk.lang}
                                </div>
                              )}
                              <pre className="overflow-x-auto p-3 font-mono text-[11px] leading-relaxed text-slate-100">
                                <code>{blk.content}</code>
                              </pre>
                            </div>
                          ) : (
                            <div
                              key={bIdx}
                              className="whitespace-pre-wrap text-xs leading-relaxed text-zinc-800 selection:bg-blue-100 selection:text-blue-900 sm:text-[13px]"
                            >
                              {blk.content}
                            </div>
                          )
                        )}
                      </div>
                    </section>
                  );
                })}
              </div>

              {!hasDownloadUrl && (
                <div className="mt-3 rounded-xl border border-amber-200/70 bg-amber-50/70 px-3.5 py-2 text-[11px] text-amber-800">
                  该篇为同学在线投稿讲义，暂未附带 PDF 文件，可直接上方在线阅读或点击“一键复制全部讲义要点”。
                </div>
              )}
            </div>
          ) : (
            <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
              <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                详细信息说明
              </div>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-800">
                {item.content}
              </p>
            </div>
          )}

          {/* 各板块专属结构化信息 */}
          {item.study && (
            <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl border border-blue-100 bg-blue-50/40 p-4 text-xs sm:grid-cols-3">
              <div>
                <div className="text-slate-500">所属学院</div>
                <div className="mt-0.5 font-semibold text-zinc-900">{item.study.college}</div>
              </div>
              <div>
                <div className="text-slate-500">对应专业</div>
                <div className="mt-0.5 font-semibold text-zinc-900">{item.study.major}</div>
              </div>
              <div>
                <div className="text-slate-500">课程名称</div>
                <div className="mt-0.5 font-semibold text-zinc-900">{item.study.course}</div>
              </div>
              <div>
                <div className="text-slate-500">资料类型 / 年份</div>
                <div className="mt-0.5 font-semibold text-zinc-900">
                  {item.study.materialType}（{item.study.year}）
                </div>
              </div>
              <div>
                <div className="text-slate-500">文件规格</div>
                <div className="mt-0.5 font-semibold text-zinc-900">
                  {item.study.fileFormat} · {item.study.fileSize}
                </div>
              </div>
              <div>
                <div className="text-slate-500">版权合规</div>
                <div className="mt-0.5 inline-flex items-center gap-1 font-semibold text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {item.study.licenseConfirmed ? '具备合法分享权限' : '待核验'}
                </div>
              </div>
            </div>
          )}

          {item.competition && (
            <div className="mt-4 space-y-3 rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <div className="text-slate-500">主办/组织单位</div>
                  <div className="mt-0.5 font-semibold text-zinc-900">
                    {item.competition.organizer}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">报名时间窗口</div>
                  <div className="mt-0.5 flex items-center gap-1 font-semibold text-zinc-900">
                    <Calendar className="h-3.5 w-3.5 text-indigo-600" />
                    {item.competition.regStart} 至 {item.competition.regDeadline}
                  </div>
                </div>
              </div>
              <div>
                <div className="text-slate-500">参赛要求</div>
                <div className="mt-0.5 text-zinc-800">{item.competition.requirements}</div>
              </div>
              {item.competition.teamNeeded && (
                <div className="rounded-xl border border-indigo-200 bg-white px-3 py-2 font-medium text-indigo-700">
                  组队需求：{item.competition.teamNeeded}
                </div>
              )}
              {item.competition.experienceGuide && (
                <div className="rounded-xl bg-white/80 px-3 py-2 text-slate-700">
                  <span className="inline-flex items-center gap-1 font-semibold text-indigo-700">
                    <Sparkles className="h-3.5 w-3.5" />
                    往届经验指南：
                  </span>
                  {item.competition.experienceGuide}
                </div>
              )}
            </div>
          )}

          {item.job && (
            <div className="mt-4 space-y-3 rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <div className="text-slate-500">薪资报酬</div>
                  <div className="mt-0.5 text-sm font-bold text-emerald-700">
                    {item.job.salary}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">工作地点</div>
                  <div className="mt-0.5 font-semibold text-zinc-900">{item.job.location}</div>
                </div>
              </div>
              <div>
                <div className="text-slate-500">工作内容</div>
                <div className="mt-0.5 text-zinc-800">{item.job.workContent}</div>
              </div>
              {item.job.auditNote && (
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 font-medium text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  真实性核验：{item.job.auditNote}
                </div>
              )}
            </div>
          )}

          {item.official && (
            <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl border border-cyan-100 bg-cyan-50/40 p-4 text-xs sm:grid-cols-3">
              <div>
                <div className="text-slate-500">发布部门</div>
                <div className="mt-0.5 font-semibold text-zinc-900">{item.official.department}</div>
              </div>
              <div>
                <div className="text-slate-500">公告类型</div>
                <div className="mt-0.5 font-semibold text-zinc-900">{item.official.category}</div>
              </div>
              {item.official.docNumber && (
                <div>
                  <div className="text-slate-500">发文字号</div>
                  <div className="mt-0.5 font-semibold text-zinc-900">{item.official.docNumber}</div>
                </div>
              )}
            </div>
          )}

          {/* 标签 */}
          {item.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              <Tag className="h-3.5 w-3.5 text-slate-400" />
              {item.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* 举报 / 纠错表单 */}
          {showReportForm && (
            <form
              onSubmit={handleReportSubmit}
              className="mt-5 rounded-2xl border border-rose-200 bg-rose-50/50 p-4"
            >
              <div className="mb-2 text-xs font-semibold text-rose-800">
                提交举报或信息纠错（管理员将第一时间核实处理）
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(
                  [
                    '信息已过期',
                    '内容虚假/诈骗',
                    '信息有误需纠错',
                    '侵权或违规内容',
                  ] as const
                ).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setReportReason(r)}
                    className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors ${
                      reportReason === r
                        ? 'border-rose-500 bg-rose-600 text-white'
                        : 'border-rose-200 bg-white text-rose-700 hover:bg-rose-50'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <textarea
                value={reportDetail}
                onChange={(e) => setReportDetail(e.target.value)}
                rows={2}
                required
                placeholder="请简述具体情况（如：兼职已招满、链接失效、价格或课程名有误等）"
                className="mt-3 w-full rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs text-zinc-900 outline-none focus:border-rose-500"
              />
              <div className="mt-2 flex items-center justify-end gap-2">
                {reportSent && (
                  <span className="text-xs font-medium text-emerald-700">
                    ✓ 已提交至管理后台核查
                  </span>
                )}
                <button
                  type="submit"
                  className="rounded-xl bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  提交反馈
                </button>
              </div>
            </form>
          )}
        </div>

        {/* 底部操作栏 */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/80 px-5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] pt-3.5 sm:px-6 sm:pb-3.5">
          {item.study && (
            <>
              <span className="text-xs text-slate-500">
                累计下载 <strong className="text-zinc-900">{item.study.downloads}</strong> 次
              </span>
              {hasDownloadUrl ? (
                <button
                  type="button"
                  onClick={() => void handleDownload()}
                  disabled={downloading}
                  className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition active:scale-95 disabled:opacity-60 ${
                    currentUser
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500'
                      : 'bg-zinc-950 hover:bg-blue-600'
                  }`}
                >
                  {currentUser ? (
                    <Download className="h-4 w-4" />
                  ) : (
                    <Lock className="h-4 w-4" />
                  )}
                  {!currentUser
                    ? `登录后强制下载 (${item.study.fileFormat} · ${item.study.fileSize})`
                    : downloading
                      ? '正在下载文件...'
                      : downloadedTip
                        ? '已强制下载高清 PDF 母本 ✓'
                        : `下载高清 PDF 母本 (${item.study.fileFormat} · ${item.study.fileSize})`}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleCopy(item.content)}
                  className="inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-600"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? '已复制全部讲义要点 ✓' : '一键复制全部讲义要点'}
                </button>
              )}
            </>
          )}

          {item.competition && (
            <>
              <span className="text-xs text-slate-500">
                截止日期：<strong className="text-zinc-900">{item.competition.regDeadline}</strong>
              </span>
              <a
                href={item.competition.officialUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-600"
              >
                访问官方通知 / 报名通道
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </>
          )}

          {item.official && (
            <>
              <span className="text-xs text-slate-500">
                发布单位：<strong className="text-zinc-900">{item.official.department}</strong>
              </span>
              <a
                href={item.official.officialUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-cyan-600"
              >
                前往学校官网原文查看
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </>
          )}

          {(item.job || item.market) && (
            <>
              <div className="min-w-0 flex-1 text-xs text-slate-700">
                <span className="text-slate-400">联系方式：</span>
                <strong className="break-all text-zinc-950">
                  {item.job?.contact || item.market?.contact}
                </strong>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(item.job?.contact || item.market?.contact || '')}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-600"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? '已复制联系方式' : '复制联系方式'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

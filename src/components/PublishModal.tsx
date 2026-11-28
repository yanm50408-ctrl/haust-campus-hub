import { useState, useRef } from 'react';
import {
  X,
  Send,
  ShieldCheck,
  Lock,
  Upload,
  FileText,
  CheckCircle2,
  Trash2,
  Loader2,
} from 'lucide-react';
import type {
  CampusItem,
  CategoryConfig,
  SectionType,
  UserAccount,
} from '../types/campus';
import { SECTION_META } from '../hooks/useCampusStore';
import { forumApi } from '../services/forumApi';

interface PublishModalProps {
  isOpen: boolean;
  defaultSection: SectionType;
  categories: CategoryConfig;
  currentUser: UserAccount | null;
  onClose: () => void;
  onPublish: (item: CampusItem) => void;
  onRequireLogin?: (reason: string) => void;
}

export function PublishModal({
  isOpen,
  defaultSection,
  categories,
  currentUser,
  onClose,
  onPublish,
  onRequireLogin,
}: PublishModalProps) {
  const [section, setSection] = useState<SectionType>(defaultSection);
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [source, setSource] = useState('学生自主投稿');
  const [expiresAt, setExpiresAt] = useState('2027-01-31');
  const [tagsText, setTagsText] = useState('');

  // 学习资料字段
  const [college, setCollege] = useState(categories.studyColleges[0] || '信息工程学院');
  const [major, setMajor] = useState('');
  const [course, setCourse] = useState('');
  const [year, setYear] = useState('2026');
  const [materialType, setMaterialType] = useState<
    '期末复习' | '历年试题' | '课程笔记' | '考研真题'
  >('期末复习');
  const [licenseConfirmed, setLicenseConfirmed] = useState(true);
  const [uploadedPdfUrl, setUploadedPdfUrl] = useState('');
  const [uploadedPdfName, setUploadedPdfName] = useState('');
  const [uploadedPdfSize, setUploadedPdfSize] = useState('');
  const [isUploadingPdf, setIsUploadingPdf] = useState(false);
  const [pdfUploadError, setPdfUploadError] = useState('');
  const pdfInputRef = useRef<HTMLInputElement | null>(null);

  // 竞赛字段
  const [compLevel, setCompLevel] = useState<
    '国家级' | '省级' | '校级' | '科研招募' | '组队招募'
  >('组队招募');
  const [organizer, setOrganizer] = useState('');
  const [officialUrl, setOfficialUrl] = useState('https://www.haust.edu.cn/');
  const [requirements, setRequirements] = useState('');

  // 兼职字段
  const [jobType, setJobType] = useState<
    '家教信息' | '校内兼职' | '校外兼职' | '实习招聘'
  >('家教信息');
  const [location, setLocation] = useState('开元校区');
  const [salary, setSalary] = useState('');
  const [jobContact, setJobContact] = useState('');

  // 二手字段
  const [tradeType, setTradeType] = useState<'出售' | '求购'>('出售');
  const [marketCategory, setMarketCategory] = useState<
    '二手书籍' | '数码产品' | '生活用品' | '其他闲置'
  >('二手书籍');
  const [price, setPrice] = useState('50');
  const [condition, setCondition] = useState<'全新' | '99新' | '9成新' | '8成新' | '实用成色'>('9成新');
  const [campus, setCampus] = useState<'开元校区' | '西苑校区'>('开元校区');
  const [marketContact, setMarketContact] = useState('');

  // 官网信息字段
  const [officialDept, setOfficialDept] = useState(
    categories.officialDepartments?.[0] || '教务处'
  );
  const [officialCat, setOfficialCat] = useState<
    '教务通知' | '校园公告' | '评奖评优' | '校历安排' | '讲座活动'
  >('教务通知');
  const [officialDocNo, setOfficialDocNo] = useState('');
  const [officialNoticeUrl, setOfficialNoticeUrl] = useState('https://www.haust.edu.cn/');

  if (!isOpen) return null;

  if (!currentUser) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-xs"
        onClick={onClose}
      >
        <div
          className="animate-fade-in w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Lock className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-bold text-zinc-950">请先登录后再投稿</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            为保障校内信息真实性与作者归属，发布学习资料、竞赛组队或通知前需先完成校园账号登录。
          </p>
          <div className="mt-5 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              稍后再说
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onRequireLogin?.('请先完成校园账号登录后再投稿发布信息');
              }}
              className="flex-1 rounded-xl bg-zinc-950 py-2.5 text-xs font-semibold text-white hover:bg-blue-600"
            >
              立即去登录
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handlePdfSelect = async (file: File | null) => {
    if (!file || !currentUser) return;
    setPdfUploadError('');

    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setPdfUploadError('仅支持上传 .pdf 格式的文件');
      return;
    }
    if (file.size > 30 * 1024 * 1024) {
      setPdfUploadError('单个 PDF 文件不能超过 30 MB');
      return;
    }

    setIsUploadingPdf(true);
    const res = await forumApi.uploadPdf(file, currentUser.id);
    setIsUploadingPdf(false);

    if (!res.ok || !res.url) {
      setPdfUploadError(res.error || 'PDF 上传失败，请重试');
      return;
    }

    setUploadedPdfUrl(res.url);
    setUploadedPdfName(res.fileName || file.name);
    setUploadedPdfSize(
      res.fileSize ||
        (file.size < 1024 * 1024
          ? `${(file.size / 1024).toFixed(1)} KB`
          : `${(file.size / (1024 * 1024)).toFixed(2)} MB`)
    );

    const baseName = file.name.replace(/\.pdf$/i, '').trim();
    if (!title.trim() && baseName) {
      setTitle(baseName);
    }
    if (!summary.trim() && baseName) {
      setSummary(`${baseName}（成员上传 PDF 资料，登录后可直接下载）`);
    }
  };

  const handleClearPdf = () => {
    setUploadedPdfUrl('');
    setUploadedPdfName('');
    setUploadedPdfSize('');
    setPdfUploadError('');
    if (pdfInputRef.current) {
      pdfInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onRequireLogin?.('请先完成校园账号登录后再投稿发布信息');
      return;
    }
    if (isUploadingPdf) return;
    if (!title.trim() || !summary.trim()) return;

    const today = new Date().toISOString().slice(0, 10);
    const id = `${section}-${Date.now()}`;
    const tags = tagsText
      .split(/[,，\s]+/)
      .map((t) => t.trim())
      .filter(Boolean);

    const base: CampusItem = {
      id,
      section,
      title: title.trim(),
      summary: summary.trim(),
      content: content.trim() || summary.trim(),
      authorId: currentUser.id,
      authorName: currentUser.name,
      source: source.trim() || '学生自主投稿',
      publishedAt: today,
      expiresAt,
      status: currentUser?.role === 'admin' ? 'verified' : 'pending',
      views: 1,
      tags: tags.length > 0 ? tags : [SECTION_META[section].shortLabel],
    };

    if (section === 'study') {
      base.study = {
        college,
        major: major.trim() || '全校通用',
        course: course.trim() || '综合课程',
        year,
        materialType,
        fileFormat: 'PDF',
        fileSize: uploadedPdfSize || 'PDF 文档',
        downloads: 0,
        licenseConfirmed,
        downloadUrl: uploadedPdfUrl || undefined,
      };
    } else if (section === 'competition') {
      base.competition = {
        level: compLevel,
        organizer: organizer.trim() || '河科大学生团队',
        regStart: today,
        regDeadline: expiresAt,
        requirements: requirements.trim() || '河科大在校生均可报名',
        officialUrl: officialUrl.trim() || 'https://www.haust.edu.cn/',
      };
    } else if (section === 'job') {
      base.job = {
        jobType,
        workContent: content.trim() || summary.trim(),
        location: location.trim() || '开元校区周边',
        salary: salary.trim() || '面议',
        contact: jobContact.trim() || '请站内联系',
      };
    } else if (section === 'market') {
      base.market = {
        tradeType,
        category: marketCategory,
        price: Number(price) || 0,
        condition,
        campus,
        contact: marketContact.trim() || '请站内联系',
        consignmentReady: true,
        coverColor: 'from-blue-700 to-slate-900',
      };
    } else if (section === 'official') {
      base.official = {
        department: officialDept,
        category: officialCat,
        docNumber: officialDocNo.trim() || undefined,
        officialUrl: officialNoticeUrl.trim() || 'https://www.haust.edu.cn/',
      };
    }

    onPublish(base);
    setTitle('');
    setSummary('');
    setContent('');
    setTagsText('');
    handleClearPdf();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-fade-in flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-zinc-950">投稿 / 发布校园信息</h2>
            <p className="text-[11px] text-slate-500">
              普通学生发布后进入「待核实」队列，管理员核验后标记为「已核实」
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-zinc-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          {/* 板块选择 */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-zinc-800">选择发布板块</label>
            <div className="grid grid-cols-3 gap-2">
              {(['study', 'competition', 'official'] as SectionType[]).map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setSection(sec)}
                  className={`rounded-xl border py-2 text-xs font-semibold transition ${
                    section === sec
                      ? 'border-zinc-950 bg-zinc-950 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {SECTION_META[sec].shortLabel}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-800">信息标题 *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="简明扼要描述核心内容（如：《大学物理》期末复习提纲）"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-800">一句话摘要 *</label>
            <input
              type="text"
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="用于列表卡片展示的核心亮点"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>

          {/* 各板块专属字段 */}
          {section === 'study' && (
            <div className="grid grid-cols-2 gap-3 rounded-2xl bg-blue-50/50 p-3.5 text-xs">
              {/* PDF 文件上传区 */}
              <div className="col-span-2">
                <label className="mb-1.5 flex items-center justify-between font-semibold text-slate-800">
                  <span className="inline-flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5 text-blue-600" />
                    上传 PDF 学习资料（支持直接下载，最大 30MB）
                  </span>
                  {uploadedPdfSize && (
                    <span className="text-[11px] font-medium text-emerald-700">
                      {uploadedPdfSize}
                    </span>
                  )}
                </label>

                <input
                  ref={pdfInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null;
                    void handlePdfSelect(f);
                  }}
                />

                {!uploadedPdfUrl ? (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => !isUploadingPdf && pdfInputRef.current?.click()}
                    onKeyDown={(e) => {
                      if ((e.key === 'Enter' || e.key === ' ') && !isUploadingPdf) {
                        e.preventDefault();
                        pdfInputRef.current?.click();
                      }
                    }}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (isUploadingPdf) return;
                      const f = e.dataTransfer.files?.[0] || null;
                      void handlePdfSelect(f);
                    }}
                    className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-4 text-center transition ${
                      isUploadingPdf
                        ? 'border-blue-300 bg-blue-50/70 text-blue-700'
                        : 'border-blue-200 bg-white hover:border-blue-400 hover:bg-blue-50/40'
                    }`}
                  >
                    {isUploadingPdf ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
                        <span className="mt-1.5 font-semibold text-blue-700">
                          正在上传 PDF 到服务器，请稍候...
                        </span>
                      </>
                    ) : (
                      <>
                        <Upload className="h-5 w-5 text-blue-600" />
                        <span className="mt-1.5 font-semibold text-slate-800">
                          点击选择或拖拽 PDF 文件到此处
                        </span>
                        <span className="mt-0.5 text-[11px] text-slate-500">
                          上传后将自动填充标题，成员登录后即可一键下载
                        </span>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2.5">
                    <div className="flex min-w-0 items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-emerald-900">
                          {uploadedPdfName}
                        </div>
                        <div className="text-[11px] text-emerald-700">
                          已上传至服务器（{uploadedPdfSize}）
                        </div>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => pdfInputRef.current?.click()}
                        className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-[11px] font-medium text-emerald-700 hover:bg-emerald-50"
                      >
                        更换
                      </button>
                      <button
                        type="button"
                        onClick={handleClearPdf}
                        title="移除 PDF"
                        className="rounded-lg border border-rose-200 bg-white p-1 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {pdfUploadError && (
                  <p className="mt-1.5 text-[11px] font-medium text-rose-600">
                    {pdfUploadError}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block font-medium text-slate-700">所属学院</label>
                <select
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2"
                >
                  {categories.studyColleges.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">资料类型</label>
                <select
                  value={materialType}
                  onChange={(e) =>
                    setMaterialType(
                      e.target.value as '期末复习' | '历年试题' | '课程笔记' | '考研真题'
                    )
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2"
                >
                  <option value="期末复习">期末复习</option>
                  <option value="历年试题">历年试题</option>
                  <option value="课程笔记">课程笔记</option>
                  <option value="考研真题">考研真题</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">课程名称</label>
                <input
                  type="text"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  placeholder="如：大学物理"
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">适用专业 / 年份</label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={major}
                    onChange={(e) => setMajor(e.target.value)}
                    placeholder="专业"
                    className="w-2/3 rounded-lg border border-slate-200 bg-white px-2 py-2"
                  />
                  <input
                    type="text"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    placeholder="年份"
                    className="w-1/3 rounded-lg border border-slate-200 bg-white px-2 py-2"
                  />
                </div>
              </div>
              <label className="col-span-2 flex items-center gap-2 pt-1 text-xs text-emerald-700">
                <input
                  type="checkbox"
                  checked={licenseConfirmed}
                  onChange={(e) => setLicenseConfirmed(e.target.checked)}
                  required
                />
                <ShieldCheck className="h-3.5 w-3.5" />
                我承诺本学习资料具备合法校内分享权限，无涉密或侵权内容
              </label>
            </div>
          )}

          {section === 'competition' && (
            <div className="grid grid-cols-2 gap-3 rounded-2xl bg-indigo-50/50 p-3.5 text-xs">
              <div>
                <label className="mb-1 block font-medium text-slate-700">赛事/招募类型</label>
                <select
                  value={compLevel}
                  onChange={(e) =>
                    setCompLevel(
                      e.target.value as '国家级' | '省级' | '校级' | '科研招募' | '组队招募'
                    )
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2"
                >
                  {categories.competitionLevels.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">组织单位</label>
                <input
                  type="text"
                  value={organizer}
                  onChange={(e) => setOrganizer(e.target.value)}
                  placeholder="学院/校团委/个人"
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2"
                />
              </div>
              <div className="col-span-2">
                <label className="mb-1 block font-medium text-slate-700">官方通知链接</label>
                <input
                  type="url"
                  value={officialUrl}
                  onChange={(e) => setOfficialUrl(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2"
                />
              </div>
              <div className="col-span-2">
                <label className="mb-1 block font-medium text-slate-700">参赛/组队要求</label>
                <input
                  type="text"
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  placeholder="如：急需熟悉 Python 或 PPT 排版的队友"
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2"
                />
              </div>
            </div>
          )}

          {section === 'job' && (
            <div className="grid grid-cols-2 gap-3 rounded-2xl bg-emerald-50/50 p-3.5 text-xs">
              <div>
                <label className="mb-1 block font-medium text-slate-700">兼职类型</label>
                <select
                  value={jobType}
                  onChange={(e) =>
                    setJobType(
                      e.target.value as '家教信息' | '校内兼职' | '校外兼职' | '实习招聘'
                    )
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2"
                >
                  {categories.jobTypes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">薪资报酬</label>
                <input
                  type="text"
                  value={salary}
                  onChange={(e) => setSalary(e.target.value)}
                  placeholder="如：80元/小时"
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">工作地点</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="如：开元校区/泉舜"
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">联系方式 *</label>
                <input
                  type="text"
                  required
                  value={jobContact}
                  onChange={(e) => setJobContact(e.target.value)}
                  placeholder="微信 / QQ / 邮箱"
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2"
                />
              </div>
            </div>
          )}

          {section === 'market' && (
            <div className="grid grid-cols-2 gap-3 rounded-2xl bg-amber-50/60 p-3.5 text-xs">
              <div>
                <label className="mb-1 block font-medium text-slate-700">交易方向</label>
                <select
                  value={tradeType}
                  onChange={(e) => setTradeType(e.target.value as '出售' | '求购')}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2"
                >
                  <option value="出售">出售闲置</option>
                  <option value="求购">发布求购</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">物品分类</label>
                <select
                  value={marketCategory}
                  onChange={(e) =>
                    setMarketCategory(
                      e.target.value as '二手书籍' | '数码产品' | '生活用品' | '其他闲置'
                    )
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2"
                >
                  {categories.marketCategories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">价格（元）</label>
                <input
                  type="number"
                  min={0}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">新旧程度 & 校区</label>
                <div className="flex gap-1.5">
                  <select
                    value={condition}
                    onChange={(e) =>
                      setCondition(
                        e.target.value as '全新' | '99新' | '9成新' | '8成新' | '实用成色'
                      )
                    }
                    className="w-1/2 rounded-lg border border-slate-200 bg-white px-1.5 py-2"
                  >
                    <option value="全新">全新</option>
                    <option value="99新">99新</option>
                    <option value="9成新">9成新</option>
                    <option value="8成新">8成新</option>
                  </select>
                  <select
                    value={campus}
                    onChange={(e) =>
                      setCampus(e.target.value as '开元校区' | '西苑校区')
                    }
                    className="w-1/2 rounded-lg border border-slate-200 bg-white px-1.5 py-2"
                  >
                    <option value="开元校区">开元</option>
                    <option value="西苑校区">西苑</option>
                  </select>
                </div>
              </div>
              <div className="col-span-2">
                <label className="mb-1 block font-medium text-slate-700">卖家/买家联系方式 *</label>
                <input
                  type="text"
                  required
                  value={marketContact}
                  onChange={(e) => setMarketContact(e.target.value)}
                  placeholder="QQ / 微信（支持校内宿舍楼下面交）"
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2"
                />
              </div>
            </div>
          )}

          {section === 'official' && (
            <div className="grid grid-cols-2 gap-3 rounded-2xl bg-cyan-50/50 p-3.5 text-xs">
              <div>
                <label className="mb-1 block font-medium text-slate-700">发布部门</label>
                <select
                  value={officialDept}
                  onChange={(e) => setOfficialDept(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2"
                >
                  {(categories.officialDepartments || []).map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">公告类型</label>
                <select
                  value={officialCat}
                  onChange={(e) =>
                    setOfficialCat(
                      e.target.value as
                        | '教务通知'
                        | '校园公告'
                        | '评奖评优'
                        | '校历安排'
                        | '讲座活动'
                    )
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2"
                >
                  <option value="教务通知">教务通知</option>
                  <option value="校园公告">校园公告</option>
                  <option value="评奖评优">评奖评优</option>
                  <option value="校历安排">校历安排</option>
                  <option value="讲座活动">讲座活动</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">发文字号（选填）</label>
                <input
                  type="text"
                  value={officialDocNo}
                  onChange={(e) => setOfficialDocNo(e.target.value)}
                  placeholder="如：河科大教〔2026〕45号"
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">官网原文链接</label>
                <input
                  type="url"
                  value={officialNoticeUrl}
                  onChange={(e) => setOfficialNoticeUrl(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2"
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-800">详细说明</label>
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="补充详细描述、交易地点或注意事项..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-800">信息来源</label>
              <input
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-800">有效期至</label>
              <input
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-800">
              标签（空格或逗号分隔）
            </label>
            <input
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="如：开元校区 期末复习 急出"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={isUploadingPdf}
              className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-950 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              {isUploadingPdf ? 'PDF 上传中...' : '提交发布'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

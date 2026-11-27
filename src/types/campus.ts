export type SectionType = 'study' | 'competition' | 'job' | 'market' | 'official';

export type VerifyStatus = 'verified' | 'pending' | 'expired';

export type UserRole = 'student' | 'admin';

export interface UserAccount {
  id: string;
  studentId?: string;
  name: string;
  college: string;
  role: UserRole;
  avatarText: string;
}

export interface LoginRecord {
  id: string;
  userId?: string;
  name: string;
  college: string;
  role: UserRole;
  loginTime: string;
  device: string;
  avatarText: string;
}

export interface StudyMeta {
  college: string;
  major: string;
  course: string;
  year: string;
  materialType: '期末复习' | '历年试题' | '课程笔记' | '考研真题';
  fileFormat: string;
  fileSize: string;
  downloads: number;
  licenseConfirmed: boolean;
  downloadUrl?: string;
}

export interface CompetitionMeta {
  level: '国家级' | '省级' | '校级' | '科研招募' | '组队招募';
  organizer: string;
  regStart: string;
  regDeadline: string;
  requirements: string;
  officialUrl: string;
  experienceGuide?: string;
  teamNeeded?: string;
}

export interface JobMeta {
  jobType: '家教信息' | '校内兼职' | '校外兼职' | '实习招聘';
  workContent: string;
  location: string;
  salary: string;
  contact: string;
  auditNote?: string;
}

export interface MarketMeta {
  tradeType: '出售' | '求购';
  category: '二手书籍' | '数码产品' | '生活用品' | '其他闲置';
  price: number;
  originalPrice?: number;
  condition: '全新' | '99新' | '9成新' | '8成新' | '实用成色';
  campus: '开元校区' | '西苑校区';
  contact: string;
  consignmentReady?: boolean;
  coverColor: string;
}

export interface OfficialMeta {
  department: string;
  category: '教务通知' | '校园公告' | '竞赛通知' | '评奖评优' | '校历安排' | '讲座活动';
  docNumber?: string;
  officialUrl: string;
  isPinned?: boolean;
}

export interface CampusItem {
  id: string;
  section: SectionType;
  title: string;
  summary: string;
  content: string;
  authorId: string;
  authorName: string;
  source: string;
  publishedAt: string; // YYYY-MM-DD
  expiresAt: string;   // YYYY-MM-DD
  status: VerifyStatus;
  views: number;
  tags: string[];
  study?: StudyMeta;
  competition?: CompetitionMeta;
  job?: JobMeta;
  market?: MarketMeta;
  official?: OfficialMeta;
}

export interface ReportItem {
  id: string;
  itemId: string;
  itemTitle: string;
  section: SectionType;
  reason: '信息已过期' | '内容虚假/诈骗' | '信息有误需纠错' | '侵权或违规内容';
  detail: string;
  reporterName: string;
  createdAt: string;
  status: 'pending' | 'resolved';
  resolution?: string;
}

export interface CategoryConfig {
  studyColleges: string[];
  competitionLevels: string[];
  jobTypes: string[];
  marketCategories: string[];
  officialDepartments: string[];
}

export type ForumCategory = '学习交流' | '校园生活' | '组队打卡' | '失物互助';

export interface ForumComment {
  id: string;
  authorId: string;
  authorName: string;
  college?: string;
  avatarText: string;
  content: string;
  createdAt: string;
  likes?: number;
}

export interface ForumPost {
  id: string;
  title: string;
  content: string;
  category: ForumCategory;
  campus: '开元校区' | '西苑校区' | '全部校区';
  authorId: string;
  authorName: string;
  college: string;
  avatarText: string;
  isAnonymous?: boolean;
  createdAt: string;
  views: number;
  likes: number;
  tags: string[];
  comments: ForumComment[];
}

export interface SiteAnnouncement {
  id: string;
  title: string;
  content: string;
  isActive: boolean;
  publishedAt: string;
  updatedAt: string;
  authorName: string;
}

export interface SavedLoginProfile {
  userId: string;
  studentId?: string;
  name: string;
  college: string;
  role: UserRole;
  avatarText: string;
  lastLoginAt: string;
  device: string;
}

export interface SiteDailyStat {
  date: string;
  uv: number;
  pv: number;
}

export interface SiteUsageSummary {
  totalUniqueVisitors: number;
  totalPageViews: number;
  todayUniqueVisitors: number;
  todayPageViews: number;
  todayDate: string;
  registeredUsersCount: number;
  totalDownloads: number;
  totalForumPosts: number;
  totalForumComments: number;
  collegeCount: number;
  deviceBreakdown: { label: string; count: number }[];
  collegeBreakdown: { college: string; count: number }[];
  dailyHistory: SiteDailyStat[];
  source?: 'blobs' | 'memory' | 'local';
  updatedAt: string;
}

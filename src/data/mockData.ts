import type { CampusItem, CategoryConfig, ForumPost, ReportItem, UserAccount } from '../types/campus';
import { FORUM_SEED_POSTS } from './forumSeed.ts';

export const DEFAULT_CATEGORIES: CategoryConfig = {
  studyColleges: [
    '信息工程学院（人工智能学院）',
    '软件学院',
    '机电工程学院',
    '车辆与交通工程学院',
    '农业装备工程学院',
    '材料科学与工程学院',
    '数学与统计学院',
    '物理工程学院',
    '化学化工学院',
    '土木建筑学院',
    '商学院',
    '农学院（牡丹学院）',
    '食品与生物工程学院',
    '动物科技学院',
    '动物医学院',
    '园艺与植物保护学院',
    '基础医学与法医学院',
    '临床医学院',
    '医学技术与工程学院',
    '护理学院',
    '人文学院',
    '法学院（知识产权学院）',
    '马克思主义学院',
    '外国语学院',
    '艺术与设计学院',
    '体育学院',
    '莫动理工学院',
    '国际教育学院',
    '应用工程学院',
    '丽正书院',
    '河洛书院',
  ],
  competitionLevels: ['国家级', '省级', '校级', '科研招募', '组队招募'],
  jobTypes: ['校内兼职', '实习招聘'],
  marketCategories: ['二手书籍', '数码产品', '生活用品'],
  officialDepartments: [
    '教务处',
    '党委学工部',
    '校团委',
    '图书馆',
  ],
};

export const DEMO_USERS: UserAccount[] = [
  {
    id: 'admin_haust',
    studentId: 'admin01',
    name: '校信息审核员',
    college: '校团委/信息化中心',
    role: 'admin',
    avatarText: '管',
  },
];

export const INITIAL_LOGIN_RECORDS: import('../types/campus').LoginRecord[] = [];

export const INITIAL_CAMPUS_ITEMS: CampusItem[] = [];

export const INITIAL_REPORTS: ReportItem[] = [];

export const INITIAL_FORUM_POSTS: ForumPost[] = FORUM_SEED_POSTS;

import { getStore } from '@netlify/blobs';

interface ForumComment {
  id: string;
  authorId: string;
  authorName: string;
  college?: string;
  avatarText: string;
  content: string;
  createdAt: string;
}

interface ForumPost {
  id: string;
  title: string;
  content: string;
  category: '学习交流' | '校园生活' | '组队打卡' | '失物互助';
  campus: '开元校区' | '西苑校区' | '全部校区';
  authorId: string;
  authorName: string;
  college?: string;
  avatarText: string;
  isAnonymous: boolean;
  createdAt: string;
  views: number;
  likes: number;
  tags: string[];
  comments: ForumComment[];
}

const DEFAULT_POSTS: ForumPost[] = [
  {
    id: "post-101",
    title: "开元校区嘉园三楼新开的自选称重窗口真实测评，附推荐与避坑点",
    content: "今天中午和室友去打卡了嘉园三楼靠东侧新开的自选称重快餐。整体菜品种类挺丰富的，推荐那个黑椒牛肉丸和干锅千页豆腐，肉质很嫩且入味！不过避坑提醒：炸鸡块稍微有点硬，可能是放久了；计价按克数算，丸子和水分多的绿叶菜压秤比较厉害，建议大家先把菜沥一沥水再夹，人均大概 14~18 块能吃很饱，支持校园卡和微信支付。",
    category: "校园生活",
    campus: "开元校区",
    authorId: "stu_20230501",
    authorName: "周同学",
    college: "食品与生物工程学院",
    avatarText: "周",
    isAnonymous: false,
    createdAt: "2026-11-27 12:45",
    views: 428,
    likes: 36,
    tags: ["嘉园美食", "开元食堂", "避坑指南", "干饭人"],
    comments: [
      {
        id: "c-101-1",
        authorId: "stu_20230101",
        authorName: "陈同学",
        college: "信息工程学院（人工智能学院）",
        avatarText: "陈",
        content: "同感！今天中午也去吃了，那个手撕包菜也很不错，酸辣爽口。",
        createdAt: "2026-11-27 13:02"
      },
      {
        id: "c-101-2",
        authorId: "stu_20230302",
        authorName: "刘学姐",
        college: "商学院",
        avatarText: "刘",
        content: "多谢提醒，明天就去试试黑椒牛肉丸！",
        createdAt: "2026-11-27 13:20"
      }
    ]
  },
  {
    id: "post-102",
    title: "请问西苑和大一开元的高等数学统考卷难度一样吗？往年题型分值求教",
    content: "各位学长学姐好！我是机电大一新生，想请教一下期末公共基础课《高等数学（上）》两校区是统一时间、统一试卷流水阅卷吗？大题一般考哪些题型？求指点一下期末最后两周的冲刺重点！",
    category: "学习交流",
    campus: "开元校区",
    authorId: "stu_20240211",
    authorName: "林同学",
    college: "机电工程学院",
    avatarText: "林",
    isAnonymous: false,
    createdAt: "2026-11-27 10:15",
    views: 612,
    likes: 52,
    tags: ["高等数学", "期末统考", "复习经验", "学习求助"],
    comments: [
      {
        id: "c-102-1",
        authorId: "stu_20220208",
        authorName: "数统助教张学长",
        college: "数学与统计学院",
        avatarText: "张",
        content: "统一出卷、统一闭卷考试、教务处流水批改。重点必考：洛必达极限、隐函数求导、定积分换元法、二阶常系数微分方程特解。咱们平台【学习资料】里的分册02讲义总结得很全，直接下载背公式就行！",
        createdAt: "2026-11-27 10:48"
      },
      {
        id: "c-102-2",
        authorId: "stu_20230315",
        authorName: "王学长",
        college: "车辆与交通工程学院",
        avatarText: "王",
        content: "往年填空选择 40 分，大题 60 分，步骤分抓好及格不难，别弃考！",
        createdAt: "2026-11-27 11:05"
      }
    ]
  },
  {
    id: "post-103",
    title: "西苑校区南区操场晚上夜跑打卡！寻 2~3 位准备四六级晨读或慢跑搭子",
    content: "西苑校区寻找同伴！平时晚上 20:30~21:30 在南区操场慢跑 3~5 公里，节奏大概 6 分半配速，顺便复习 12 月的大学英语六级词汇。一个人跑容易偷懒犯困，希望找 2~3 个自律有毅力的搭子，互相督促打卡打卡！男女不限，欢迎私信或评论区留言。",
    category: "组队打卡",
    campus: "西苑校区",
    authorId: "stu_20230409",
    authorName: "李同学",
    college: "商学院",
    avatarText: "李",
    isAnonymous: false,
    createdAt: "2026-11-26 21:10",
    views: 339,
    likes: 28,
    tags: ["夜跑搭子", "西苑操场", "四六级", "自律打卡"],
    comments: [
      {
        id: "c-103-1",
        authorId: "stu_20230412",
        authorName: "韩同学",
        college: "材料科学与工程学院",
        avatarText: "韩",
        content: "我每天晚上也在南操跑！求拉，今晚 8 点半准时在操场主席台见！",
        createdAt: "2026-11-26 21:35"
      }
    ]
  },
  {
    id: "post-104",
    title: "【急寻失主】开元图书馆四楼考研自习区遗落一本蓝色活页笔记与学生证",
    content: "今天晚上 21:50 图书馆闭馆时，在开元图书馆四楼自修室 A 区 42 号桌位上捡到一本蓝色线圈活页笔记本，里面夹有《工科核心课程复习公式》，另外夹有一张姓名含“信息工程”的学生借阅卡。请失主看到后联系我，或者明天早上 8:30 去开元图书馆一楼总服务台认领，已交代值班老师登记。",
    category: "失物互助",
    campus: "开元校区",
    authorId: "stu_20230105",
    authorName: "赵同学",
    college: "人文学院",
    avatarText: "赵",
    isAnonymous: false,
    createdAt: "2026-11-26 22:15",
    views: 512,
    likes: 47,
    tags: ["失物寻物", "开元图书馆", "暖心互助", "学生证"],
    comments: [
      {
        id: "c-104-1",
        authorId: "admin_haust",
        authorName: "图书馆服务组",
        college: "校图书馆",
        avatarText: "管",
        content: "感谢这位热心同学！借阅卡与笔记已由一楼总服务台工作人员妥善保管，失主凭校园卡即可核验取回。",
        createdAt: "2026-11-27 08:35"
      }
    ]
  },
  {
    id: "post-105",
    title: "工科大二《工程制图》截交相贯线求实长直角三角形法速成心得分享",
    content: "最近好多大一、大二的学弟学妹在群里问工程制图的大题。这里给大伙提炼一下直角三角形法：一条已知直线的投影长做一条直角边，两端点对另一个投影面的坐标差（ΔZ 或 ΔY）做另一条直角边，斜边就是空间真实长度！所夹锐角就是对该投影面的倾角 α 或 β。记住口诀：'投影为底，坐标差为高，斜边为实长'，考试出画法几何作图题至少省 10 分钟！",
    category: "学习交流",
    campus: "全部校区",
    authorId: "stu_20220318",
    authorName: "孙学长",
    college: "农业装备工程学院",
    avatarText: "孙",
    isAnonymous: false,
    createdAt: "2026-11-26 16:30",
    views: 486,
    likes: 64,
    tags: ["工程制图", "AutoCAD", "解题干货", "工科必备"],
    comments: []
  },
  {
    id: "post-106",
    title: "琴湖的黑天鹅又在湖心岛孵出小天鹅啦！提醒大家观赏注意文明哦",
    content: "今天下午下课路过开元琴湖，看到黑天鹅带着三只毛茸茸的小天鹅宝宝在湖边游动，超级可爱治愈！提醒大家：最近天气渐凉，路过拍照打卡时请保持距离，千万不要往湖里投喂辣条、薯片或发霉面包，湖边有专门的观赏步道，大家共同保护咱们美丽的校园生态呀～",
    category: "校园生活",
    campus: "开元校区",
    authorId: "stu_20230620",
    authorName: "宋同学",
    college: "动物科技学院",
    avatarText: "宋",
    isAnonymous: false,
    createdAt: "2026-11-26 15:20",
    views: 598,
    likes: 83,
    tags: ["琴湖黑天鹅", "开元风景", "文明校园", "治愈日常"],
    comments: []
  },
  {
    id: "post-107",
    title: "第十七届“挑战杯”课外学术科技竞赛招募 1 名懂前端 React 或 UI 的同学",
    content: "我们是信息工程学院与机电工程学院联合组建的参赛团队，目前正在研发一款面向农机装备状态远程监测的物联网数据看板系统。项目已完成硬件端传感器采集与嵌入式通信，现有 4 位核心成员，现急需招募 1 位对前端技术（React / Vue 或 TailwindCSS）或 UI/UX 视觉设计感兴趣的河科大在校生，负责答辩展示界面的美化和交互。学校立项支持，获奖可计入二课创新创业学分与保研加分！有意愿的同学请在下方留言或私信交流。",
    category: "组队打卡",
    campus: "开元校区",
    authorId: "stu_20220108",
    authorName: "郭学长",
    college: "信息工程学院（人工智能学院）",
    avatarText: "郭",
    isAnonymous: false,
    createdAt: "2026-11-25 19:40",
    views: 445,
    likes: 39,
    tags: ["挑战杯", "竞赛组队", "前端开发", "创新创业"],
    comments: []
  },
  {
    id: "post-108",
    title: "【寻物启事】西苑一饭门口捡到一个黑色小熊钥匙扣，内附一把宿舍钥匙",
    content: "中午 12 点左右在西苑第一餐厅西门口台阶处捡到的，上面挂着一个皮质小熊钥匙扣和一把带有蓝色胶套的宿舍钥匙。怕失主回不去寝室，已经交给西苑校区一号宿舍楼门卫大爷处，失主请尽快前往门卫室认领并核对钥匙特征。",
    category: "失物互助",
    campus: "西苑校区",
    authorId: "stu_20230325",
    authorName: "马同学",
    college: "车辆与交通工程学院",
    avatarText: "马",
    isAnonymous: false,
    createdAt: "2026-11-25 13:10",
    views: 276,
    likes: 22,
    tags: ["西苑一饭", "钥匙招领", "失物互助", "暖心河科"],
    comments: []
  }
];

// 内存回退缓存（应对无 Blobs 环境）
let inMemoryPosts: ForumPost[] = [...DEFAULT_POSTS];

async function getLivePosts(): Promise<ForumPost[]> {
  try {
    const store = getStore({ name: 'haust_forum_store', consistency: 'strong' });
    const saved = await store.get('posts', { type: 'json' });
    if (Array.isArray(saved) && saved.length > 0) {
      return saved as ForumPost[];
    }
    // 首次初始化
    await store.setJSON('posts', DEFAULT_POSTS);
    return DEFAULT_POSTS;
  } catch (err) {
    console.warn('Netlify Blobs inaccessible, fallback to memory:', err);
    return inMemoryPosts;
  }
}

async function saveLivePosts(posts: ForumPost[]): Promise<void> {
  inMemoryPosts = posts;
  try {
    const store = getStore({ name: 'haust_forum_store', consistency: 'strong' });
    await store.setJSON('posts', posts);
  } catch (err) {
    console.warn('Failed to save to Netlify Blobs:', err);
  }
}

export default async (req: Request) => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Content-Type': 'application/json; charset=utf-8',
  };

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  try {
    if (req.method === 'GET') {
      const posts = await getLivePosts();
      return new Response(JSON.stringify({ success: true, count: posts.length, data: posts }), {
        status: 200,
        headers: corsHeaders,
      });
    }

    if (req.method === 'POST') {
      const body = await req.json();
      const action = body.action;
      const posts = await getLivePosts();

      if (action === 'create') {
        const newPost: ForumPost = {
          ...body.post,
          id: 'post-' + Date.now(),
          createdAt: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-').slice(0, 16),
          views: 1,
          likes: 0,
          comments: [],
        };
        const updated = [newPost, ...posts];
        await saveLivePosts(updated);
        return new Response(JSON.stringify({ success: true, post: newPost, total: updated.length }), {
          status: 201,
          headers: corsHeaders,
        });
      }

      if (action === 'comment') {
        const { postId, comment } = body;
        const target = posts.find((p) => p.id === postId);
        if (!target) {
          return new Response(JSON.stringify({ success: false, message: '帖子不存在' }), {
            status: 404,
            headers: corsHeaders,
          });
        }
        const newComment: ForumComment = {
          ...comment,
          id: 'c-' + Date.now(),
          createdAt: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-').slice(0, 16),
        };
        target.comments.push(newComment);
        await saveLivePosts(posts);
        return new Response(JSON.stringify({ success: true, comment: newComment }), {
          status: 200,
          headers: corsHeaders,
        });
      }

      if (action === 'like') {
        const { postId } = body;
        const target = posts.find((p) => p.id === postId);
        if (target) {
          target.likes += 1;
          await saveLivePosts(posts);
          return new Response(JSON.stringify({ success: true, likes: target.likes }), {
            status: 200,
            headers: corsHeaders,
          });
        }
        return new Response(JSON.stringify({ success: false, message: '未找到该帖子' }), {
          status: 404,
          headers: corsHeaders,
        });
      }

      if (action === 'delete') {
        const { postId } = body;
        const filtered = posts.filter((p) => p.id !== postId);
        await saveLivePosts(filtered);
        return new Response(JSON.stringify({ success: true, count: filtered.length }), {
          status: 200,
          headers: corsHeaders,
        });
      }

      return new Response(JSON.stringify({ success: false, message: '未知操作指令' }), {
        status: 400,
        headers: corsHeaders,
      });
    }

    return new Response(JSON.stringify({ success: false, message: '不支持的请求方法' }), {
      status: 405,
      headers: corsHeaders,
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ success: false, error: error.message }), {
      status: 500,
      headers: corsHeaders,
    });
  }
};

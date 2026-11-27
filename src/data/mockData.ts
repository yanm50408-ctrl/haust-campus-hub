import type { CampusItem, CategoryConfig, ReportItem, UserAccount } from '../types/campus';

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
    id: 'stu_20230101',
    studentId: '2314010101',
    name: '陈同学',
    college: '信息工程学院（人工智能学院）',
    role: 'student',
    avatarText: '陈',
  },
  {
    id: 'admin_haust',
    studentId: 'admin01',
    name: '校信息审核员',
    college: '校团委/信息化中心',
    role: 'admin',
    avatarText: '管',
  },
];

export const INITIAL_LOGIN_RECORDS: import('../types/campus').LoginRecord[] = [
  {
    id: 'rec-001',
    name: '张同学',
    college: '机电工程学院',
    role: 'student',
    loginTime: '2026-11-27 23:42',
    device: 'Windows 桌面端 (Chrome)',
    avatarText: '张',
  },
  {
    id: 'rec-002',
    name: '李同学',
    college: '数学与统计学院',
    role: 'student',
    loginTime: '2026-11-27 22:15',
    device: 'iOS 移动端 (Safari)',
    avatarText: '李',
  },
  {
    id: 'rec-003',
    name: '陈同学',
    college: '信息工程学院（人工智能学院）',
    role: 'student',
    loginTime: '2026-11-27 21:08',
    device: 'Android 移动端 (微信内置浏览器)',
    avatarText: '陈',
  },
  {
    id: 'rec-004',
    name: '刘同学',
    college: '车辆与交通工程学院',
    role: 'student',
    loginTime: '2026-11-27 20:30',
    device: 'Windows 桌面端 (Edge)',
    avatarText: '刘',
  },
  {
    id: 'rec-005',
    name: '周学姐',
    college: '外国语学院',
    role: 'student',
    loginTime: '2026-11-27 18:55',
    device: 'iOS 移动端 (Safari)',
    avatarText: '周',
  },
  {
    id: 'rec-006',
    name: '王同学',
    college: '数学与统计学院',
    role: 'student',
    loginTime: '2026-11-27 17:20',
    device: 'macOS 桌面端 (Chrome)',
    avatarText: '王',
  },
  {
    id: 'rec-007',
    name: '赵同学',
    college: '马克思主义学院',
    role: 'student',
    loginTime: '2026-11-27 15:40',
    device: 'Android 移动端',
    avatarText: '赵',
  },
];

export const INITIAL_CAMPUS_ITEMS: CampusItem[] = [
  // ================= 1. 真实可下载学习资料区（工科核心课程学习笔记全系列） =================
  {
    id: 'study-100',
    section: 'study',
    title: '《工科核心课程学习笔记·分册01》学习地图与复习方法论',
    summary: '梳理三层课程依赖链（工具/模型/工程），工科三类能力训练标准，三遍复习法与考场得分策略。',
    content:
      `【知识体系与工科思维】
工科学习的本质不是记忆单个概念，而是构建“工具层 → 模型层 → 工程基础层”的严密递进链路。
1. 工具层（大一上/下）：高等数学（提供连续微积分分析工具）、线性代数（提供离散与多维变换矩阵工具）、C语言程序设计（建立计算机内存与逻辑控制基石）、工程制图（掌握工程表达的标准图纸语言）。
2. 模型层（大一下/大二上）：大学物理（确立动量、电磁、热力学守恒模型）、概率论与数理统计（刻画随机现象与数据估计）、Python与科学计算（实现工程数值仿真与算法建模）。
3. 工程基础层（大二下）：理论力学（受力与平衡系统）、材料力学（强度刚度稳定性）、电路分析（基尔霍夫与相量系统）、工程材料（金属组织与热处理性能）。

【三阶段四维度复习方法论】
- 阶段一：梳理骨架（考试前 3~4 周）
  不盲目刷题，对照教学大纲与考试大纲，画出单科一页纸思维导图，标注出 70% 必考核心章、20% 综合应用章与 10% 拓展细节。
- 阶段二：专题击破（考试前 2 周）
  按题型进行专项训练。工科考试 80% 的大题题型固定（如高数多元极值、线代解方程组、大物安培环路、C语言链表）。每种题型吃透 2~3 道典型例题并形成标准化破题步骤。
- 阶段三：全真模考与错题反刍（考前 3~5 天）
  严格计时完成近 3 年期末统考试卷。对错题追溯到具体公式推导和定义漏洞，杜绝“看一眼答案觉得会了就过”。

【考场答题策略与提分法则】
1. 试卷浏览（前 2 分钟）：通览全卷，标出一眼有思路的送分题与计算量庞大的压轴题，按“先易后难、先熟后生”顺序作答。
2. 步骤分优先原则：工科大题严格按步骤给分！即使最终数值算错或时间不够，只要写出：①研究对象与受力/电路分析图；②适用的原始物理定律/数学定理公式；③代入已知量列出方程式，即可拿到 60%~75% 的核心分。
3. 临考草稿纸分区法：草稿纸对折分栏书写，标明题号。便于检查时快速定位运算过程，避免因草稿混乱导致誊写错误。

【期末通关自查清单】
- [ ] 是否已梳理出本门课程的前置依赖与后续支撑课程？
- [ ] 是否掌握每章 3 个核心定义与 2 个高频定理的物理/几何含义？
- [ ] 是否整理了专属错题本，并能不看解析独立做对 2 遍以上？
- [ ] 近 3 年期末真题是否在无参考资料状态下达到 80 分以上？`,
    authorId: 'stu_20230101',
    authorName: '学业规划发展中心',
    source: '河南科技大学学业辅导站',
    publishedAt: '2026-11-27',
    expiresAt: '2027-07-15',
    status: 'verified',
    views: 2180,
    tags: ['学习地图', '复习方法', '全科通关', '直接下载'],
    study: {
      college: '全校工科通用',
      major: '工科全专业通识',
      course: '学习方法论',
      year: '2026-2027',
      materialType: '课程笔记',
      fileFormat: 'PDF',
      fileSize: '35 KB',
      downloads: 1420,
      licenseConfirmed: true,
      downloadUrl: '/downloads/haust_study_map_methodology.pdf',
    },
  },
  {
    id: 'study-101',
    section: 'study',
    title: '《工科核心课程学习笔记·分册02》高等数学期末核心公式与解题套路',
    summary: '等价无穷小、求极限七武器、基本求导积分表、中值定理三构造、二阶微分方程、重积分与场论三大公式。',
    content:
      `【核心架构与知识图谱】
高等数学（上、下）是全校工科课程的数学底座。核心主线：极限（基石）→ 导数与微分（局部线性逼近）→ 不定积分与定积分（微元累积求和）→ 常微分方程（动态系统物理建模）→ 多元微积分（空间几何与场论）→ 无穷级数（函数逼近与离散展开）。

【高频必备公式与定律速查】
1. 8大高频等价无穷小（x -> 0 时）：
   sin x ~ x,  tan x ~ x,  arcsin x ~ x,  arctan x ~ x
   e^x - 1 ~ x,  ln(1 + x) ~ x,  1 - cos x ~ 0.5 * x^2,  (1 + x)^a - 1 ~ a * x
2. 洛必达法则适用红线：仅限 0/0 或 inf/inf 型，且导数之比极限存在或为无穷大，使用前务必先验证定势条件，能化简或等价代换的必须先处理！
3. 泰勒公式（麦克劳林展开必背项）：
   e^x = 1 + x + x^2/2! + x^3/3! + ...
   sin x = x - x^3/3! + x^5/5! - ...
   cos x = 1 - x^2/2! + x^4/4! - ...
   ln(1 + x) = x - x^2/2 + x^3/3 - ...
4. 华里士（Wallis / 点火公式）：
   ∫[0 to pi/2] sin^n(x) dx = ∫[0 to pi/2] cos^n(x) dx
   若 n 为偶数：(n-1)/n * (n-3)/(n-2) * ... * 1/2 * (pi/2)
   若 n 为奇数：(n-1)/n * (n-3)/(n-2) * ... * 2/3 * 1
5. 多元微分无条件极值判别法：
   令 fx = 0, fy = 0 得驻点 (x0, y0)。记 A = fxx, B = fxy, C = fyy，判别式 Δ = AC - B^2：
   - Δ > 0 且 A < 0：极大值；
   - Δ > 0 且 A > 0：极小值；
   - Δ < 0：非极值（马鞍点）；
   - Δ = 0：方法失效，需用定义或其他方法。
6. 重积分与场论三大定理：
   - 格林公式（平面封闭曲线 → 二重积分）：∮ L Pdx + Qdy = ∬ D (∂Q/∂x - ∂P/∂y) dxdy
   - 高斯公式（空间封闭曲面 → 三重积分）：∯ S Pdydz + Qdzdx + Rdxdy = ∭ Ω (∂P/∂x + ∂Q/∂y + ∂R/∂z) dxdydz
   - 斯托克斯公式（空间空间曲线 → 曲面积分）：旋度在曲面上的通量。

【考场高频失分点与避坑警示】
- 陷阱 1：等价无穷小在加减法中乱用！原则：只有在相减后首项不抵消或整体乘除因子中才可直接代换。
- 陷阱 2：分段函数分界点处的导数直接求导带入！致命错误！分界点处导数必须使用导数定义 limit_{x->x0} (f(x)-f(x0))/(x-x0) 求解！
- 陷阱 3：二重积分极坐标转化漏乘雅可比行列式 r！即 dxdy = r dr dθ。
- 陷阱 4：格林公式与高斯公式忘记验证“封闭性”与“方向”！格林公式要求 L 为逆时针正向，不封闭需补线；高斯公式要求 S 为外侧正向。

【典型题型破题模板】
- 题型：二阶常系数非齐次线性微分方程 y'' + py' + qy = f(x)
  步骤 1：写出特征方程 r^2 + pr + q = 0，求特征根 r1, r2，写出对应齐次通解 Y(x)。
  步骤 2：根据自由项 f(x) = e^(λx) * Pm(x)，设特解 y* = x^k * e^(λx) * Qm(x)（若 λ 不是特征根 k=0，是单根 k=1，是重根 k=2）。
  步骤 3：代入原方程比较同类项系数，求出待定常数，最终通解 y = Y(x) + y*。

【期末通关自查清单】
- [ ] 能否熟练默写 16 个基本初等函数求导公式与 12 个不定积分基本公式？
- [ ] 罗尔定理、拉格朗日中值定理、柯西中值定理的辅助函数构造是否掌握？
- [ ] 级数敛散性判别法（比值法、根值法、交错级数莱布尼茨法）是否能一分钟定结论？`,
    authorId: 'stu_20230208',
    authorName: '数理辅导组',
    source: '数学与统计学院学业辅导中心',
    publishedAt: '2026-11-27',
    expiresAt: '2027-07-15',
    status: 'verified',
    views: 3450,
    tags: ['高等数学', '期末必背', '核心公式', '直接下载'],
    study: {
      college: '数学与统计学院',
      major: '全校公共基础课',
      course: '高等数学',
      year: '2026-2027',
      materialType: '期末复习',
      fileFormat: 'PDF',
      fileSize: '48 KB',
      downloads: 2130,
      licenseConfirmed: true,
      downloadUrl: '/downloads/haust_advanced_mathematics.pdf',
    },
  },
  {
    id: 'study-102',
    section: 'study',
    title: '《工科核心课程学习笔记·分册03》线性代数核心公式与解题套路',
    summary: '行列式计算性质、初等行变换与秩、方程组解结构六步法、特征值实对称正交化及二次型正定判别。',
    content:
      `【核心架构与知识图谱】
线性代数贯穿全书的核心是一体多面：矩阵 ↔ 线性变换 ↔ 向量组 ↔ 线性方程组 ↔ 二次型。
解题总枢纽是「矩阵的初等行变换」与「秩 (Rank)」。无论多复杂的代数结构，化为行最简形阶梯矩阵后一览无余。

【高频必备公式与定理速查】
1. 行列式性质与计算：
   - 两个行/列对换，行列式变号；某行有公因子 k 可提至外面；某行 k 倍加至另一行，行列式值不变。
   - 上（下）三角行列式等于主对角线元素乘积。
   - 范德蒙行列式：V_n = ∏_{1 <= j < i <= n} (x_i - x_j)。
2. 伴随矩阵 A* 的八大性质：
   - A * A* = A* * A = |A| * E
   - |A*| = |A|^(n - 1)
   - (A*)^(-1) = (A^(-1))* = A / |A|
   - (kA)* = k^(n - 1) * A*
   - (A^T)* = (A*)^T
   - rank(A*) 的三段结论：
     若 rank(A) = n，则 rank(A*) = n；
     若 rank(A) = n - 1，则 rank(A*) = 1；
     若 rank(A) < n - 1，则 rank(A*) = 0。
3. 矩阵的秩 (Rank) 不等式：
   - rank(AB) <= min(rank(A), rank(B))
   - rank(A + B) <= rank(A) + rank(B)
   - 西尔维斯特不等式：rank(A) + rank(B) - n <= rank(AB)
4. 线性方程组解的结构（设未知数个数为 n）：
   - 齐次方程组 Ax = 0：基础解系包含未知向量个数为 n - rank(A)。
   - 非齐次方程组 Ax = b：
     若 rank(A) != rank(A|b)，无解；
     若 rank(A) == rank(A|b) == n，有唯一解；
     若 rank(A) == rank(A|b) = r < n，有无穷多解，通解结构为：特解 + 齐次通解。
5. 实对称矩阵特征值与相似对角化：
   - 实对称矩阵属于不同特征值的特征向量必然正交。
   - 必存在正交矩阵 P (P^T * P = E)，使得 P^T * A * P = P^(-1) * A * P = 对角阵 Λ。

【考场高频失分点与避坑警示】
- 陷阱 1：矩阵乘法不满足交换律！AB != BA，因此 (A+B)^2 = A^2 + AB + BA + B^2，切勿拆成 A^2 + 2AB + B^2。
- 陷阱 2：初等行变换与初等列变换混用！求方程组解、求极大无关组、求向量坐标时，【只能做初等行变换】，一旦做列变换未知数顺序将被彻底打乱！
- 陷阱 3：施密特正交化时分母漏写模长平方！计算公式为 β2 = α2 - ((α2, β1)/(β1, β1)) * β1，分母是内积 (β1, β1) 即模的平方。

【典型题型破题模板】
- 题型：用正交变换化二次型 f(x) = x^T * A * x 为标准形
  步骤 1：写出二次型的实对称矩阵 A（注意交叉项系数减半填入对称位置）。
  步骤 2：计算特征多项式 |λE - A| = 0，求出特征值 λ1, λ2, λ3。
  步骤 3：分别解方程组 (λi * E - A)x = 0，求出对应的特征向量 ξi。
  步骤 4：正交化（重根对应向量做施密特正交化）+ 单位化，得到正交矩阵 P。
  步骤 5：写出正交变换 x = Py，化为标准形 f = λ1 * y1^2 + λ2 * y2^2 + λ3 * y3^2。

【期末通关自查清单】
- [ ] 是否掌握克拉默法则的前提条件（方程个数等于未知数个数且系数行列式不为 0）？
- [ ] 能否熟练用初等行变换求逆矩阵 (A|E) -> (E|A^(-1))？
- [ ] 二次型正定的充要条件（各阶顺序主子式全大于 0、特征值全大于 0）是否熟记？`,
    authorId: 'stu_20230208',
    authorName: '数统学院助教组',
    source: '数学与统计学院公共课辅导',
    publishedAt: '2026-11-27',
    expiresAt: '2027-07-15',
    status: 'verified',
    views: 2890,
    tags: ['线性代数', '公共基础课', '矩阵公式', '直接下载'],
    study: {
      college: '数学与统计学院',
      major: '全校理工经管公共基础课',
      course: '线性代数',
      year: '2026-2027',
      materialType: '期末复习',
      fileFormat: 'PDF',
      fileSize: '42 KB',
      downloads: 1870,
      licenseConfirmed: true,
      downloadUrl: '/downloads/haust_linear_algebra.pdf',
    },
  },
  {
    id: 'study-103',
    section: 'study',
    title: '《工科核心课程学习笔记·分册04》概率论与数理统计考点速查',
    summary: '八大常见分布期望与方差表、全概贝叶斯公式、协方差极限定理、三大抽样分布及参数估计与假设检验。',
    content:
      `【核心架构与知识图谱】
概率论与数理统计是处理随机性与工程数据不确定性的数学分支。
前五章概率论：随机事件与概率（古典概型/几何概型/条件概率）→ 一维随机变量及其分布（离散/连续）→ 二维随机变量及其分布（联合/边缘/条件分布、独立性）→ 数字特征（期望/方差/协方差/相关系数）→ 极限定理（大数定律/中心极限定理）。
后三章数理统计：三大抽样分布（卡方/t/F）→ 参数估计（点估计：矩估计与极大似然估计；区间估计）→ 假设检验。

【高频必备公式与分布速查】
1. 条件概率、全概与贝叶斯公式：
   - 条件概率：P(B|A) = P(AB) / P(A)
   - 全概率公式：P(B) = ∑ P(Ai) * P(B|Ai)（将复杂事件分解为完备事件组）
   - 贝叶斯公式（逆概率/后验概率）：P(Ak|B) = [P(Ak) * P(B|Ak)] / [∑ P(Ai) * P(B|Ai)]
2. 常见分布数字特征表：
   - 0-1 分布 B(1, p)：E(X) = p,  D(X) = p(1 - p)
   - 二项分布 B(n, p)：E(X) = np,  D(X) = np(1 - p)
   - 泊松分布 P(λ)：E(X) = λ,  D(X) = λ
   - 均匀分布 U(a, b)：E(X) = (a + b)/2,  D(X) = (b - a)^2 / 12
   - 指数分布 E(λ)：E(X) = 1/λ,  D(X) = 1/λ^2
   - 正态分布 N(μ, σ^2)：E(X) = μ,  D(X) = σ^2；标准正态化 Z = (X - μ)/σ ~ N(0, 1)
3. 期望与方差的运算性质：
   - E(aX + bY) = aE(X) + bE(Y)（恒成立，不要求独立）
   - 若 X, Y 相互独立，则 E(XY) = E(X) * E(Y)
   - D(X) = E(X^2) - [E(X)]^2（方差计算核心简便公式！）
   - D(aX + b) = a^2 * D(X)
   - D(X ± Y) = D(X) + D(Y) ± 2*Cov(X, Y)；若独立，则 D(X ± Y) = D(X) + D(Y)
4. 协方差与相关系数：
   - Cov(X, Y) = E(XY) - E(X)E(Y)
   - ρ_xy = Cov(X, Y) / (sqrt(D(X)) * sqrt(D(Y)))，满足 -1 <= ρ_xy <= 1
   - ρ_xy = 0 称 X 与 Y 不相关；若 (X, Y) 服从二维正态分布，则【不相关 ⇔ 相互独立】！
5. 三大抽样分布构造：
   - 卡方分布 χ^2(n)：n 个独立标准正态变量的平方和 ∑ Xi^2。
   - t 分布 t(n)：X / sqrt(Y / n)，其中 X ~ N(0, 1), Y ~ χ^2(n) 且独立。
   - F 分布 F(n1, n2)：(U / n1) / (V / n2)，其中 U ~ χ^2(n1), V ~ χ^2(n2) 且独立。

【考场高频失分点与避坑警示】
- 陷阱 1：求二维连续型随机变量边缘概率密度时，积分限找错！必须画出平面区域草图，看清 X 或 Y 的活动范围。
- 陷阱 2：极大似然估计未取对数或遇边界无法求导！如均匀分布 U(0, θ)，似然函数 L(θ) = 1/θ^n * I(x(n) <= θ)，属于单调递减函数，驻点求导法失效，应直接由单调性得 θ_hat = max(X1, ..., Xn)。
- 陷阱 3：样本方差 S^2 的分母是 n - 1，而非 n（无偏估计要求）！

【典型题型破题模板】
- 题型：求未知参数 θ 的矩估计量与极大似然估计量
  矩估计：
  ① 算理论一阶原点矩 E(X) = g(θ)；
  ② 令 E(X) = 样本均值 X_bar；
  ③ 反解得到 θ_hat = g^(-1)(X_bar)。
  极大似然估计（MLE）：
  ① 写出似然函数 L(θ) = ∏ f(xi; θ)；
  ② 两边取自然对数 ln L(θ)；
  ③ 对 θ 求导并令导数等于 0：d(ln L)/dθ = 0；
  ④ 解驻点方程，得到极大似然估计量 θ_hat。

【期末通关自查清单】
- [ ] 连续型随机变量分布函数 F(x) = ∫_{-∞}^x f(t) dt 的性质与微分关系是否清晰？
- [ ] 列联表离散型联合分布律的行和列与边缘分布律对应关系是否掌握？
- [ ] 中心极限定理的标准化形式 (∑ Xi - nμ) / (σ * sqrt(n)) ~ N(0, 1) 是否能灵活用于近似计算？`,
    authorId: 'stu_20230209',
    authorName: '概率论课程组',
    source: '数学与统计学院教学资料',
    publishedAt: '2026-11-27',
    expiresAt: '2027-07-15',
    status: 'verified',
    views: 2360,
    tags: ['概率论', '数理统计', '公式汇编', '直接下载'],
    study: {
      college: '数学与统计学院',
      major: '工科与经管类专业',
      course: '概率论与数理统计',
      year: '2026-2027',
      materialType: '期末复习',
      fileFormat: 'PDF',
      fileSize: '39 KB',
      downloads: 1520,
      licenseConfirmed: true,
      downloadUrl: '/downloads/haust_probability_and_statistics.pdf',
    },
  },
  {
    id: 'study-104',
    section: 'study',
    title: '《工科核心课程学习笔记·分册05》大学物理期末公式定理与模型手册',
    summary: '动量与角动量守恒、刚体定轴转动定律与平行轴、振动机械波、热力学循环、高斯定理、波动光学及量子物理。',
    content:
      `【核心架构与知识图谱】
大学物理涵盖力学、电磁学、热力学、波动与光学、近代物理基础五大支柱。
复习总纲领：
- 力学抓守恒定律：动量守恒、角动量守恒、机械能守恒。
- 刚体抓转动定律与转动惯量：M = I * β，平行轴定理。
- 热学抓状态方程与两条热力学定律：pV = nRT，Q = ΔE + W，卡诺循环效率。
- 电磁学抓两个通量定理与两个环路定理：高斯定理、安培环路定理、法拉第感应定律。
- 波动与光学抓振动方程与光程差：相位差与光程差转化、杨氏双缝、劈尖干涉、单缝衍射。

【高频必备公式与定律速查】
1. 刚体定轴转动与转动惯量：
   - 转动定律：M_合 = I * β = I * (dω/dt)
   - 常见转动惯量：
     细棒绕中心垂直轴：(1/12) * m * L^2；绕一端垂直轴：(1/3) * m * L^2
     圆盘/圆柱绕中心几何轴：(1/2) * m * R^2；细圆环：m * R^2
     实心球绕中心直径轴：(2/5) * m * R^2
   - 平行轴定理：I = I_c + m * d^2
2. 简谐振动与平面简谐波：
   - 简谐振动方程：x = A * cos(ωt + φ0)
   - 旋转矢量法：以原点为中心画长度为 A 的矢量，逆时针转速为 ω，初始角度为 φ0，在 x 轴投影即为位移。
   - 平面简谐波波动方程（沿 x 轴正向传播）：y(x, t) = A * cos[ω(t - x/u) + φ0] = A * cos[2π(νt - x/λ) + φ0]
3. 热力学系统与循环效率：
   - 热力学第一定律：Q = ΔE + W = n * C_V,m * ΔT + ∫ p dV
   - 绝热过程泊松方程：p * V^γ = 常数，T * V^(γ - 1) = 常数（其中 γ = C_p,m / C_V,m）
   - 卡诺热机循环效率：η = 1 - T2/T1 = (Q1 - Q2) / Q1
4. 静电场与恒定磁场核心场论公式：
   - 静电场高斯定理：∮ E · dS = ∑ q_内 / ε0（三大对称应用：球面、无限长圆柱面、无限大平面）
   - 静电场环路定理：∮ E · dl = 0（静电场是保守场、无旋场）
   - 磁场高斯定理：∮ B · dS = 0（磁场是无源场，磁力线总是闭合曲线）
   - 安培环路定理：∮ B · dl = μ0 * ∑ I_穿过（载流长直导线 B = μ0*I/(2πr)，螺线管内部 B = μ0*n*I）
5. 波动光学高频考点：
   - 光程与光程差：光程 Δ = n * r；相位差 Δφ = (2π / λ) * Δ
   - 半波损失原则：光从光疏介质射向光密介质并在分界面发生反射时，反射光发生 π 的相位突变，折合光程附加 λ/2！
   - 劈尖干涉明暗条纹：棱边处厚度 e = 0，因半波损失存在，棱边必然为暗纹！条纹间距 b = λ / (2 * n * θ)。

【考场高频失分点与避坑警示】
- 陷阱 1：刚体转动定律中外力矩符号搞错！务必先设定正转方向，顺着正方向的力矩取正，反之取负。
- 陷阱 2：薄膜干涉判断反射光是否有半波损失时，未看清折射率大小关系！例如 n1 < n2 > n3 时仅上表面有半波损失，而 n1 < n2 < n3 时上下表面均有半波损失（两相抵消，总光程差不含 λ/2）。
- 陷阱 3：电磁感应动生电动势的方向用右手定则判断 (v × B)，感生电动势的方向用楞次定律判定。

【典型题型破题模板】
- 题型：利用高斯定理求对称分布带电体的场强分布 E(r)
  步骤 1：对称性分析，确定场强 E 的方向（球对称沿径向，轴对称沿轴向法线）。
  步骤 2：选取合适的高斯面（包含待求点 r 的同心球面或同轴柱面）。
  步骤 3：计算电通量 ∮ E · dS = E(r) * S_高斯面。
  步骤 4：统计高斯面内部包含的净电荷 ∑ q_内（按体积电荷密度 ρ 或面密度 σ 积分）。
  步骤 5：联立高斯定理求解 E(r)，分段书写 r < R 和 r > R 的表达式。

【期末通关自查清单】
- [ ] 狭义相对论钟慢尺缩效应公式（Δt = Δt0 / sqrt(1 - v^2/c^2)）是否能准确判断哪个是原长、原时？
- [ ] 光电效应爱因斯坦方程 hν = A + (1/2)mv^2 与截止电压关系是否掌握？
- [ ] 德布罗意波长公式 λ = h / p 是否能熟练运用？`,
    authorId: 'stu_20230315',
    authorName: '物理教研室联络员',
    source: '物理工程学院公开资料',
    publishedAt: '2026-11-27',
    expiresAt: '2027-07-20',
    status: 'verified',
    views: 2680,
    tags: ['大学物理', '公共基础课', '公式速查', '直接下载'],
    study: {
      college: '物理工程学院',
      major: '全校工科通用',
      course: '大学物理',
      year: '2026-2027',
      materialType: '期末复习',
      fileFormat: 'PDF',
      fileSize: '45 KB',
      downloads: 1690,
      licenseConfirmed: true,
      downloadUrl: '/downloads/haust_college_physics.pdf',
    },
  },
  {
    id: 'study-105',
    section: 'study',
    title: '《工科核心课程学习笔记·分册06》C 语言程序设计与内存深度笔记',
    summary: '从源码到可执行四阶段、数据类型无符号陷阱、指针核心与数组退化、二级指针传参、动态内存管理及典型链表模板。',
    content:
      `【核心架构与知识图谱】
C 语言是工科软件开发、单片机/嵌入式系统与底层系统编程的母语。
核心架构图景：
1. 底层编译原理：源码 (.c) → 预处理器 (宏展开/头文件包含) → 编译器 (生成汇编 .s) → 汇编器 (生成目标文件 .o/.obj) → 链接器 (合并库生成可执行文件 .exe)。
2. 内存分区模型：栈区 (Stack，局部变量/函数调用栈，自动分配释放) → 堆区 (Heap，malloc/free 动态申请) → 全局/静态存储区 (全局变量/static 变量) → 常量区 (字符串常量) → 代码区 (可执行二进制)。
3. 指针与数组的本质：指针是保存内存地址的变量；数组名是数组首元素的地址常量（不能做 lvalue 左值赋值）；多维数组在内存中全是一维连续线性排列。

【高频核心考点与代码套路】
1. 运算符优先级与类型转换陷阱：
   - 优先级顺口溜：“单目乘除加减移，关系相等位与异，逻辑条件赋值逗”。
   - 无符号与有符号混合运算陷阱：
     \`unsigned int a = 1; int b = -20; if (a + b > 0) ...\` // 条件判定为真！因为 b 会隐式提升为无符号超大正数！
2. 指针数组 vs 数组指针：
   - \`int *p[4];\` // 指针数组：首先是数组，包含 4 个元素，每个元素是指向 int 的指针。
   - \`int (*p)[4];\` // 数组指针：首先是指针，指向一个包含 4 个 int 元素的数组（常用于二维数组行指针传参）。
3. 结构体内存对齐法则（非常高频！）：
   - 规则 1：结构体第一个成员的偏移量为 0。
   - 规则 2：其他成员的偏移量必须是该成员大小和对齐模数两者中较小值的整数倍。
   - 规则 3：结构体的总大小必须是各成员最大对齐模数的整数倍（不足则在尾部填充字节）。
4. 动态内存管理三剑客与防泄漏法则：
   - \`void* malloc(size_t size);\` 分配字节数，初值未定义（野值）。
   - \`void* calloc(size_t num, size_t size);\` 分配并自动清零。
   - \`void* realloc(void* ptr, size_t new_size);\` 动态重设大小（可能原地扩展或异地搬迁）。
   - 【铁律】：malloc 与 free 必须成对出现！free(p) 后务必紧跟 \`p = NULL;\`，彻底杜绝悬空野指针！

【经典例题与可复用代码模板】
- 模板 1：带头节点的单链表尾插法与遍历释放
\`\`\`c
#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int data;
    struct Node *next;
} Node;

// 创建头节点
Node* createList() {
    Node *head = (Node*)malloc(sizeof(Node));
    head->next = NULL;
    return head;
}

// 尾插法插入元素
void append(Node *head, int val) {
    Node *p = head;
    while (p->next != NULL) p = p->next;
    Node *newNode = (Node*)malloc(sizeof(Node));
    newNode->data = val;
    newNode->next = NULL;
    p->next = newNode;
}

// 安全销毁整条链表
void freeList(Node *head) {
    Node *curr = head;
    while (curr != NULL) {
        Node *temp = curr->next;
        free(curr);
        curr = temp;
    }
}
\`\`\`

- 模板 2：防越界安全的二分查找算法
\`\`\`c
int binarySearch(const int arr[], int len, int target) {
    int left = 0, right = len - 1;
    while (left <= right) {
        // 防止 (left + right) 整型溢出
        int mid = left + (right - left) / 2;
        if (arr[mid] == target) return mid;
        else if (arr[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1; // 未找到
}
\`\`\`

【期末通关自查清单】
- [ ] 掌握 static 关键字修饰局部变量（延长生命周期）、全局变量与函数（限制本文件作用域）的区别？
- [ ] 清楚值传递与指针地址传递在 swap(int *a, int *b) 中的根本差异？
- [ ] 文件指针 fopen、fclose、fread、fwrite、fprintf、fscanf 的读写模式与返回值判断是否熟练？`,
    authorId: 'stu_20230101',
    authorName: 'ACM 集训队',
    source: '信息工程学院学习部',
    publishedAt: '2026-11-27',
    expiresAt: '2027-06-30',
    status: 'verified',
    views: 2750,
    tags: ['C语言', '指针内存', '编程基础', '直接下载'],
    study: {
      college: '信息工程学院（人工智能学院）',
      major: '计算机/自动化/机电/工科通用',
      course: 'C语言程序设计',
      year: '2026-2027',
      materialType: '课程笔记',
      fileFormat: 'PDF',
      fileSize: '44 KB',
      downloads: 1820,
      licenseConfirmed: true,
      downloadUrl: '/downloads/haust_c_programming.pdf',
    },
  },
  {
    id: 'study-106',
    section: 'study',
    title: '《工科核心课程学习笔记·分册07》Python 程序设计与科学计算手册',
    summary: '工程化环境搭建、高频语法糖与推导式、默认参数陷阱、生成器、科学计算三件套（NumPy/pandas/matplotlib）及动态规划模板。',
    content:
      `【核心架构与知识图谱】
Python 程序设计在工科中承担数据分析、科学计算仿真、机械视觉与自动化脚本的重任。
核心思维演变：从面向过程的语法循环 → 转向基于生成器与高阶函数的 Pythonic 写法 → 最终落地到基于 NumPy/pandas 的向量化矩阵运算。

【高频进阶语法与陷阱避坑】
1. Python 内存模型与深浅拷贝：
   - 变量是对象的“引用”（贴标签）。不可变对象（int, float, str, tuple）；可变对象（list, dict, set）。
   - 浅拷贝 \`copy.copy()\` 只复制外层容器，内层嵌套对象依然共享引用！
   - 深拷贝 \`copy.deepcopy()\` 递归复制所有层级对象，彻底断绝耦合。
2. 经典默认参数陷阱：
   - 错误写法：\`def append_to(item, target=[]): target.append(item); return target\`（默认列表在函数定义时创建且全局唯一共享！多次调用会累积！）
   - 标准安全写法：\`def append_to(item, target=None): if target is None: target = []; ...\`
3. 列表推导式与生成器表达式（节省 90% 内存）：
   - 列表推导：\`squares = [x**2 for x in range(1000000)]\`（一次性在内存中创建百万整型列表）。
   - 生成器表达式：\`gen = (x**2 for x in range(1000000))\`（按需延迟计算 yield，内存占用恒定数十字节）。
4. 装饰器核心套路：
\`\`\`python
import time
from functools import wraps

def timer(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        cost = time.perf_counter() - start
        print(f"[{func.__name__}] 耗时: {cost:.6f} 秒")
        return result
    return wrapper
\`\`\`

【工科科学计算三剑客实战】
1. NumPy 广播机制与矢量化：
   - 规则：从右向左对齐维度，两维度相等或其中一个为 1 即可广播。
   - 避免使用 for 循环遍历计算百万数组！用向量化运算 \`y = np.sin(x) * np.exp(-x)\` 比原生 for 快 100 倍以上。
   - 矩阵乘法符号：用 \`A @ B\` 或 \`np.matmul(A, B)\`，切勿误用 \`A * B\`（那是对应元素逐个相乘 Hadamard 积）。
2. pandas 核心数据处理管线：
\`\`\`python
import pandas as pd

# 读取实验数据与清洗
df = pd.read_csv('experiment_data.csv')
df = df.dropna(subset=['sensor_reading'])  # 去除空值
df['calibrated'] = df['sensor_reading'] * 1.05 + 0.2  # 标定校准
grouped = df.groupby('batch_id')['calibrated'].agg(['mean', 'std'])  # 分组统计
\`\`\`
3. matplotlib 科研级规范绘图模板：
\`\`\`python
import matplotlib.pyplot as plt
import numpy as np

# 配置支持中文显示的黑体与负号
plt.rcParams['font.sans-serif'] = ['SimHei', 'Microsoft YaHei']
plt.rcParams['axes.unicode_minus'] = False

t = np.linspace(0, 10, 500)
response = np.exp(-0.5 * t) * np.sin(2 * np.pi * t)

fig, ax = plt.subplots(figsize=(8, 4.5), dpi=300)
ax.plot(t, response, label='阻尼响应曲线', color='#1d4ed8', lw=2)
ax.set_title('二阶机械系统振动衰减响应', fontsize=14, fontweight='bold')
ax.set_xlabel('时间 t (s)', fontsize=12)
ax.set_ylabel('位移 x (mm)', fontsize=12)
ax.grid(True, linestyle='--', alpha=0.5)
ax.legend(frameon=True, facecolor='white')
plt.tight_layout()
\`\`\`

【期末通关自查清单】
- [ ] 熟练掌握 dict 的 get(key, default) 与 setdefault 方法？
- [ ] lambda 匿名函数结合 map、filter、sorted(key=...) 的高级排序是否过关？
- [ ] 文件读写 \`with open('file.txt', 'r', encoding='utf-8') as f:\` 自动管理资源是否已成下意识习惯？`,
    authorId: 'stu_20230102',
    authorName: '信工学院科协',
    source: '信息工程学院计算机通识教学部',
    publishedAt: '2026-11-27',
    expiresAt: '2027-06-30',
    status: 'verified',
    views: 2540,
    tags: ['Python', '科学计算', 'NumPy', '直接下载'],
    study: {
      college: '信息工程学院（人工智能学院）',
      major: '全校通识程序设计',
      course: 'Python程序设计',
      year: '2026-2027',
      materialType: '课程笔记',
      fileFormat: 'PDF',
      fileSize: '41 KB',
      downloads: 1730,
      licenseConfirmed: true,
      downloadUrl: '/downloads/haust_python_programming.pdf',
    },
  },
  {
    id: 'study-107',
    section: 'study',
    title: '《工科核心课程学习笔记·分册08》工程制图与 AutoCAD 实战笔记',
    summary: '国标图纸线型规范、三视图投影长对正/高平齐/宽相等、截交线相贯线大圆柱弯向、剖视图选择、螺纹齿轮与配合公差。',
    content:
      `【核心架构与知识图谱】
工程制图是“工程师的国际语言”。学习工程制图必须完成从“二维平面图”到“三维空间形体”的无障碍心理透视转换。
核心主线：制图国家标准与几何作图 → 点线面投影与相对位置 → 立体投影与截交线相贯线 → 组合体三视图读图与画图（核心难点）→ 轴测图 → 机件表达方法（剖视图/断面图）→ 标准件常用件（螺纹/齿轮）→ 零件图公差与装配图。

【高频规范与作图法则】
1. 投影第一铁律（三等规律）：
   - 主、俯视图：长对正
   - 主、左视图：高平齐
   - 俯、左视图：宽相等（特别注意：俯视图下方对应左视图右方，靠近主视图侧为形体后方，远离主视图侧为形体前方）。
2. 相贯线画法四大规律（柱柱相交）：
   - 两等径正交圆柱相交：相贯线投影为平面相交双直线（空间为两椭圆）。
   - 两不等径圆柱正交：相贯线向大圆柱轴线方向弯曲凸出（记住口诀：小圆柱钻入大圆柱，相贯弧线凹向小圆柱内部，凸向大圆柱中心）。
3. 剖视图选用原则：
   - 全剖视图：适用于内形复杂、外形对称简明的非对称机件。
   - 半剖视图：适用于内外形均需表达的对称机件。分界线【必须是细点画线】，绝不能画成粗实线！
   - 局部剖视图：用波浪线表示局部剖开范围，波浪线不能穿空而过，也不能与图样上已有轮廓线重合。
4. 螺纹与紧固件画法规范（考场扣分高发区）：
   - 外螺纹（螺杆）：大径（公称直径）画粗实线，小径画细实线（圆周约为 3/4 圈细实线弧），螺纹终止线画粗实线。
   - 内螺纹（螺孔）：剖视时，大径画细实线，小径画粗实线，剖面线必须画到粗实线（小径）为止！
   - 旋合画法：旋合部分一律按外螺纹画法绘制。
5. 极限配合与公差标注速查：
   - 基孔制：基本偏差代号为 H，下偏差 EI = 0；
   - 基轴制：基本偏差代号为 h，上偏差 es = 0；
   - 配合性质：间隙配合、过盈配合、过渡配合（根据公差带相对位置秒判）。

【AutoCAD 高效制图核心快捷键与流程】
- 绘图命令：L (直线), C (圆), REC (矩形), PL (多段线), A (圆弧), H (图案填充剖面线).
- 编辑修改命令：TR (修剪), EX (延伸), O (偏移), MI (镜像), F (圆角), RO (旋转), CO (复制), M (移动).
- 尺寸标注命令：DLI (线性标注), DRA (半径标注), DDI (直径标注), DAN (角度标注), ED (修改文字).
- 科学绘图顺序：设置图层（轮廓线/中心线/虚线/细实线/尺寸线）→ 绘制基准中心线 → 绘制主体轮廓粗实线 → 截交相贯取点光滑连接 → 剖面线填充 → 尺寸标注与技术要求。

【期末通关自查清单】
- [ ] 能否熟练用直角三角形法求解一般位置直线的实长以及对投影面的倾角 α、β？
- [ ] 半剖视图中，被半剖的一侧内形虚线是否已规范全部省略不画？
- [ ] 零件图四大要素（视图表达、全部尺寸、技术要求、标题栏）是否熟记并能在考卷上规范默画？`,
    authorId: 'stu_20230316',
    authorName: '机电学院制图社',
    source: '机电工程学院工程图学教研室',
    publishedAt: '2026-11-27',
    expiresAt: '2027-07-10',
    status: 'verified',
    views: 2420,
    tags: ['工程制图', '机械CAD', '三视图', '直接下载'],
    study: {
      college: '机电工程学院',
      major: '机械类/车辆/农业装备/材料类',
      course: '工程制图',
      year: '2026-2027',
      materialType: '期末复习',
      fileFormat: 'PDF',
      fileSize: '43 KB',
      downloads: 1610,
      licenseConfirmed: true,
      downloadUrl: '/downloads/haust_engineering_drawing.pdf',
    },
  },
  {
    id: 'study-108',
    section: 'study',
    title: '《工科核心课程学习笔记·分册09》专业基础五门通识课速记指南',
    summary: '电路分析基尔霍夫与三要素法、理论力学受力平衡与动能定理、材料力学四种变形与压杆稳定、工程材料铁碳相图与计算方法。',
    content:
      `【核心架构与知识图谱】
工科专业基础课是衔接数理基础与专业方向的核心桥梁。本笔记深度涵盖机械、电气、材料、自动化大二最核心的五门基础课通识精髓。

【五门基础课核心考点精粹】
1. 《电路分析基础》：
   - KCL & KVL：任一节点电流代数和为零（∑ I = 0）；任一闭合回路电压降代数和为零（∑ U = 0）。
   - 戴维南定理：任何线性含源一端口网络，对外电路均可等效为一个开路电压 Uoc 和等效内阻 Req 的串联组合。
   - 正弦交流相量法：电感阻抗 Z_L = jωL（电压超前电流 90°）；电容阻抗 Z_C = 1/(jωC) = -j/(ωC)（电压滞后电流 90°）。
   - 一阶动态电路三要素法：f(t) = f(∞) + [f(0+) - f(∞)] * e^(-t / τ)，其中 τ = R * C 或 τ = L / R。

2. 《理论力学》：
   - 静力学平衡：平面任意力系平衡方程三式：∑ Fx = 0, ∑ Fy = 0, ∑ Mo(F) = 0。二力杆受力方向必然沿其两端铰链中心连线。
   - 运动学速度瞬心法：做平面运动的刚体，在某一时刻其上各点的速度分布等效于绕某一点（速度瞬心 P）的纯转动，v_A = ω * PA，速度方向与连线垂直。
   - 动力学普遍定理：动量定理、动量矩定理、动能定理（W_合 = ΔE_k）。

3. 《材料力学》：
   - 轴向拉压胡克定律：ΔL = (F_N * L) / (E * A)，正应力 σ = F_N / A <= [σ]。
   - 平面弯曲正应力公式：σ = (M * y) / I_z，中性轴处应力为零，上下边缘最大。
   - 四大强度理论选用：
     第一强度理论（最大拉应力）：脆性材料受拉断裂；
     第二强度理论（最大伸长线应变）：脆性断裂；
     第三强度理论（最大剪应力 τ_max <= [σ]）：塑性材料屈服流动；
     第四强度理论（形状改变比能）：塑性材料更精确的等效应力判据。
   - 压杆稳定欧拉临界力：P_cr = (π^2 * E * I) / (μ * L)^2，注意不同约束系数 μ（两端铰支 μ=1，一端固支一端自由 μ=2，两端固支 μ=0.5）。

4. 《工程材料及机械制造基础》：
   - 铁碳合金相图（Fe-Fe3C）关键线与点：
     C 点（共晶点 1148℃, 4.3% C）：液相生成莱氏体 Ld；
     S 点（共析点 727℃, 0.77% C）：奥氏体转变生成珠光体 P。
   - 钢的热处理“四把火”：
     退火（炉冷，消除内应力，降低硬度便于切削）；
     正火（空冷，细化晶粒，改善综合力学性能）；
     淬火（快冷水/油，获得高硬度马氏体 M）；
     回火（淬火后必须回火！消除脆性内应力，调整强韧性匹配）。

5. 《数值分析与计算方法》：
   - 拉格朗日插值多项式与牛顿插值基函数。
   - 非线性方程求根：牛顿切线迭代法 x_{n+1} = x_n - f(x_n) / f'(x_n)，具备局部平方二阶收敛速度。
   - 常微分方程初值问题数值解：欧拉法（一阶精度）与经典四阶龙格-库塔法（Runge-Kutta 4，高精度工程首选）。

【期末通关自查清单】
- [ ] 电路中换路定则 i_L(0+) = i_L(0-) 与 u_C(0+) = u_C(0-) 是否能在动态电路分析中熟练代入？
- [ ] 弯矩图与剪力图的导数几何微分关系（dM/dx = F_s, dF_s/dx = -q）是否能快速辅助校核图形转折？
- [ ] 金属材料拉伸应变硬化曲线的四个阶段（弹性、屈服、强化、颈缩）对应物理指标是否熟记？`,
    authorId: 'stu_20230103',
    authorName: '工科基础教学联合组',
    source: '机电/电气/材料学院联合教研组',
    publishedAt: '2026-11-27',
    expiresAt: '2027-07-20',
    status: 'verified',
    views: 2210,
    tags: ['专业基础课', '电路力学材料', '多门合集', '直接下载'],
    study: {
      college: '机电工程学院',
      major: '工科各专业大二核心技术基础课',
      course: '专业基础通识课合集',
      year: '2026-2027',
      materialType: '期末复习',
      fileFormat: 'PDF',
      fileSize: '40 KB',
      downloads: 1390,
      licenseConfirmed: true,
      downloadUrl: '/downloads/haust_engineering_fundamentals.pdf',
    },
  },
  {
    id: 'study-109',
    section: 'study',
    title: '《工科核心课程学习笔记·分册10》考前速查手册与考场 A4 速查卡',
    summary: '考前一天只看这一部分 · 高数/线代/概率极速默写公式、物理常数表、代码片段、中英术语对照与 16 周复习规划。',
    content:
      `【高数上/下极速默写清单（考前半小时必看）】
1. 等价无穷小（x -> 0）：
   sin x ~ x,  tan x ~ x,  e^x - 1 ~ x,  ln(1 + x) ~ x,  1 - cos x ~ 0.5 x^2,  (1 + x)^a - 1 ~ ax
2. 求导与不定积分硬核公式：
   d(tan x) = sec^2 x dx,  d(sec x) = sec x tan x dx,  d(arcsin x) = 1/sqrt(1 - x^2) dx
   ∫ 1/(a^2 + x^2) dx = (1/a) arctan(x/a) + C
   ∫ 1/sqrt(a^2 - x^2) dx = arcsin(x/a) + C
   ∫ sec x dx = ln|sec x + tan x| + C
3. 多元微积分：
   二重积分极坐标转化：dxdy = r dr dθ
   判别式 Δ = AC - B^2：若 Δ > 0 且 A > 0 极小值，A < 0 极大值；若 Δ < 0 非极值。
   高斯公式：∯ S Pdydz + Qdzdx + Rdxdy = ∭ Ω (div F) dV

【线性代数极速默写清单】
1. 伴随矩阵：A A* = |A| E,  |A*| = |A|^(n - 1)
2. 矩阵特征值性质：∑ λi = tr(A) = ∑ aii； ∏ λi = |A|
3. 施密特正交化：β2 = α2 - [(α2, β1)/(β1, β1)] β1
4. 二次型正定：顺序主子式全大于 0 或特征值全大于 0。

【大学物理常数与核心模型速查】
- 真空介电常数：ε0 = 8.85 × 10^(-12) F/m；真空磁导率：μ0 = 4π × 10^(-7) T·m/A
- 光速：c = 3.0 × 10^8 m/s；普朗克常数：h = 6.63 × 10^(-34) J·s
- 刚体转动动能：E_k = 0.5 * I * ω^2；动量矩 L = I * ω
- 理想气体绝热方程：p V^γ = C，T V^(γ - 1) = C；单原子分子 i = 3，刚性双原子分子 i = 5。
- 劈尖干涉条纹间距：b = λ / (2 * n * θ)；单缝衍射第一暗纹：a * sin θ = λ。

【C / Python 高频代码片段备忘】
- C 链表节点定义与安全释放：
  \`typedef struct N { int d; struct N *next; } N; while (head) { N *t = head->next; free(head); head = t; }\`
- Python 列表切片反转与字典推导：
  \`rev = lst[::-1]\`,  \`sq_map = {x: x**2 for x in range(10) if x % 2 == 0}\`

【考场单张 A4 速查卡排版指南】
- 正面（数学与模型层）：左栏填高等数学微积分/微分方程，右栏填线性代数与概率统计；
- 反面（物理与工程代码）：左栏填大学物理核心定理常数表，右栏填专业基础与代码易错语法点；
- 字体与布局：推荐 5 号/小 5 号字体，双栏排版，重点公式采用粗体标出，考前 30 分钟进行全闭卷复述。`,
    authorId: 'stu_20230208',
    authorName: '学业互助联盟',
    source: '河南科技大学全科学业辅导中心',
    publishedAt: '2026-11-27',
    expiresAt: '2027-07-15',
    status: 'verified',
    views: 3890,
    tags: ['考前速查', 'A4速查卡', '全科通关', '直接下载'],
    study: {
      college: '全校工科通用',
      major: '全校工科各专业考前冲刺',
      course: '全科速查冲刺手册',
      year: '2026-2027',
      materialType: '期末复习',
      fileFormat: 'PDF',
      fileSize: '38 KB',
      downloads: 2580,
      licenseConfirmed: true,
      downloadUrl: '/downloads/haust_cheat_sheet_appendix.pdf',
    },
  },
  {
    id: 'study-110',
    section: 'study',
    title: '《马克思主义基本原理》期末重点简答论述高分背诵框架',
    summary: '系统提炼辩证唯物主义三大规律、认识与实践辩证关系、唯物史观与剩余价值生产核心简答论述答题要点。',
    content:
      `【知识体系与辩证唯物主义框架】
《马克思主义基本原理》期末考试重点在于框架清晰、逻辑严密、论述完整。
核心知识树：马克思主义哲学（辩证唯物主义与历史唯物主义）→ 马克思主义政治经济学（劳动价值论与剩余价值学说）→ 科学社会主义。

【高频简答与论述题标准答题模板】
1. 唯物辩证法的三大基本规律（必背！）：
   - 对立统一规律（唯物辩证法的实质和核心）：矛盾的普遍性与特殊性、同一性与斗争性。方法论：坚持两点论与重点论的统一，具体问题具体分析。
   - 质量互变规律：量变是质变的必要准备，质变是量变的必然结果。方法论：重视日常积累，防微杜渐，不失时机促成飞跃。
   - 否定之否定规律：事物发展呈现周期性与螺旋式上升。事物经由“肯定-否定-否定之否定”达到自我发展完善。
2. 实践与认识的辩证运动：
   - 实践是认识的基础：实践是认识的来源、发展的动力、检验真理的唯一标准以及认识的目的。
   - 认识对实践具有反作用：正确的认识指导实践取得成功，错误的认识把实践引向歧途。
   - 认识的反复性与无限性：一个正确的认识往往需要经历“实践-认识-再实践-再认识”的多次反复才能完成。
3. 唯物史观核心矛盾运动：
   - 生产力与生产关系的矛盾：生产力决定生产关系，生产关系反作用于生产力。
   - 经济基础与上层建筑的矛盾：经济基础决定上层建筑，上层建筑反作用于经济基础。
4. 剩余价值理论与资本主义矛盾：
   - 商品二因素与劳动二重性：商品具有使用价值和价值；生产商品的劳动分为具体劳动和抽象劳动（抽象劳动创造价值）。
   - 剩余价值的生产方法：绝对剩余价值（延长工作日）与相对剩余价值（缩短必要劳动时间，提高全社会劳动生产率）。
   - 资本主义基本矛盾：生产社会化与生产资料资本主义私人占有之间的矛盾，决定了资本主义必然走向灭亡。

【考场高分规范与答题结构】
- 论述题四步答题法：
  ① 明确定位：先一句话指出本题考查的核心哲学原理（如“本题体现了唯物辩证法中量变与质变辩证关系原理”）。
  ② 原理阐述：完整、规范地书写原理内容与辩证关系（约占 40% 篇幅）。
  ③ 方法论要求：根据原理提炼出对应的指导意义（约占 20% 篇幅）。
  ④ 结合实际：紧扣材料或社会生活具体现象展开论述分析，形成闭环（约占 40% 篇幅）。`,
    authorId: 'stu_20220601',
    authorName: '马院学业互助组',
    source: '马克思主义学院教学辅导资料',
    publishedAt: '2026-11-23',
    expiresAt: '2027-07-20',
    status: 'verified',
    views: 1890,
    tags: ['马原', '思政通识', '高分背诵', '直接下载'],
    study: {
      college: '马克思主义学院',
      major: '全校公共通识必修课',
      course: '马克思主义基本原理',
      year: '2026-2027',
      materialType: '期末复习',
      fileFormat: 'PDF',
      fileSize: '29 KB',
      downloads: 1120,
      licenseConfirmed: true,
      downloadUrl: '/downloads/haust_marxist_philosophy.pdf',
    },
  },
  {
    id: 'study-111',
    section: 'study',
    title: '《考研英语（一/二）》真题高频核心词汇与大小作文万能写作框架',
    summary: '历年考研真题高频熟词僻义精选，包含图画/图表大作文三段式框架与信件通知类小作文黄金模板。',
    content:
      `【考研英语全景备考体系】
考研英语（一 / 二）考查的是语言运用深度与逻辑思维能力。
三大攻坚模块：词汇与长难句（语法基石）→ 阅读理解与新题型（得分主干，占 50 分）→ 翻译与大小作文（输出得分利器，占 30 分）。

【高频真题熟词僻义精选】
- address: 除了“地址”，考研高频义为“处理，解决（问题）”或“向...发表演说”。
- prompt: 除了“提示”，高频义为“促使，推动”或“及时的，迅速的”。
- subject: 考研常考短语 be subject to（易受...影响的，受...管辖的）。
- casual: 除了“随便的”，高频考查“偶然的”或“因果关系的 (causal 拼写辨析)”。
- check: 考研常考“制约，抑制（名词或动词）”。
- flat: 除了“平的”，高频考查“断然的，彻底的 (a flat refusal)”。

【长难句五步拆解法】
1. 抓谓语动词，确定句子主干结构（主谓宾 / 主系表）。
2. 识别连词与从句引导词（that, which, who, where, when, although, because），给各个从句打括号标注。
3. 剥离修饰成分（定语从句、状语从句、插入语、同位语、介词短语）。
4. 顺译从句内容，重新按中文表达逻辑重组顺序。
5. 通读全句，润色代词指代，确保中文译文符合习惯。

【大小作文黄金三段式模板】
1. 小作文（建议信 / 投诉信 / 感谢信万能开头与结尾）：
   - 开头：I am writing this letter to express my heartfelt gratitude / to put forward several constructive suggestions concerning...
   - 结尾：I would greatly appreciate it if you could take my recommendations into favorable consideration. Looking forward to your prompt reply.
2. 大作文（图画 / 图表三段论论证框架）：
   - 第一段（图画/图表描述，客观精炼）：As is vividly depicted in the cartoon / According to the data shown in the chart above, there is a clear trend that...
   - 第二段（深层原因与社会意义剖析，列举 2~3 个支撑论据）：A host of underlying factors contribute to this prevailing phenomenon. First and foremost, ... In addition, ... Last but not least, ...
   - 第三段（总结倡议与未来展望）：From what has been analyzed above, it is imperative for both the authorities and individuals to take joint actions. Only in this way can we foster a more harmonious and prosperous society.`,
    authorId: 'stu_20220512',
    authorName: '周学姐',
    source: '外国语学院考研研友群',
    publishedAt: '2026-11-23',
    expiresAt: '2027-12-25',
    status: 'verified',
    views: 1680,
    tags: ['考研英语', '考研真题', '作文框架', '直接下载'],
    study: {
      college: '外国语学院',
      major: '全校考研通用',
      course: '考研英语',
      year: '2027',
      materialType: '考研真题',
      fileFormat: 'PDF',
      fileSize: '17 KB',
      downloads: 885,
      licenseConfirmed: true,
      downloadUrl: '/downloads/haust_kaoyan_english.pdf',
    },
  },

  // ================= 2. 河南科技大学官网真实通知 =================
  {
    id: 'study-112',
    section: 'study',
    title: '《工程制图》截切体习题参考答案（7-3/7-4 三棱锥·三棱柱）',
    summary: '截切三棱锥与截切三棱柱的水平、侧面投影作图步骤，红线参考答案与粉色辅助投影线对照，关键点位取法讲清。',
    content:
      '工程制图截切体习题参考答案，覆盖 7-3（2）截切三棱锥、7-4（1）截切三棱柱等题型。每题给出原题及参考作图（红线为参考答案，粉色细线为辅助投影线），并按“按顺序作图”列出作图步骤与关键点，适合对照课后习题自查与期末画图复习。',
    authorId: 'site_admin',
    authorName: '河科汇站长',
    source: '站长上传（用户提供）',
    publishedAt: '2026-11-28',
    expiresAt: '2027-07-10',
    status: 'verified',
    views: 0,
    tags: ['工程制图', '截切体', '习题答案', '直接下载'],
    study: {
      college: '机电工程学院',
      major: '机械类/车辆/农业装备/材料类',
      course: '工程制图',
      year: '2026-2027',
      materialType: '课程笔记',
      fileFormat: 'PDF',
      fileSize: '4.8 MB',
      downloads: 0,
      licenseConfirmed: true,
      downloadUrl: '/downloads/haust_engineering_drawing_truncated_solids.pdf',
    },
  },
  {
    id: 'study-113',
    section: 'study',
    title: '《大学英语六级》专属词汇拔高课（5讲）',
    summary: '六级词汇拔高课 5 讲，以主题阅读带高频词汇与语境练习，第一讲“香蕉危机”讲商业香蕉品种更替背后的词汇。',
    content:
      '大学英语六级专属词汇拔高课，共 5 讲。每讲以一篇主题阅读切入，配课前词汇准备与语境练习，帮助在阅读中掌握六级高频词汇与搭配，适合六级备考冲刺阶段使用。',
    authorId: 'site_admin',
    authorName: '河科汇站长',
    source: '站长上传（用户提供）',
    publishedAt: '2026-11-28',
    expiresAt: '2027-07-10',
    status: 'verified',
    views: 0,
    tags: ['大学英语六级', '词汇', '阅读', '直接下载'],
    study: {
      college: '外国语学院',
      major: '全校通用',
      course: '大学英语六级',
      year: '2026-2027',
      materialType: '课程笔记',
      fileFormat: 'PDF',
      fileSize: '2.3 MB',
      downloads: 0,
      licenseConfirmed: true,
      downloadUrl: '/downloads/haust_cet6_vocabulary_advanced.pdf',
    },
  },
  {
    id: 'study-114',
    section: 'study',
    title: '《大学英语四六级》词汇课讲义（35篇主题阅读）',
    summary: '2026 秋季版四六级词汇课讲义，35 篇全新主题阅读（25 篇四级核心 + 10 篇六级进阶），每篇含语境词汇、判断题与选词填空。',
    content:
      '2026 年下半年版大学英语四、六级词汇课讲义，共 35 篇主题阅读：第 1–25 篇为 CET-4 核心篇，第 26–35 篇为 CET-6 进阶篇，话题覆盖健康、环境、空间科学、数字技术、文化传承、教育、经济与职场。每篇含语境词汇、判断题、选词填空与空白词汇笔记区，方便课堂讲解与复习。英文文本由编者依据公开资料重新撰写。',
    authorId: 'site_admin',
    authorName: '河科汇站长',
    source: '站长上传（用户提供）',
    publishedAt: '2026-11-28',
    expiresAt: '2027-07-10',
    status: 'verified',
    views: 0,
    tags: ['大学英语四级', '大学英语六级', '词汇', '直接下载'],
    study: {
      college: '外国语学院',
      major: '全校通用',
      course: '大学英语',
      year: '2026-2027',
      materialType: '课程笔记',
      fileFormat: 'DOCX',
      fileSize: '2.1 MB',
      downloads: 0,
      licenseConfirmed: true,
      downloadUrl: '/downloads/haust_cet46_vocabulary_handout_2026.docx',
    },
  },
  {
    id: 'study-115',
    section: 'study',
    title: '《中国近现代史纲要》期末核心考点速查',
    summary: '史纲期末必背时间线（1840 鸦片战争—1978 改革开放）与核心概念：两大历史任务、三大法宝、三大改造。',
    content:
      '中国近现代史纲要期末核心考点速查：必背时间线分三段（1840–1901、1911–1936、1937–1978），含鸦片战争、《南京条约》、太平天国、洋务运动、甲午战争、戊戌变法、辛亥革命、五四运动、中共成立、长征、遵义会议、抗战胜利、新中国成立、三大改造、十一届三中全会；核心概念：半殖民地半封建社会、两大历史任务、三大法宝、党的三大优良作风、农村包围城市。内容按公开史纲教材核实，“四大历史任务”无此提法，已按“两大历史任务”纠正。',
    authorId: 'site_admin',
    authorName: '河科汇站长',
    source: '豆豆整理（公开资料核实）',
    publishedAt: '2026-11-28',
    expiresAt: '2027-07-10',
    status: 'verified',
    views: 0,
    tags: ['中国近现代史纲要', '史纲', '期末速查', '直接下载'],
    study: {
      college: '马克思主义学院',
      major: '全校通用',
      course: '中国近现代史纲要',
      year: '2026-2027',
      materialType: '课程笔记',
      fileFormat: 'PDF',
      fileSize: '105 KB',
      downloads: 0,
      licenseConfirmed: true,
      downloadUrl: '/downloads/haust_shigang_outline.pdf',
    },
  },
  {
    id: 'study-116',
    section: 'study',
    title: '《思想道德与法治》期末核心考点速查',
    summary: '思政期末必背：社会主义核心价值观 24 字、中国梦、四德、宪法与民法典要点。',
    content:
      '思想道德与法治期末核心考点速查：社会主义核心价值观 24 字（国家富强民主文明和谐、社会自由平等公正法治、公民爱国敬业诚信友善）；中国梦（国家富强、民族振兴、人民幸福）；爱国主义基本内涵与新时代要求；人生价值评价标准；四德（社会公德、职业道德、家庭美德、个人品德）各 5 条；宪法（根本法，1982 年八二宪法，修宪程序）与民法典（2020 年通过、2021 年施行、7 编 1260 条）要点；刑法三原则与法治思维五要素。',
    authorId: 'site_admin',
    authorName: '河科汇站长',
    source: '豆豆整理（公开资料核实）',
    publishedAt: '2026-11-28',
    expiresAt: '2027-07-10',
    status: 'verified',
    views: 0,
    tags: ['思想道德与法治', '思政', '期末速查', '直接下载'],
    study: {
      college: '马克思主义学院',
      major: '全校通用',
      course: '思想道德与法治',
      year: '2026-2027',
      materialType: '课程笔记',
      fileFormat: 'PDF',
      fileSize: '106 KB',
      downloads: 0,
      licenseConfirmed: true,
      downloadUrl: '/downloads/haust_sizheng.pdf',
    },
  },
  {
    id: 'study-117',
    section: 'study',
    title: '《习近平新时代中国特色社会主义思想概论》期末核心考点速查',
    summary: '习概期末必背：十个明确、十四个坚持、十三个方面成就、五位一体/四个全面。',
    content:
      '习近平新时代中国特色社会主义思想概论期末核心考点速查：“十个明确”（理论，回答“是什么”）10 条逐条简写；“十四个坚持”（方略，回答“怎么办”）14 条；“十三个方面成就”13 个方面；五位一体总体布局与四个全面战略布局；新发展理念（创新协调绿色开放共享）、新发展格局、高质量发展是首要任务；中国梦、“六个必须坚持”与“两个确立”。内容按公开习概教材与二十大报告核实。',
    authorId: 'site_admin',
    authorName: '河科汇站长',
    source: '豆豆整理（公开资料核实）',
    publishedAt: '2026-11-28',
    expiresAt: '2027-07-10',
    status: 'verified',
    views: 0,
    tags: ['习近平新时代中国特色社会主义思想概论', '习概', '期末速查', '直接下载'],
    study: {
      college: '马克思主义学院',
      major: '全校通用',
      course: '习近平新时代中国特色社会主义思想概论',
      year: '2026-2027',
      materialType: '课程笔记',
      fileFormat: 'PDF',
      fileSize: '96 KB',
      downloads: 0,
      licenseConfirmed: true,
      downloadUrl: '/downloads/haust_xigai.pdf',
    },
  },
  {
    id: 'study-118',
    section: 'study',
    title: '《大学英语四级》考试结构与写作翻译速查',
    summary: 'CET-4 考试结构与分值（满分 710，125 分钟）、听力/阅读细分、写作模板与翻译句型。',
    content:
      '大学英语四级 CET-4 考试结构与写作翻译速查：满分 710，总时长 125 分钟；写作 15%（106.5 分，30 分钟）、听力 35%（248.5 分，25 分钟，25 题）、阅读 35%（248.5 分，40 分钟，30 题）、翻译 15%（106.5 分，30 分钟）；听力细分（短篇新闻 7 题、长对话 8 题、听力篇章 10 题）与阅读细分（选词填空、长篇阅读、仔细阅读）及做题顺序；写作三段式高频模板与翻译高频句型。425 分为社会公认参考线，非官方及格线。',
    authorId: 'site_admin',
    authorName: '河科汇站长',
    source: '豆豆整理（公开资料核实）',
    publishedAt: '2026-11-28',
    expiresAt: '2027-07-10',
    status: 'verified',
    views: 0,
    tags: ['大学英语四级', 'CET-4', '考试指南', '直接下载'],
    study: {
      college: '外国语学院',
      major: '全校通用',
      course: '大学英语',
      year: '2026-2027',
      materialType: '课程笔记',
      fileFormat: 'PDF',
      fileSize: '78 KB',
      downloads: 0,
      licenseConfirmed: true,
      downloadUrl: '/downloads/haust_cet4_exam_guide.pdf',
    },
  },
  {
    id: 'official-501',
    section: 'official',
    title: '关于做好 2026-2027 学年第一学期本科生期末考试考务及缓考申请的通知',
    summary: '公共基础课统考时间已排定，请各位同学登录教务系统核对考场，缓考申请需在考前3日提交。',
    content:
      '根据本学期教学进度安排，第 17-18 周为全校集中考试周。请开元校区、西苑校区各学院学生携带学生证与身份证双证参考，严禁携带具有通讯功能的电子设备进入考场。因病或特殊原因需申请缓考者，请附医院证明经辅导员及学院教学院长审批后报教务处备案。',
    authorId: 'admin_haust',
    authorName: '河南科技大学教务处',
    source: '教务处官网通知公告',
    publishedAt: '2026-11-27',
    expiresAt: '2027-01-18',
    status: 'verified',
    views: 2340,
    tags: ['期末考试', '教务通知', '置顶必看'],
    official: {
      department: '教务处',
      category: '教务通知',
      docNumber: '河科大教〔2026〕42号',
      officialUrl: 'https://jwc.haust.edu.cn/',
      isPinned: true,
    },
  },
  {
    id: 'official-502',
    section: 'official',
    title: '关于开展 2026 年本科生国家励志奖学金及校级“三好学生”评审公示的通知',
    summary: '各学院推荐名单已进入校级公示阶段，公示期为 5 个工作日，如有异议请实名反馈。',
    content:
      '经学生个人申请、班级民主评议、学院评审委员会审核，现将 2026 年本科生国家励志奖学金及校级三好学生、优秀学生干部拟推荐名单予以公示。公示期间同学们可通过学工部邮箱或开元校区办公楼 312 室反映情况。',
    authorId: 'admin_haust',
    authorName: '党委学工部 / 学生处',
    source: '学生工作部官网',
    publishedAt: '2026-11-25',
    expiresAt: '2026-12-05',
    status: 'verified',
    views: 1590,
    tags: ['评奖评优', '奖学金', '公示'],
    official: {
      department: '党委学工部',
      category: '评奖评优',
      docNumber: '河科大学〔2026〕28号',
      officialUrl: 'https://xsc.haust.edu.cn/',
    },
  },
  {
    id: 'official-503',
    section: 'official',
    title: '开元、西苑校区图书馆期末复习周延长开放时间及座位预约规则调整公告',
    summary: '即日起至期末考试结束，两校区图书馆主阅览室开放时间延长至每日 22:30。',
    content:
      '为满足全校同学期末复习备考需求，图书馆自 12 月 1 日起延长闭馆时间至 22:30，同时优化“暂离释放”机制（用餐时段暂离保留 60 分钟，其余时段 30 分钟），请同学们文明占座、按需预约。',
    authorId: 'admin_haust',
    authorName: '河南科技大学图书馆',
    source: '图书馆微信公众号 / 官网',
    publishedAt: '2026-11-26',
    expiresAt: '2027-01-20',
    status: 'verified',
    views: 1280,
    tags: ['图书馆', '期末复习', '开馆时间'],
    official: {
      department: '图书馆',
      category: '校园公告',
      officialUrl: 'https://lib.haust.edu.cn/',
    },
  },
  {
    id: 'official-504',
    section: 'official',
    title: '“河科大名师讲堂”第 86 期：具身智能与高端装备制造前沿学术报告',
    summary: '本周五下午 15:00 在开元校区图书馆学术报告厅举行，计入第二课堂学分。',
    content:
      '特邀机械工程领域国家级领军人才作专题学术报告，面向信息工程、机电工程、材料学院本科生及研究生开放，现场签到可记录 0.5 个第二课堂创新学分。',
    authorId: 'admin_haust',
    authorName: '校团委 / 机电工程学院',
    source: '河科大新闻网通知',
    publishedAt: '2026-11-24',
    expiresAt: '2026-12-08',
    status: 'verified',
    views: 742,
    tags: ['学术讲座', '第二课堂', '开元校区'],
    official: {
      department: '校团委',
      category: '讲座活动',
      officialUrl: 'https://www.haust.edu.cn/',
    },
  },
  {
    id: 'official-505',
    section: 'official',
    title: '关于举办2026年河南科技大学网络安全CTF竞赛的通知',
    summary: '学校发布网络安全CTF竞赛举办通知，竞赛时间、报名方式与赛制见官网原文。',
    content:
      '河南科技大学发布2026年网络安全CTF竞赛举办通知。竞赛的具体时间、报名方式、参赛对象、赛制与奖项设置以学校官网通知原文为准。',
    authorId: 'admin_haust',
    authorName: '河南科技大学',
    source: '学校官网通知公告',
    publishedAt: '2026-11-19',
    expiresAt: '2027-01-18',
    status: 'verified',
    views: 0,
    tags: ['网络安全', '竞赛', 'CTF'],
    official: {
      department: '河南科技大学',
      category: '竞赛通知',
      officialUrl: 'https://www.haust.edu.cn/dyfxgndetail.jsp?urltype=news.NewsContentUrl&wbtreeid=1049&wbnewsid=347341',
    },
  },
  {
    id: 'official-506',
    section: 'official',
    title: '关于举办第六届河南科技大学“山水汝阳杯”农副产品电商营销大赛的通知',
    summary: '学校发布第六届“山水汝阳杯”农副产品电商营销大赛举办通知，报名与赛程见官网原文。',
    content:
      '河南科技大学发布第六届“山水汝阳杯”农副产品电商营销大赛举办通知。大赛的具体报名时间、参赛要求、赛程与奖项设置以学校官网通知原文为准。',
    authorId: 'admin_haust',
    authorName: '河南科技大学',
    source: '学校官网通知公告',
    publishedAt: '2026-11-02',
    expiresAt: '2027-01-18',
    status: 'verified',
    views: 0,
    tags: ['电商', '竞赛', '农副产品'],
    official: {
      department: '河南科技大学',
      category: '竞赛通知',
      officialUrl: 'https://www.haust.edu.cn/dyfxgndetail.jsp?urltype=news.NewsContentUrl&wbtreeid=1049&wbnewsid=346531',
    },
  },
  {
    id: 'official-507',
    section: 'official',
    title: '关于举办河南科技大学第二十届“文明杯”大学生足球比赛的通知',
    summary: '学校发布第二十届“文明杯”大学生足球比赛举办通知，赛程与报名见官网原文。',
    content:
      '河南科技大学发布第二十届“文明杯”大学生足球比赛举办通知。比赛的具体赛程、报名方式与参赛要求以学校官网通知原文为准。',
    authorId: 'admin_haust',
    authorName: '河南科技大学',
    source: '学校官网通知公告',
    publishedAt: '2026-10-29',
    expiresAt: '2027-01-18',
    status: 'verified',
    views: 0,
    tags: ['足球', '体育', '竞赛'],
    official: {
      department: '河南科技大学',
      category: '竞赛通知',
      officialUrl: 'https://www.haust.edu.cn/dyfxgndetail.jsp?urltype=news.NewsContentUrl&wbtreeid=1049&wbnewsid=346351',
    },
  },
  {
    id: 'official-508',
    section: 'official',
    title: '关于开通2026年9月第78次全国计算机等级考试成绩查询的通知',
    summary: '2026年9月第78次全国计算机等级考试成绩查询已开通，查询方式见官网原文。',
    content:
      '河南科技大学开通2026年9月第78次全国计算机等级考试成绩查询。成绩查询的具体方式与相关安排以学校官网通知原文为准。',
    authorId: 'admin_haust',
    authorName: '河南科技大学',
    source: '学校官网通知公告',
    publishedAt: '2026-11-10',
    expiresAt: '2027-01-18',
    status: 'verified',
    views: 0,
    tags: ['计算机等级考试', '成绩查询', '考试'],
    official: {
      department: '河南科技大学',
      category: '教务通知',
      officialUrl: 'https://www.haust.edu.cn/dyfxgndetail.jsp?urltype=news.NewsContentUrl&wbtreeid=1049&wbnewsid=346901',
    },
  },
  {
    id: 'official-509',
    section: 'official',
    title: '关于2026年第十八届全国大学生数学竞赛初赛获奖结果的公示',
    summary: '教务处公示2026年第十八届全国大学生数学竞赛初赛获奖结果。',
    content:
      '河南科技大学教务处公示2026年第十八届全国大学生数学竞赛初赛获奖结果。获奖名单与公示期等内容以教务处通知原文为准。',
    authorId: 'admin_haust',
    authorName: '河南科技大学教务处',
    source: '教务处官网通知公告',
    publishedAt: '2026-11-23',
    expiresAt: '2027-01-18',
    status: 'verified',
    views: 0,
    tags: ['数学竞赛', '获奖公示'],
    official: {
      department: '教务处',
      category: '评奖评优',
      officialUrl: 'https://jwc.haust.edu.cn/tongzhigonggaodetail.jsp?urltype=news.NewsContentUrl&wbtreeid=1101&wbnewsid=19159',
    },
  },
  {
    id: 'official-510',
    section: 'official',
    title: '关于《国家学生体质健康标准》补考的通知',
    summary: '教务处发布《国家学生体质健康标准》补考通知，补考对象与时间地点见官网原文。',
    content:
      '河南科技大学教务处发布《国家学生体质健康标准》补考通知。补考对象、时间、地点与相关要求以教务处通知原文为准。',
    authorId: 'admin_haust',
    authorName: '河南科技大学教务处',
    source: '教务处官网通知公告',
    publishedAt: '2026-11-20',
    expiresAt: '2027-01-18',
    status: 'verified',
    views: 0,
    tags: ['体质健康', '补考', '考试'],
    official: {
      department: '教务处',
      category: '教务通知',
      officialUrl: 'https://jwc.haust.edu.cn/tongzhigonggaodetail.jsp?urltype=news.NewsContentUrl&wbtreeid=1101&wbnewsid=19139',
    },
  },
  {
    id: 'official-511',
    section: 'official',
    title: '国务院办公厅关于2027年部分节假日安排的通知',
    summary: '2027年元旦1月1日至3日放假共3天，春节2月5日至13日放假调休共9天，1月31日、2月14日上班。',
    content:
      '国务院办公厅发布2027年部分节假日安排：元旦1月1日（周五）至3日（周日）放假，共3天；春节2月5日（农历除夕、周五）至13日（农历正月初八、周六）放假调休，共9天，1月31日（周日）、2月14日（周日）上班。学校具体寒假安排以学校后续通知为准。',
    authorId: 'admin_haust',
    authorName: '国务院办公厅',
    source: '国务院办公厅 / 中国政府网',
    publishedAt: '2026-11-05',
    expiresAt: '2027-02-14',
    status: 'verified',
    views: 0,
    tags: ['放假', '元旦', '春节', '校历'],
    official: {
      department: '国务院办公厅',
      category: '校历安排',
      isPinned: true,
      officialUrl: 'https://www.gov.cn/zhengce/zhengceku/202611/content_7085102.htm',
    },
  },
  {
    id: 'official-512',
    section: 'official',
    title: '关于开展2026年119消防宣传月活动的通知',
    summary: '学校开展2026年119消防宣传月活动，活动安排见官网原文。',
    content:
      '河南科技大学开展2026年119消防宣传月活动。活动的具体安排与参与方式以学校官网通知原文为准。',
    authorId: 'admin_haust',
    authorName: '河南科技大学',
    source: '学校官网通知公告',
    publishedAt: '2026-10-31',
    expiresAt: '2027-01-18',
    status: 'verified',
    views: 0,
    tags: ['消防', '安全', '宣传月'],
    official: {
      department: '河南科技大学',
      category: '校园公告',
      officialUrl: 'https://www.haust.edu.cn/dyfxgndetail.jsp?urltype=news.NewsContentUrl&wbtreeid=1049&wbnewsid=346511',
    },
  },
  {
    id: 'official-513',
    section: 'official',
    title: '关于开展“光影映韶华 奋进‘双一流’”短视频大赛的通知',
    summary: '学校开展“光影映韶华 奋进‘双一流’”短视频大赛，参赛要求与投稿方式见官网原文。',
    content:
      '河南科技大学开展“光影映韶华 奋进‘双一流’”短视频大赛。大赛的具体参赛要求、投稿方式与截止时间以学校官网通知原文为准。',
    authorId: 'admin_haust',
    authorName: '河南科技大学',
    source: '学校官网通知公告',
    publishedAt: '2026-11-23',
    expiresAt: '2027-01-18',
    status: 'verified',
    views: 0,
    tags: ['短视频', '竞赛', '双一流'],
    official: {
      department: '河南科技大学',
      category: '竞赛通知',
      officialUrl: 'https://www.haust.edu.cn/dyfxgndetail.jsp?urltype=news.NewsContentUrl&wbtreeid=1049&wbnewsid=347441',
    },
  },
  {
    id: 'official-514',
    section: 'official',
    title: '关于组织开展2026年度网络安全应急演练的通知',
    summary: '学校组织开展2026年度网络安全应急演练，演练安排见官网原文。',
    content:
      '河南科技大学组织开展2026年度网络安全应急演练。演练的具体时间、范围与相关要求以学校官网通知原文为准。',
    authorId: 'admin_haust',
    authorName: '河南科技大学',
    source: '学校官网通知公告',
    publishedAt: '2026-11-20',
    expiresAt: '2027-01-18',
    status: 'verified',
    views: 0,
    tags: ['网络安全', '应急演练'],
    official: {
      department: '河南科技大学',
      category: '校园公告',
      officialUrl: 'https://www.haust.edu.cn/dyfxgndetail.jsp?urltype=news.NewsContentUrl&wbtreeid=1049&wbnewsid=347381',
    },
  },
  {
    id: 'official-515',
    section: 'official',
    title: '关于开展2027年“绿书签行动”海报设计征集的通知',
    summary: '学校开展2027年“绿书签行动”海报设计征集，投稿要求与截止时间见官网原文。',
    content:
      '河南科技大学开展2027年“绿书签行动”海报设计征集。征集的具体投稿要求、格式与截止时间以学校官网通知原文为准。',
    authorId: 'admin_haust',
    authorName: '河南科技大学',
    source: '学校官网通知公告',
    publishedAt: '2026-11-18',
    expiresAt: '2027-01-18',
    status: 'verified',
    views: 0,
    tags: ['绿书签', '海报设计', '征集'],
    official: {
      department: '河南科技大学',
      category: '竞赛通知',
      officialUrl: 'https://www.haust.edu.cn/dyfxgndetail.jsp?urltype=news.NewsContentUrl&wbtreeid=1049&wbnewsid=347211',
    },
  },
  {
    id: 'official-516',
    section: 'official',
    title: '关于教学区及家属区供暖管道充水试压的通知',
    summary: '学校对教学区及家属区供暖管道进行充水试压，时间与注意事项见官网原文。',
    content:
      '河南科技大学对教学区及家属区供暖管道进行充水试压。充水试压的具体时间、范围与注意事项以学校官网通知原文为准。',
    authorId: 'admin_haust',
    authorName: '河南科技大学',
    source: '学校官网通知公告',
    publishedAt: '2026-11-10',
    expiresAt: '2027-01-18',
    status: 'verified',
    views: 0,
    tags: ['供暖', '校园生活'],
    official: {
      department: '河南科技大学',
      category: '校园公告',
      officialUrl: 'https://www.haust.edu.cn/dyfxgndetail.jsp?urltype=news.NewsContentUrl&wbtreeid=1049&wbnewsid=346891',
    },
  },
  {
    id: 'official-517',
    section: 'official',
    title: '关于进一步加强无烟校园建设的公告',
    summary: '学校发布进一步加强无烟校园建设的公告，具体要求见官网原文。',
    content:
      '河南科技大学发布进一步加强无烟校园建设的公告。无烟校园建设的具体要求与管理措施以学校官网通知原文为准。',
    authorId: 'admin_haust',
    authorName: '河南科技大学',
    source: '学校官网通知公告',
    publishedAt: '2026-11-20',
    expiresAt: '2027-01-18',
    status: 'verified',
    views: 0,
    tags: ['无烟校园', '校园公告'],
    official: {
      department: '河南科技大学',
      category: '校园公告',
      officialUrl: 'https://www.haust.edu.cn/dyfxgndetail.jsp?urltype=news.NewsContentUrl&wbtreeid=1049&wbnewsid=347351',
    },
  },
  {
    id: 'official-518',
    section: 'official',
    title: '关于开展2026年度大学生创新创业训练计划项目中期检查的通知',
    summary: '教务处开展2026年度大学生创新创业训练计划项目中期检查，检查要求见官网原文。',
    content:
      '河南科技大学教务处开展2026年度大学生创新创业训练计划项目中期检查。中期检查的具体要求、材料与时间安排以教务处通知原文为准。',
    authorId: 'admin_haust',
    authorName: '河南科技大学教务处',
    source: '教务处官网通知公告',
    publishedAt: '2026-11-26',
    expiresAt: '2027-01-18',
    status: 'verified',
    views: 0,
    tags: ['创新创业', '大创', '中期检查'],
    official: {
      department: '教务处',
      category: '教务通知',
      officialUrl: 'https://jwc.haust.edu.cn/tongzhigonggaodetail.jsp?urltype=news.NewsContentUrl&wbtreeid=1101&wbnewsid=19179',
    },
  },
  {
    id: 'official-519',
    section: 'official',
    title: '河南科技大学四、六级考试调频台试音通知',
    summary: '教务处发布四、六级考试调频台试音通知，试音时间与频率见官网原文。',
    content:
      '河南科技大学教务处发布四、六级考试调频台试音通知。试音的具体时间、频率与相关安排以教务处通知原文为准。',
    authorId: 'admin_haust',
    authorName: '河南科技大学教务处',
    source: '教务处官网通知公告',
    publishedAt: '2026-11-18',
    expiresAt: '2027-01-18',
    status: 'verified',
    views: 0,
    tags: ['四六级', '听力', '考试'],
    official: {
      department: '教务处',
      category: '教务通知',
      officialUrl: 'https://jwc.haust.edu.cn/tongzhigonggaodetail.jsp?urltype=news.NewsContentUrl&wbtreeid=1101&wbnewsid=19119',
    },
  },
  {
    id: 'official-520',
    section: 'official',
    title: '关于在籍学生学籍核查的通知',
    summary: '教务处发布在籍学生学籍核查通知，核查方式与截止时间见官网原文。',
    content:
      '河南科技大学教务处发布在籍学生学籍核查通知。学籍核查的具体方式、范围与截止时间以教务处通知原文为准。',
    authorId: 'admin_haust',
    authorName: '河南科技大学教务处',
    source: '教务处官网通知公告',
    publishedAt: '2026-11-10',
    expiresAt: '2027-01-18',
    status: 'verified',
    views: 0,
    tags: ['学籍', '核查'],
    official: {
      department: '教务处',
      category: '教务通知',
      officialUrl: 'https://jwc.haust.edu.cn/tongzhigonggaodetail.jsp?urltype=news.NewsContentUrl&wbtreeid=1101&wbnewsid=19029',
    },
  },
];

export const INITIAL_REPORTS: ReportItem[] = [
  {
    id: 'rep-01',
    itemId: 'study-104',
    itemTitle: '《考研英语（一/二）》真题高频核心词汇与大小作文万能写作框架',
    section: 'study',
    reason: '信息有误需纠错',
    detail: '建议在第三段补充更多科技与环保类词汇。',
    reporterName: '王同学',
    createdAt: '2026-11-27',
    status: 'resolved',
    resolution: '已采纳建议并更新资料包。',
  },
];

export const INITIAL_FORUM_POSTS: import('../types/campus').ForumPost[] = [
  {
    "id": "post-101",
    "title": "开元校区嘉园三楼新开的自选称重窗口真实测评，附推荐与避坑点",
    "content": "今天中午和室友去打卡了嘉园三楼靠东侧新开的自选称重快餐。整体菜品种类挺丰富的，推荐那个黑椒牛肉丸和干锅千页豆腐，肉质很嫩且入味！不过避坑提醒：炸鸡块稍微有点硬，可能是放久了；计价按克数算，丸子和水分多的绿叶菜压秤比较厉害，建议大家先把菜沥一沥水再夹，人均大概 14~18 块能吃很饱，支持校园卡和微信支付。",
    "category": "校园生活",
    "campus": "开元校区",
    "authorId": "stu_20230501",
    "authorName": "周同学",
    "college": "食品与生物工程学院",
    "avatarText": "周",
    "isAnonymous": false,
    "createdAt": "2026-11-27 12:45",
    "views": 428,
    "likes": 36,
    "tags": [
      "嘉园美食",
      "开元食堂",
      "避坑指南",
      "干饭人"
    ],
    "comments": [
      {
        "id": "c-101-1",
        "authorId": "stu_20230101",
        "authorName": "陈同学",
        "college": "信息工程学院（人工智能学院）",
        "avatarText": "陈",
        "content": "同感！今天中午也去吃了，那个手撕包菜也很不错，酸辣爽口。",
        "createdAt": "2026-11-27 13:02"
      },
      {
        "id": "c-101-2",
        "authorId": "stu_20230302",
        "authorName": "刘学姐",
        "college": "商学院",
        "avatarText": "刘",
        "content": "多谢提醒，明天就去试试黑椒牛肉丸！",
        "createdAt": "2026-11-27 13:20"
      }
    ]
  },
  {
    "id": "post-102",
    "title": "请问西苑和大一开元的高等数学统考卷难度一样吗？往年题型分值求教",
    "content": "各位学长学姐好！我是机电大一新生，想请教一下期末公共基础课《高等数学（上）》两校区是统一时间、统一试卷流水阅卷吗？大题一般考哪些题型？求指点一下期末最后两周的冲刺重点！",
    "category": "学习交流",
    "campus": "开元校区",
    "authorId": "stu_20240211",
    "authorName": "林同学",
    "college": "机电工程学院",
    "avatarText": "林",
    "isAnonymous": false,
    "createdAt": "2026-11-27 10:15",
    "views": 612,
    "likes": 52,
    "tags": [
      "高等数学",
      "期末统考",
      "复习经验",
      "学习求助"
    ],
    "comments": [
      {
        "id": "c-102-1",
        "authorId": "stu_20220208",
        "authorName": "数统助教张学长",
        "college": "数学与统计学院",
        "avatarText": "张",
        "content": "统一出卷、统一闭卷考试、教务处流水批改。重点必考：洛必达极限、隐函数求导、定积分换元法、二阶常系数微分方程特解。咱们平台【学习资料】里的分册02讲义总结得很全，直接下载背公式就行！",
        "createdAt": "2026-11-27 10:48"
      },
      {
        "id": "c-102-2",
        "authorId": "stu_20230315",
        "authorName": "王学长",
        "college": "车辆与交通工程学院",
        "avatarText": "王",
        "content": "往年填空选择 40 分，大题 60 分，步骤分抓好及格不难，别弃考！",
        "createdAt": "2026-11-27 11:05"
      }
    ]
  },
  {
    "id": "post-103",
    "title": "西苑校区南区操场晚上夜跑打卡！寻 2~3 位准备四六级晨读或慢跑搭子",
    "content": "西苑校区寻找同伴！平时晚上 20:30~21:30 在南区操场慢跑 3~5 公里，节奏大概 6 分半配速，顺便复习 12 月的大学英语六级词汇。一个人跑容易偷懒犯困，希望找 2~3 个自律有毅力的搭子，互相督促打卡打卡！男女不限，欢迎私信或评论区留言。",
    "category": "组队打卡",
    "campus": "西苑校区",
    "authorId": "stu_20230409",
    "authorName": "李同学",
    "college": "商学院",
    "avatarText": "李",
    "isAnonymous": false,
    "createdAt": "2026-11-26 21:10",
    "views": 339,
    "likes": 28,
    "tags": [
      "夜跑搭子",
      "西苑操场",
      "四六级",
      "自律打卡"
    ],
    "comments": [
      {
        "id": "c-103-1",
        "authorId": "stu_20230412",
        "authorName": "韩同学",
        "college": "材料科学与工程学院",
        "avatarText": "韩",
        "content": "我每天晚上也在南操跑！求拉，今晚 8 点半准时在操场主席台见！",
        "createdAt": "2026-11-26 21:35"
      }
    ]
  },
  {
    "id": "post-104",
    "title": "【急寻失主】开元图书馆四楼考研自习区遗落一本蓝色活页笔记与学生证",
    "content": "今天晚上 21:50 图书馆闭馆时，在开元图书馆四楼自修室 A 区 42 号桌位上捡到一本蓝色线圈活页笔记本，里面夹有《工科核心课程复习公式》，另外夹有一张姓名含“信息工程”的学生借阅卡。请失主看到后联系我，或者明天早上 8:30 去开元图书馆一楼总服务台认领，已交代值班老师登记。",
    "category": "失物互助",
    "campus": "开元校区",
    "authorId": "stu_20230105",
    "authorName": "赵同学",
    "college": "人文学院",
    "avatarText": "赵",
    "isAnonymous": false,
    "createdAt": "2026-11-26 22:15",
    "views": 512,
    "likes": 47,
    "tags": [
      "失物寻物",
      "开元图书馆",
      "暖心互助",
      "学生证"
    ],
    "comments": [
      {
        "id": "c-104-1",
        "authorId": "admin_haust",
        "authorName": "图书馆服务组",
        "college": "校图书馆",
        "avatarText": "管",
        "content": "感谢这位热心同学！借阅卡与笔记已由一楼总服务台工作人员妥善保管，失主凭校园卡即可核验取回。",
        "createdAt": "2026-11-27 08:35"
      }
    ]
  },
  {
    "id": "post-105",
    "title": "工科大二《工程制图》截交相贯线求实长直角三角形法速成心得分享",
    "content": "最近好多大一、大二的学弟学妹在群里问工程制图的大题。这里给大伙提炼一下直角三角形法：一条已知直线的投影长做一条直角边，两端点对另一个投影面的坐标差（ΔZ 或 ΔY）做另一条直角边，斜边就是空间真实长度！所夹锐角就是对该投影面的倾角 α 或 β。记住口诀：'投影为底，坐标差为高，斜边为实长'，考试出画法几何作图题至少省 10 分钟！",
    "category": "学习交流",
    "campus": "全部校区",
    "authorId": "stu_20220318",
    "authorName": "孙学长",
    "college": "农业装备工程学院",
    "avatarText": "孙",
    "isAnonymous": false,
    "createdAt": "2026-11-26 16:30",
    "views": 486,
    "likes": 64,
    "tags": [
      "工程制图",
      "AutoCAD",
      "解题干货",
      "工科必备"
    ],
    "comments": [
      {
        "id": "c-105-1",
        "authorId": "stu_20230219",
        "authorName": "杨同学",
        "college": "车辆与交通工程学院",
        "avatarText": "杨",
        "content": "太清晰了！之前看课本绕来绕去，学长这个口诀一句话搞明白！已收藏！",
        "createdAt": "2026-11-26 17:10"
      }
    ]
  },
  {
    "id": "post-106",
    "title": "琴湖的黑天鹅又在湖心岛孵出小天鹅啦！提醒大家观赏注意文明哦",
    "content": "今天下午下课路过开元琴湖，看到黑天鹅带着三只毛茸茸的小天鹅宝宝在湖边游动，超级可爱治愈！提醒大家：最近天气渐凉，路过拍照打卡时请保持距离，千万不要往湖里投喂辣条、薯片或发霉面包，湖边有专门的观赏步道，大家共同保护咱们美丽的校园生态呀～",
    "category": "校园生活",
    "campus": "开元校区",
    "authorId": "stu_20230620",
    "authorName": "宋同学",
    "college": "动物科技学院",
    "avatarText": "宋",
    "isAnonymous": false,
    "createdAt": "2026-11-26 15:20",
    "views": 598,
    "likes": 83,
    "tags": [
      "琴湖黑天鹅",
      "开元风景",
      "文明校园",
      "治愈日常"
    ],
    "comments": [
      {
        "id": "c-106-1",
        "authorId": "stu_20230701",
        "authorName": "何同学",
        "college": "艺术与设计学院",
        "avatarText": "何",
        "content": "周末带速写本去湖边写生，真的太好看了！为可爱的黑天鹅点赞！",
        "createdAt": "2026-11-26 16:00"
      }
    ]
  },
  {
    "id": "post-107",
    "title": "第十七届“挑战杯”课外学术科技竞赛招募 1 名懂前端 React 或 UI 的同学",
    "content": "我们是信息工程学院与机电工程学院联合组建的参赛团队，目前正在研发一款面向农机装备状态远程监测的物联网数据看板系统。项目已完成硬件端传感器采集与嵌入式通信，现有 4 位核心成员，现急需招募 1 位对前端技术（React / Vue 或 TailwindCSS）或 UI/UX 视觉设计感兴趣的河科大在校生，负责答辩展示界面的美化和交互。学校立项支持，获奖可计入二课创新创业学分与保研加分！有意愿的同学请在下方留言或私信交流。",
    "category": "组队打卡",
    "campus": "开元校区",
    "authorId": "stu_20220108",
    "authorName": "郭学长",
    "college": "信息工程学院（人工智能学院）",
    "avatarText": "郭",
    "isAnonymous": false,
    "createdAt": "2026-11-25 19:40",
    "views": 445,
    "likes": 39,
    "tags": [
      "挑战杯",
      "竞赛组队",
      "前端开发",
      "创新创业"
    ],
    "comments": [
      {
        "id": "c-107-1",
        "authorId": "stu_20230102",
        "authorName": "吴同学",
        "college": "软件学院",
        "avatarText": "吴",
        "content": "学长好！我大二软件工程专业，熟悉 React 与 TailwindCSS，平时有做项目经验，非常感兴趣！",
        "createdAt": "2026-11-25 20:15"
      }
    ]
  },
  {
    "id": "post-108",
    "title": "【寻物启事】西苑一饭门口捡到一个黑色小熊钥匙扣，内附一把宿舍钥匙",
    "content": "中午 12 点左右在西苑第一餐厅西门口台阶处捡到的，上面挂着一个皮质小熊钥匙扣和一把带有蓝色胶套的宿舍钥匙。怕失主回不去寝室，已经交给西苑校区一号宿舍楼门卫大爷处，失主请尽快前往门卫室认领并核对钥匙特征。",
    "category": "失物互助",
    "campus": "西苑校区",
    "authorId": "stu_20230325",
    "authorName": "马同学",
    "college": "车辆与交通工程学院",
    "avatarText": "马",
    "isAnonymous": false,
    "createdAt": "2026-11-25 13:10",
    "views": 276,
    "likes": 22,
    "tags": [
      "西苑一饭",
      "钥匙招领",
      "失物互助",
      "暖心河科"
    ],
    "comments": []
  }
];


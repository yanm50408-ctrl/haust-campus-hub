import os
import sys
from fpdf import FPDF

out_dir = r'd:\AIdata\Antigravity\work\haust-campus-hub\public\downloads'
os.makedirs(out_dir, exist_ok=True)
font_path = 'C:/Windows/Fonts/simhei.ttf' if os.path.exists('C:/Windows/Fonts/simhei.ttf') else 'C:/Windows/Fonts/msyh.ttc'

class CourseNotesPDF(FPDF):
    def __init__(self, doc_title, subtitle, chapter_badge, theme_color=(15, 76, 129)):
        super().__init__()
        self.doc_title = doc_title
        self.doc_subtitle = subtitle
        self.chapter_badge = chapter_badge
        self.theme_color = theme_color
        self.set_auto_page_break(auto=True, margin=15)
        self.add_font('Chinese', '', font_path)
        self.add_page()
        self.draw_cover_header()

    def draw_cover_header(self):
        self.set_text_color(120, 120, 120)
        self.set_font('Chinese', size=9)
        self.cell(w=0, h=6, text='工科核心课程学习笔记 · 河南科技大学学生复习专版', new_x='LMARGIN', new_y='NEXT')
        
        self.set_fill_color(*self.theme_color)
        self.set_text_color(255, 255, 255)
        self.set_font('Chinese', size=10)
        self.cell(w=45, h=7, text=f' {self.chapter_badge} ', new_x='LMARGIN', new_y='NEXT', fill=True, align='C')
        self.ln(2)

        self.set_text_color(15, 23, 42)
        self.set_font('Chinese', size=16)
        self.cell(w=0, h=9, text=self.doc_title, new_x='LMARGIN', new_y='NEXT')

        self.set_text_color(100, 116, 139)
        self.set_font('Chinese', size=9.5)
        self.cell(w=0, h=6, text=self.doc_subtitle, new_x='LMARGIN', new_y='NEXT')
        self.ln(2)

        self.set_draw_color(*self.theme_color)
        self.set_line_width(0.6)
        self.line(10, self.get_y(), 200, self.get_y())
        self.ln(4)

    def section_title(self, title):
        self.ln(2)
        self.set_text_color(*self.theme_color)
        self.set_font('Chinese', size=11.5)
        self.cell(w=0, h=7, text=title, new_x='LMARGIN', new_y='NEXT')
        self.set_draw_color(220, 225, 235)
        self.set_line_width(0.3)
        self.line(10, self.get_y(), 200, self.get_y())
        self.ln(2.5)

    def sub_title(self, text):
        self.set_text_color(30, 41, 59)
        self.set_font('Chinese', size=9.5)
        self.cell(w=0, h=5.5, text=text, new_x='LMARGIN', new_y='NEXT')

    def bullet(self, text):
        self.set_text_color(51, 65, 85)
        self.set_font('Chinese', size=8.5)
        self.multi_cell(w=0, h=5, text='  - ' + text, new_x='LMARGIN', new_y='NEXT')

    def code_box(self, lines):
        self.ln(1)
        self.set_fill_color(248, 250, 252)
        self.set_draw_color(226, 232, 240)
        self.set_text_color(15, 23, 42)
        self.set_font('Chinese', size=8)
        text_content = '\n'.join(lines)
        self.multi_cell(w=0, h=4.6, text=text_content, border=1, fill=True, new_x='LMARGIN', new_y='NEXT')
        self.ln(1.5)

    def highlight_box(self, title, lines, box_type='tip'):
        self.ln(1.5)
        if box_type == 'danger':
            bg_color = (255, 241, 242)
            border_color = (253, 164, 175)
            text_color = (159, 18, 57)
        elif box_type == 'check':
            bg_color = (240, 253, 244)
            border_color = (134, 239, 172)
            text_color = (22, 101, 52)
        else:
            bg_color = (240, 249, 255)
            border_color = (186, 230, 253)
            text_color = (3, 105, 161)
        
        self.set_fill_color(*bg_color)
        self.set_draw_color(*border_color)
        self.set_text_color(*text_color)
        self.set_font('Chinese', size=8.5)
        content = f'【{title}】\n' + '\n'.join(lines)
        self.multi_cell(w=0, h=4.8, text=content, border=1, fill=True, new_x='LMARGIN', new_y='NEXT')
        self.ln(1.5)

# ==============================================================================
# 1. 分册 01 · 学习地图与复习方法论 (CHAPTER 00)
# ==============================================================================
p1 = CourseNotesPDF(
    '学习地图与复习方法论',
    '工科课程不是并列的七门，而是一条严密依赖的知识链 · 工具打底 → 模型构建 → 工程落地',
    '分册 01 · CHAPTER 00',
    (30, 64, 175)
)
p1.section_title('0.1 课程三层依赖关系')
p1.bullet('第一层 · 工具底座（第 1–2 学期）：高等数学（微积分级数方程）、线性代数（矩阵秩特征值）、C 语言（指针内存结构体）、工程制图（正投影国标规范）。')
p1.bullet('第二层 · 物理模型（第 2–3 学期）：大学物理（力热电光量）、概率统计（分布估计检验）、Python（数据分析绘图）、计算方法（数值迭代误差控制）。')
p1.bullet('第三层 · 专业工程应用（第 3–4 学期）：理论力学（静动受力）、材料力学（应力形变压杆）、电路分析（相量网络暂态）、机械设计基础（标准件配合）。')

p1.section_title('0.2 工科三大核心能力与训练动作')
p1.bullet('【算】计算力（高数/线代/概率/大物）：限时刷题，每类题型固定流水线解法；默写核心公式表；达标标准：8分钟内算完不跳步。')
p1.bullet('【建】建模力（大物/理力/材力/电路）：先画隔离体受力图/电路等效图/微元图，再列方程组；做量纲与极限情况自检。')
p1.bullet('【写】编程力（C语言/Python/计算方法）：手写关键算法模板，上机联调，背算法结构而非背死题目。')

p1.section_title('0.3 三遍复习法与错题本规范')
p1.bullet('第 1 遍 建框架 (20% 时间)：看目录标题，绘制 A4 知识树，找出卡点盲区。')
p1.bullet('第 2 遍 攻细节 (55% 时间)：逐节推导公式，做 60% 基础经典题，在错题本上记录“错因分类”而非机械抄写。')
p1.bullet('第 3 遍 极限压缩 (25% 时间)：只读考前易错点与速查公式，限时做 2 套全真卷，产出单页 A4 考场速查卡。')

p1.highlight_box('考场得分策略精粹', [
    '1. 数学类：先扫全卷标出「会做/可能做/不会」；大题写准关键步骤（设、列式、结果、答），中间算错也能得步骤分；',
    '2. 物理类：先画图标已知量，写原始定律公式再代入数据；矢量题必须建坐标系写分量式；',
    '3. 全覆盖不等于全背诵：背死公式表与套路步骤，其余重在能查、能推、能用。'
], 'tip')
p1.output(os.path.join(out_dir, 'haust_study_map_methodology.pdf'))
print('1. Study Map PDF generated.')

# ==============================================================================
# 2. 分册 02 · 高等数学 (CHAPTER 01)
# ==============================================================================
p2 = CourseNotesPDF(
    '高等数学期末核心公式与解题套路',
    '工科运算底座：极限是定义，导数是变化率，积分是累积，级数是逼近，微分方程是物理语言',
    '分册 02 · CHAPTER 01',
    (2, 132, 199)
)
p2.section_title('1.1 极限、连续与等价无穷小')
p2.bullet('等价无穷小(x→0)：sin x ~ x, tan x ~ x, arcsin x ~ x, arctan x ~ x, ln(1+x) ~ x, e^x - 1 ~ x, 1 - cos x ~ x^2/2')
p2.bullet('高阶拓展：x - sin x ~ x^3/6, tan x - x ~ x^3/3, arcsin x - x ~ x^3/6, (1+x)^a - 1 ~ ax, a^x - 1 ~ x ln a')
p2.bullet('两个重要极限：lim (sin x)/x = 1 (x->0); lim (1 + 1/x)^x = e (x->inf); 1^inf 型通式：u^v = e^[v(u-1)]')
p2.bullet('求极限七种武器：直接代入法、因式分解有理化消零、等价无穷小、洛必达法则、泰勒展开到同阶、夹逼准则、定积分定义。')

p2.section_title('1.2 导数、微分与中值定理证明链')
p2.bullet('基本导数：(tan x)\' = sec^2 x, (sec x)\' = sec x tan x, (arcsin x)\' = 1/sqrt(1-x^2), (arctan x)\' = 1/(1+x^2)')
p2.bullet('证明题三构造思路：含 f\'(xi)=0 考虑罗尔；含 f(b)-f(a) 考虑拉格朗日或柯西；含 xi 与 f(xi) 混合，将 xi 替换为 x 移项凑辅助函数 e^(ax)f(x) 或 xf(x)。')

p2.section_title('1.3 不定积分与定积分四大法则')
p2.bullet('第一类换元凑微分：识别 f(phi(x))phi\'(x)dx = f(u)du，如 xdx = (1/2)d(x^2), (1/x)dx = d(ln x)')
p2.bullet('第二类换元代换：sqrt(a^2-x^2) 令 x = a sin t; sqrt(a^2+x^2) 令 x = a tan t; sqrt(x^2-a^2) 令 x = a sec t')
p2.bullet('分部积分口诀：反对幂指三（反三角 > 对数 > 幂函数 > 指数 > 三角），排在前面的作 u，排在后面的凑 dv')
p2.bullet('Wallis 华里士公式：int_0^(pi/2) sin^n x dx = (n-1)!!/n!! * (pi/2 若 n 为偶数，1 若 n 为奇数)')

p2.section_title('1.4 常微分方程与多元微积分')
p2.bullet('一阶线性方程 y\' + P(x)y = Q(x) 通解：y = e^(-int P dx) * [ int Q(x)e^(int P dx) dx + C ]')
p2.bullet('二阶常系数 y\'\' + py\' + qy = 0：特征方程 r^2 + pr + q = 0，判别式 Delta > 0 实根，= 0 重根 (C1+C2x)e^(rx)，< 0 复根 e^(ax)(C1 cos bx + C2 sin bx)')
p2.bullet('极值充分条件：AC - B^2 > 0 时且 A < 0 极大值，A > 0 极小值；AC - B^2 < 0 鞍点(非极值)。')
p2.bullet('三大积分定理：格林公式(平面闭曲线转二重积分)、高斯公式(闭曲面转三重积分)、斯托克斯公式(空间曲线转曲面积分)。')

p2.highlight_box('期末高频失分警示', [
    '1. 等价无穷小只能在乘除因式中替换，加减法中替换会丢失高阶项导致结果错误；',
    '2. 极坐标二重积分 dxdy 必带雅可比因子 r dr dtheta，千万别漏乘 r；',
    '3. 变上限积分 d/dx int_0^x (x-t)f(t)dt 必须先将 x 移到积分号外再求导；',
    '4. 幂级数收敛区间 (-R, R) 求解后，两个端点 x = -R 与 x = R 必须单独代入审敛。'
], 'danger')
p2.output(os.path.join(out_dir, 'haust_advanced_mathematics.pdf'))
print('2. Advanced Math PDF generated.')

# ==============================================================================
# 3. 分册 03 · 线性代数 (CHAPTER 02)
# ==============================================================================
p3 = CourseNotesPDF(
    '线性代数核心公式与解题套路',
    '矩阵 → 秩 → 方程组解结构 → 特征值 → 二次型 · 抓住「秩」和「初等行变换」通关 80% 考题',
    '分册 03 · CHAPTER 02',
    (79, 70, 229)
)
p3.section_title('2.1 行列式性质与计算套路')
p3.bullet('性质：转置值不变 |A^T| = |A|；数乘某一行 |kA| = k^n |A|；互换两行变号；两行相同或成比例行列式为 0。')
p3.bullet('计算套路：行变换化上三角对角线相乘；爪型行列式消元；三对角递推式 Dn = a*Dn-1 - bc*Dn-2；范德蒙德行列式。')
p3.bullet('克拉默法则：若系数行列式 |A| != 0，方程组有唯一解 xi = |Ai| / |A|；齐次方程有非零解充要条件为 |A| = 0。')

p3.section_title('2.2 矩阵运算、初等变换与秩')
p3.bullet('逆矩阵求法：公式法 A^(-1) = A* / |A|；初等行变换增广消元法 (A | E) -> (E | A^(-1))。')
p3.bullet('伴随矩阵性质：AA* = A*A = |A|E；|A*| = |A|^(n-1)；r(A*) 与 r(A) 对应关系：r=n 时 n，r=n-1 时 1，r<n-1 时 0。')
p3.bullet('初等行变换三类：交换两行、某行乘非零数、某行加另一行 k 倍；行变换不改变矩阵的秩与方程组解集。')

p3.section_title('2.3 向量组相关性与线性方程组')
p3.bullet('线性相关判定：a1...as 相关 <=> 存在不全为 0 的系数使 sum(ki*ai) = 0 <=> 向量构成的矩阵秩 r < s。')
p3.bullet('方程组解的判定：r(A) != r(A|b) 无解；r(A) = r(A|b) = n 唯一解；r(A) = r(A|b) = r < n 无穷解，通解含 n-r 个基础解系。')
p3.bullet('标准解题流程：写增广矩阵 (A|b) -> 仅用初等行变换化最简形 -> 自由变量取单位向量回代基础解系 -> 写通解 x = x0 + sum(ci*xi)。')

p3.section_title('2.4 特征值、实对称正交化与二次型')
p3.bullet('特征值性质：sum(lambda_i) = tr(A) (主对角线之和)；prod(lambda_i) = |A|。')
p3.bullet('实对称矩阵定理：实对称矩阵必可正交对角化；不同特征值对应的特征向量必正交；重根特征向量用施密特正交化。')
p3.bullet('二次型正定充要条件：各阶顺序主子式全大于 0 <=> 全部特征值大于 0 <=> 正惯性指数 p = n。')

p3.highlight_box('易错清单', [
    '1. 解方程组只能用「初等行变换」，若使用初等列变换会改变方程未知数对应关系导致解集错误；',
    '2. 二次型矩阵化：交叉项 xixj 的系数写进矩阵 aij 和 aji 时必须除以 2！',
    '3. 正交变换求得特征向量后，必须做单位化（长度化为 1）才能构成正交矩阵 Q。'
], 'danger')
p3.output(os.path.join(out_dir, 'haust_linear_algebra.pdf'))
print('3. Linear Algebra PDF generated.')

# ==============================================================================
# 4. 分册 04 · 概率论与数理统计 (CHAPTER 03)
# ==============================================================================
p4 = CourseNotesPDF(
    '概率论与数理统计考点速查',
    '已知分布求概率，已知数据猜分布 · 八大分布期望方差、三大抽样分布与参数估计',
    '分册 04 · CHAPTER 03',
    (180, 83, 9)
)
p4.section_title('3.1 随机事件与三大古典概率公式')
p4.bullet('加法定理：P(A + B) = P(A) + P(B) - P(AB)；条件概率：P(A|B) = P(AB) / P(B)。')
p4.bullet('全概率公式：P(A) = sum( P(Bi) * P(A|Bi) )；贝叶斯公式(由果溯因)：P(Bj|A) = P(Bj)P(A|Bj) / sum(P(Bi)P(A|Bi))。')
p4.bullet('独立性判定：A, B 独立 <=> P(AB) = P(A)P(B) <=> P(A|B) = P(A)。')

p4.section_title('3.2 常见随机变量分布与数字特征速记')
p4.bullet('0-1 分布：E(X) = p, D(X) = p(1-p)；二项分布 B(n, p)：E(X) = np, D(X) = np(1-p)')
p4.bullet('泊松分布 P(lambda)：E(X) = lambda, D(X) = lambda (单位时间内稀有事件计数)')
p4.bullet('均匀分布 U(a, b)：E(X) = (a+b)/2, D(X) = (b-a)^2 / 12')
p4.bullet('指数分布 E(lambda)：f(x) = lambda*e^(-lambda*x), E(X) = 1/lambda, D(X) = 1/lambda^2 (具备无记忆性)')
p4.bullet('正态分布 N(mu, sigma^2)：E(X) = mu, D(X) = sigma^2；标准正态化 Z = (X - mu)/sigma ~ N(0, 1)')

p4.section_title('3.3 二维随机变量、协方差与极限定理')
p4.bullet('方差公式：D(X) = E(X^2) - [E(X)]^2；D(aX + bY) = a^2 D(X) + b^2 D(Y) + 2ab Cov(X, Y)')
p4.bullet('协方差与相关系数：Cov(X, Y) = E(XY) - E(X)E(Y)；rho_XY = Cov(X,Y) / (sigma_X * sigma_Y) in [-1, 1]')
p4.bullet('切比雪夫不等式：P(|X - mu| >= epsilon) <= sigma^2 / epsilon^2；中心极限定理：sum(Xi) 渐近服从正态分布。')

p4.section_title('3.4 数理统计三大抽样分布与参数估计')
p4.bullet('三大抽样分布：chi^2(n) (标准正态平方和)、t(n) (正态与开方卡方之商)、F(m, n) (两独立卡方自由度比)。')
p4.bullet('正态抽样定理：样本均值 X_bar ~ N(mu, sigma^2/n)；(n-1)S^2 / sigma^2 ~ chi^2(n-1)；(X_bar - mu)/(S/sqrt(n)) ~ t(n-1)。')
p4.bullet('点估计法：矩估计(令样本矩等于总体矩)；极大似然估计(写似然函数 L -> 取对数 ln L -> 导数为 0 求解)。')

p4.highlight_box('易错点', [
    '1. 均匀分布 U(0, theta) 似然函数 L = 1/theta^n (0<=xi<=theta)，关于 theta 单调递减，极大值点在边界 theta = max(xi)，切勿无脑求导！',
    '2. 正态分布标准化查表计算 P(X < a) 时，切记先减 mu 再除以标准差 sigma（而非方差 sigma^2）；',
    '3. 二维离散型求独立性，必须检验所有 pij = pi.*p.j，只要有一个不等即为不独立。'
], 'danger')
p4.output(os.path.join(out_dir, 'haust_probability_and_statistics.pdf'))
print('4. Probability PDF generated.')

# ==============================================================================
# 5. 分册 05 · 大学物理 (CHAPTER 04)
# ==============================================================================
p5 = CourseNotesPDF(
    '大学物理期末公式定理与模型手册',
    '力学抓守恒（动量/角动量/能量），电磁抓通量环路，光学抓光程差，近代物理抓量子化',
    '分册 05 · CHAPTER 04',
    (13, 148, 136)
)
p5.section_title('4.1 质点力学、动量与刚体定轴转动')
p5.bullet('质点牛顿定律：F = dp/dt = ma；圆周运动切向加速度 at = dv/dt = R*beta，法向 an = v^2/R = omega^2*R。')
p5.bullet('动量与角动量：合外力为 0 动量守恒；合外力矩为 0 角动量 L = J*omega 守恒。')
p5.bullet('转动惯量 J：细杆绕中心 mL^2/12，绕端点 mL^2/3；实心圆柱/圆盘绕轴 mR^2/2；圆环 mR^2；球体 2mR^2/5。')
p5.bullet('平行轴定理：J = Jc + md^2 (d 为两平行轴间距)；定轴转动定律 M = J*beta。')

p5.section_title('4.2 振动、机械波与热力学')
p5.bullet('简谐振动：x = A cos(omega*t + phi)；弹簧振子 omega = sqrt(k/m)；单摆 omega = sqrt(g/L)。')
p5.bullet('平面简谐波：y = A cos[omega(t - x/u) + phi]；波长与波速 u = lambda*nu；干涉极值：波程差 delta = k*lambda (加强)。')
p5.bullet('理想气体状态方程：pV = (m/M)RT = NkT；分子平均平动动能 e_k = (3/2)kT；热力学第一定律 Q = Delta U + W。')
p5.bullet('卡诺热机循环效率：eta = 1 - T2/T1 (T 为绝对热力学温度 K)。')

p5.section_title('4.3 静电场与稳恒磁场三大对称性')
p5.bullet('高斯定理：闭合曲面电通量 oint E*dS = sum(q_in) / epsilon_0；球对称 E = Q / (4*pi*eps*r^2)；柱对称 E = lambda / (2*pi*eps*r)。')
p5.bullet('安培环路定理：oint B*dl = mu_0 * sum(I_in)；长直导线 B = mu_0*I / (2*pi*r)；螺线管内部 B = mu_0 * n * I。')
p5.bullet('洛伦兹力与安培力：F = q(v x B)；dF = I(dl x B)；带电粒子在匀强磁场中回旋半径 R = mv / (qB)。')

p5.section_title('4.4 波动光学与近代物理基础')
p5.bullet('杨氏双缝干涉：明纹中心 x = k*(D/d)*lambda；条纹间距 Delta x = (D/d)*lambda。')
p5.bullet('薄膜干涉与半波损失：光从光疏介质射入光密介质反射时有相位突变 pi，波程差增加 lambda/2。')
p5.bullet('光电效应方程：h*nu = A + (1/2)m*v_max^2；德布罗意物质波波长 lambda = h / p。')
p5.bullet('狭义相对论核心：时间膨胀 Delta t = gamma * Delta tau；长度收缩 L = L0 / gamma (gamma = 1/sqrt(1 - v^2/c^2))。')

p5.highlight_box('物理避坑指南', [
    '1. 圆盘转动惯量是 (1/2)mR^2，细圆环才是 mR^2，考试千万别记串；',
    '2. 电磁感应法拉第定律 e = -dPhi/dt，求方向优先用楞次定律判定感应电流方向；',
    '3. 光学薄膜干涉一定要检查反射面是否存在「光疏到光密」，存在则必须计入半波损失 lambda/2。'
], 'danger')
p5.output(os.path.join(out_dir, 'haust_college_physics.pdf'))
print('5. College Physics PDF generated.')

# ==============================================================================
# 6. 分册 06 · C 语言程序设计 (CHAPTER 05)
# ==============================================================================
p6 = CourseNotesPDF(
    'C 语言程序设计与内存深度笔记',
    '难点只有一个：内存 · 指针是地址，数组是连续内存，字符串带反斜杠0，结构体是自定义内存块',
    '分册 06 · CHAPTER 05',
    (14, 116, 144)
)
p6.section_title('5.1 编译流程、数据类型与无符号陷阱')
p6.bullet('编译四阶段：预处理 (.i 宏替换头文件展开) -> 编译 (.s 语法检查汇编化) -> 汇编 (.o 生成机器目标码) -> 链接 (合并符号生成可执行程序)。')
p6.bullet('数据大小与内存：char(1B), short(2B), int(4B), long long(8B), float(4B), double(8B), 64位指针统一占 8 字节。')
p6.bullet('无符号陷阱：sizeof() 返回 size_t (无符号整数)，当 sizeof(int) - 5 运算时会转为极大正数，避免在循环条件中直接相减比较。')

p6.section_title('5.2 指针、数组与函数传参核心')
p6.bullet('指针本质：int *p = &x; *p 间接寻址解引用。野指针必须赋 NULL；free 之后指针成为悬空指针，必须立刻置 p = NULL。')
p6.bullet('数组退化：数组名在作为函数参数传递时自动退化为首元素地址指针 void f(int *a, int n)，数组长度信息丢失，必须显式传递 n。')
p6.bullet('指针数组 vs 数组指针：int *p[10] 为存 10 个指针的数组；int (*p)[10] 为指向含 10 个整数的一维数组的指针。')
p6.bullet('值传递真谛：C 语言只有值传递！传指针进去也是传地址的副本，想要在函数内修改指针本身的指向（如修改链表头节点），必须传二级指针 Node **。')

p6.section_title('5.3 字符串、结构体与动态内存分配')
p6.bullet('字符串三要素：必须以 \'\\0\' 结尾；strcmp(a, b) 相等返回 0（不能当 true 判断）；fgets() 会保留末尾换行符，需手动置 0。')
p6.bullet('结构体对齐：结构体总大小必须是最大成员大小的整数倍；成员在内存中根据自身对齐数对齐，注意空隙填充。')
p6.bullet('动态内存管理：malloc(n) 分配堆内存必须检查是否为 NULL；free(p) 释放后严禁重复 free；严格避免越界写破坏堆管理头。')

p6.code_box([
    '// 经典单链表安全删除节点模板',
    'Node* remove_val(Node* head, int val) {',
    '    Node dummy = {0, head}, *p = &dummy;',
    '    while (p->next) {',
    '        if (p->next->val == val) {',
    '            Node *t = p->next; p->next = t->next; free(t);',
    '        } else p = p->next;',
    '    }',
    '    return dummy.next;',
    '}'
])

p6.highlight_box('考试高频陷阱', [
    '1. scanf("%d", x) 忘记加取地址符 &，导致向随机地址写数据引发 Segmentation Fault；',
    '2. 宏定义 #define SQR(x) x*x 在执行 SQR(a+b) 时展开为 a+b*a+b，必须全加括号：#define SQR(x) ((x)*(x))；',
    '3. 字符串数组 char str[5] = "hello"; 缺少空间存放末尾 \'\\0\'，会导致越界读取打印乱码。'
], 'danger')
p6.output(os.path.join(out_dir, 'haust_c_programming.pdf'))
print('6. C Programming PDF generated.')

# ==============================================================================
# 7. 分册 07 · Python 程序设计 (CHAPTER 06)
# ==============================================================================
p7 = CourseNotesPDF(
    'Python 程序设计与科学计算手册',
    '设计哲学：一件事只有一种明显做法 · 内置数据结构、函数式写法、NumPy/pandas 向量化思维',
    '分册 07 · CHAPTER 06',
    (16, 185, 129)
)
p7.section_title('6.1 高频语法糖、切片与推导式')
p7.bullet('列表推导式：squares = [x*x for x in range(10) if x % 2 == 0]；字典推导：{k: len(k) for k in words}。')
p7.bullet('切片法则：seq[start:stop:step] 左闭右开，step 为负表示反向，如 a[::-1] 为列表反转。注意切片 a[:] 仅为浅拷贝。')
p7.bullet('Python 3.10+ match 语句：match cmd.split(): case ["go", dir]: move(dir); case _: print("unknown")。')

p7.section_title('6.2 函数陷阱、装饰器与生成器')
p7.bullet('默认参数陷阱：不要使用可变对象作为默认值 def f(x, acc=[]):（多次调用将共享该列表），应写 acc=None 并在函数内初始化。')
p7.bullet('生成器与 yield：yield 惰性求值省内存，大文件读取必须使用 with open(path) as f: for line in f: 逐行迭代。')
p7.bullet('面向对象 dataclass：@dataclass class Point: x: float; y: float = 0.0；自动生成 __init__ 与 __repr__。')

p7.section_title('6.3 科学计算三件套：NumPy、pandas 与 matplotlib')
p7.bullet('NumPy 向量化：禁止写双重循环！矩阵乘法 a @ b，逐元素加乘 a * 2 + 1；广播机制自动向右对齐补全维度。')
p7.bullet('pandas 表格操作：df.read_csv("data.csv")；df.groupby("class")["score"].mean()；df.fillna(0) 处理缺失值。')
p7.bullet('matplotlib 中文科研绘图：设置 plt.rcParams["font.sans-serif"] = ["Microsoft YaHei"]，防止负号变方块。')

p7.code_box([
    '# 常用算法模板：带备忘录的动态规划递归',
    'from functools import lru_cache',
    '@lru_cache(maxsize=None)',
    'def fib(n):',
    '    return n if n <= 1 else fib(n-1) + fib(n-2)'
])

p7.highlight_box('性能优化箴言', [
    '1. 向量化运算（NumPy） > 内置函数（sum/max） > 生成器表达式 > 列表推导式 > for 循环；',
    '2. 查找效率：把列表 in 查找改写为集合 set 查找，复杂度直接从 O(n) 降为 O(1)；',
    '3. 字符串拼接在循环中避免使用 + 导致 O(n^2) 内存拷贝，必须使用 "".join(str_list)。'
], 'tip')
p7.output(os.path.join(out_dir, 'haust_python_programming.pdf'))
print('7. Python Programming PDF generated.')

# ==============================================================================
# 8. 分册 08 · 工程制图 (CHAPTER 07)
# ==============================================================================
p8 = CourseNotesPDF(
    '工程制图与 AutoCAD 实战笔记',
    '工程师的母语：三面投影规律、形体分析法、剖视图机件表达与零件公差标准',
    '分册 08 · CHAPTER 07',
    (194, 65, 12)
)
p8.section_title('7.1 国标图纸规范与图线线型')
p8.bullet('图幅尺寸：A0 (841x1189), A1 (594x841), A2 (420x594), A3 (297x420), A4 (210x297)。A4 竖装，其余横装。')
p8.bullet('图线用途：粗实线(可见轮廓线、螺纹牙顶)；细实线(尺寸线、剖面线)；细虚线(不可见轮廓)；细点画线(对称中心线、轴线)。')
p8.bullet('比例原则：优先 1:1，缩小 1:2，放大 2:1。无论图纸缩放比例如何，标注尺寸永远是机件的真实实际尺寸。')

p8.section_title('7.2 三视图投影规律与相贯线')
p8.bullet('九字真言：主俯长对正、主左高平齐、俯左宽相等。三个视图两两共享一个尺寸，知二可补第三视图。')
p8.bullet('相贯线判定：两圆柱正交时相贯线为空间封闭曲线，相贯弧线永远凸向大圆柱的轴线；等直径正交时相贯线为平面椭圆相交直线。')
p8.bullet('组合体画图顺序：形体分析拆分基本体 -> 选主视图(反映形状特征) -> 画基准线 -> 先画主体后画细节 -> 标注定形/定位尺寸。')

p8.section_title('7.3 机件表达方法：剖视图与标准件')
p8.bullet('剖视图种类：全剖视图(外形简单内部复杂件)、半剖视图(对称件一半外形一半剖视，以点画线分界)、局部剖视图(波浪线分界)。')
p8.bullet('螺纹与齿轮：螺纹牙顶线画粗实线，牙底线画细实线(约 0.85d)，标注 M20x1.5-6H；直齿轮分度圆画点画线，齿顶画粗实线。')
p8.bullet('尺寸公差配合：基孔制以孔为基准(孔公差带代号 H，下偏差为 0)，配合轴如 phi30H7/g6 (间隙配合)。')

p8.highlight_box('AutoCAD 必记快捷键与易错点', [
    '1. 常用命令：L(直线), PL(多段线), C(圆), TR(修剪), O(偏移), MI(镜像), H(图案填充剖面线), DLI(线性标注)；',
    '2. 视图投影严禁在相切处多画分界线，共面不画线，相交必画线；',
    '3. 半剖视图中间分界线必须是细点画线，绝对不能画成波浪线！'
], 'danger')
p8.output(os.path.join(out_dir, 'haust_engineering_drawing.pdf'))
print('8. Engineering Drawing PDF generated.')

# ==============================================================================
# 9. 分册 09 · 其他专业基础课 (CHAPTER 08)
# ==============================================================================
p9 = CourseNotesPDF(
    '专业基础五门通识课速记指南',
    '电路分析 · 理论力学 · 材料力学 · 工程材料 · 计算方法 · 核心物理模型与必考方程一览',
    '分册 09 · CHAPTER 08',
    (185, 28, 28)
)
p9.section_title('8.1 电路分析基础')
p9.bullet('KCL 与 KVL：节点电流代数和为 0 (sum I_in = sum I_out)；沿闭合回路电压降代数和为 0 (sum U = 0)。')
p9.bullet('阻抗与相量：电阻 R 同相；电感 Z_L = j*omega*L (电压超前电流 90 度)；电容 Z_C = 1/(j*omega*C) (电压滞后 90 度)。')
p9.bullet('戴维南定理：对外电路等效为开路电压 U_oc 串联等效内阻 R_eq (将独立源置零后求等效电阻)。')
p9.bullet('一阶暂态三要素法：u_C(t) = u_C(inf) + [u_C(0+) - u_C(inf)] * e^(-t / tau)，其中时间常数 tau = RC。')

p9.section_title('8.2 理论力学与材料力学')
p9.bullet('理力受力分析四步：取研究对象 -> 画主动力 -> 画约束反力 -> 检查平衡。平面一般力系三个独立方程 sum Fx=0, sum Fy=0, sum M_O=0。')
p9.bullet('材力四种变形：拉压应力 sigma = N / A；扭转剪切应力 tau = T*rho / I_p；平面弯曲正应力 sigma = M*y / I_z (I_z = bh^3 / 12)。')
p9.bullet('四大强度理论：第一最大拉应力(脆性材料)；第三最大剪应力 tau_max <= [sigma] (塑性材料)；第四畸变能理论(高精度塑性件)。')
p9.bullet('欧拉压杆稳定临界力：P_cr = (pi^2 * E * I) / (mu * l)^2 (细长压杆计算公式)。')

p9.section_title('8.3 工程材料与计算方法')
p9.bullet('热处理四把火：退火(软化降低硬度消应力)、正火(细化晶粒)、淬火(大幅提高硬度脆性大)、回火(消除脆性稳定组织)。')
p9.bullet('铁碳相图关键温度：共析转变温度 727 摄氏度 (0.77%C 珠光体)；共晶转变 1148 摄氏度 (4.3%C 莱氏体)。')
p9.bullet('计算方法牛顿法与 RK4：牛顿迭代 x_(k+1) = x_k - f(x_k)/f\'(x_k) 二阶收敛；常微分方程四阶龙格-库塔 RK4 稳定性与精度最佳。')

p9.highlight_box('力学与电路自测清单', [
    '1. 能否在 3 分钟内画出带二力杆结构的受力图并列出 3 个独立平衡方程？',
    '2. 轴类弯扭组合构件相当应力：sigma_r3 = sqrt(sigma^2 + 4*tau^2) = sqrt(M^2 + T^2) / W_z；',
    '3. 低碳钢必须渗碳后再淬火低温回火，才能获得表硬心韧的优异耐磨抗冲击性能。'
], 'check')
p9.output(os.path.join(out_dir, 'haust_engineering_fundamentals.pdf'))
print('9. Engineering Fundamentals PDF generated.')

# ==============================================================================
# 10. 分册 10 · 附录：速查手册与考场速查卡 (APPENDIX)
# ==============================================================================
p10 = CourseNotesPDF(
    '考前速查手册与考场 A4 速查卡',
    '考前一天只看这一部分 · 高数/线代/概率核心公式、物理常数、代码速查与 16 周复习规划',
    '分册 10 · APPENDIX',
    (51, 65, 85)
)
p10.section_title('A.1 数学三大核心公式极速默写')
p10.bullet('高等数学：泰勒展开 5 式；基本积分与求导表；曲率 K = |y"| / (1+y\'^2)^(3/2)；格林公式与高斯公式通量代数和。')
p10.bullet('线性代数：A^(-1) = A* / |A|；伴随矩阵秩 r(A*) 分类；实对称矩阵不同特征值正交性；顺序主子式判别正定。')
p10.bullet('概率统计：全概与贝叶斯公式；正态总体抽样分布 u/t/chi^2/F 分布构造；单一样本 mu 的置信区间 X_bar +- t_alpha/2 * S/sqrt(n)。')

p10.section_title('A.2 必备基本物理常数表')
p10.bullet('重力加速度 g = 9.8 m/s^2；万有引力常数 G = 6.67 x 10^(-11) N*m^2/kg^2')
p10.bullet('真空介电常数 eps_0 = 8.85 x 10^(-12) F/m；真空磁导率 mu_0 = 4*pi x 10^(-7) H/m')
p10.bullet('普朗克常数 h = 6.63 x 10^(-34) J*s；光速 c = 3.00 x 10^8 m/s；电子电荷 e = 1.60 x 10^(-19) C')
p10.bullet('摩尔气体常数 R = 8.31 J/(mol*K)；玻尔兹曼常数 k = 1.38 x 10^(-23) J/K')

p10.section_title('A.3 考场速查卡正反面排版方案 (A4 单页)')
p10.bullet('正面【公式集中营】：等价无穷小 8 条 | 导数 12 条 | 积分 12 条 | 泰勒 5 条 | 二阶常系数三种通解 | 格林高斯 | 常见分布期望方差 | 区间估计 4 条。')
p10.bullet('背面【解题套路流水线】：极限七法 | 证明题三构造 | 解方程组六步 | 特征值对角化三步 | 刚体定轴转动四步 | 组合体读图四法 | 剖视图选择表。')

p10.highlight_box('写在最后', [
    '“这份笔记的价值不在「读完」，而在「能合上」。',
    '合上之后还能复述目录、默写公式、写出套路，才算真正掌握。',
    '每次复习结束前留 5 分钟做一次「合书回忆」，比再读十页更有效。”'
], 'check')
p10.output(os.path.join(out_dir, 'haust_cheat_sheet_appendix.pdf'))
print('10. Appendix Cheat Sheet PDF generated.')

print('ALL 10 PDFS GENERATED SUCCESSFULLY!')

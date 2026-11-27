import os
from fpdf import FPDF

out_dir = r'd:\AIdata\Antigravity\work\haust-campus-hub\public\downloads'
os.makedirs(out_dir, exist_ok=True)
font_path = 'C:/Windows/Fonts/simhei.ttf' if os.path.exists('C:/Windows/Fonts/simhei.ttf') else 'C:/Windows/Fonts/msyh.ttc'

# 1. 高等数学
pdf = FPDF()
pdf.add_page()
pdf.add_font('Chinese', '', font_path)
pdf.set_font('Chinese', size=18)
pdf.cell(w=0, h=12, text='河南科技大学 · 高等数学期末核心公式与典型题解析', new_x='LMARGIN', new_y='NEXT', align='C')
pdf.set_font('Chinese', size=10)
pdf.set_text_color(100, 100, 100)
pdf.cell(w=0, h=8, text='河科汇学习资料库 · 开元/西苑校区公共基础课通用 · 内部整理版', new_x='LMARGIN', new_y='NEXT', align='C')
pdf.ln(4)
pdf.set_draw_color(0, 102, 204)
pdf.set_line_width(0.5)
pdf.line(10, pdf.get_y(), 200, pdf.get_y())
pdf.ln(6)

pdf.set_text_color(0, 51, 102)
pdf.set_font('Chinese', size=13)
pdf.cell(w=0, h=8, text='一、高频等价无穷小替换公式 (当 x -> 0 时)', new_x='LMARGIN', new_y='NEXT')
pdf.set_font('Chinese', size=10)
pdf.set_text_color(30, 30, 30)
formulas_limit = [
    '1. sin(x) ~ x,  tan(x) ~ x,  arcsin(x) ~ x,  arctan(x) ~ x',
    '2. 1 - cos(x) ~ (1/2) * x^2',
    '3. e^x - 1 ~ x,  a^x - 1 ~ x * ln(a)',
    '4. ln(1 + x) ~ x,  log_a(1 + x) ~ x / ln(a)',
    '5. (1 + x)^a - 1 ~ a * x',
    '6. x - sin(x) ~ (1/6) * x^3,  tan(x) - x ~ (1/3) * x^3'
]
for f in formulas_limit:
    pdf.cell(w=0, h=6, text='   ' + f, new_x='LMARGIN', new_y='NEXT')

pdf.ln(4)
pdf.set_text_color(0, 51, 102)
pdf.set_font('Chinese', size=13)
pdf.cell(w=0, h=8, text='二、基本导数与微分公式表', new_x='LMARGIN', new_y='NEXT')
pdf.set_font('Chinese', size=10)
pdf.set_text_color(30, 30, 30)
derivs = [
    '(x^a)\' = a * x^(a-1) | (a^x)\' = a^x * ln(a) | (e^x)\' = e^x',
    '(log_a x)\' = 1 / (x * ln a) | (ln x)\' = 1 / x',
    '(sin x)\' = cos x | (cos x)\' = -sin x | (tan x)\' = sec^2 x',
    '(arcsin x)\' = 1 / sqrt(1 - x^2) | (arctan x)\' = 1 / (1 + x^2)'
]
for d in derivs:
    pdf.cell(w=0, h=6, text='   * ' + d, new_x='LMARGIN', new_y='NEXT')

pdf.ln(4)
pdf.set_text_color(0, 51, 102)
pdf.set_font('Chinese', size=13)
pdf.cell(w=0, h=8, text='三、常用不定积分基本公式与技巧', new_x='LMARGIN', new_y='NEXT')
pdf.set_font('Chinese', size=10)
pdf.set_text_color(30, 30, 30)
integrals = [
    '1. 换元积分法：第一类换元（凑微分法）与第二类换元（三角代换、根式代换）',
    '2. 分部积分公式：int(u dv) = u * v - int(v du)  (口诀：反、对、幂、指、三)',
    '3. 常用积分：int(1 / (a^2 + x^2) dx) = (1/a) * arctan(x/a) + C',
    '4. int(1 / sqrt(a^2 - x^2) dx) = arcsin(x/a) + C',
    '5. int(tan x dx) = -ln|cos x| + C,  int(cot x dx) = ln|sin x| + C'
]
for ig in integrals:
    pdf.cell(w=0, h=6, text='   ' + ig, new_x='LMARGIN', new_y='NEXT')

pdf.ln(4)
pdf.set_text_color(0, 51, 102)
pdf.set_font('Chinese', size=13)
pdf.cell(w=0, h=8, text='四、期末考试重点题型避坑要点', new_x='LMARGIN', new_y='NEXT')
pdf.set_font('Chinese', size=10)
pdf.set_text_color(30, 30, 30)
tips = [
    '1. 洛必达法则前必须验证是否为 0/0 或 inf/inf 未定式，否则不可滥用；',
    '2. 证明题（中值定理）优先考虑构造辅助函数 F(x)，验证闭区间连续与开区间可导；',
    '3. 二重积分计算切记先画出积分区域草图，合理选择 X 型或 Y 型积分次序，对称性化简可大幅缩短计算时间。'
]
for t in tips:
    pdf.cell(w=0, h=6, text='   * ' + t, new_x='LMARGIN', new_y='NEXT')

pdf.output(os.path.join(out_dir, 'haust_advanced_mathematics.pdf'))
print('Math PDF created.')

# 2. 数据结构与C语言
pdf2 = FPDF()
pdf2.add_page()
pdf2.add_font('Chinese', '', font_path)
pdf2.set_font('Chinese', size=18)
pdf2.cell(w=0, h=12, text='河南科技大学 · 数据结构与算法核心考点与代码模板', new_x='LMARGIN', new_y='NEXT', align='C')
pdf2.set_font('Chinese', size=10)
pdf2.set_text_color(100, 100, 100)
pdf2.cell(w=0, h=8, text='信息工程学院/计算机类专业 · 期末复习核心题型汇总', new_x='LMARGIN', new_y='NEXT', align='C')
pdf2.ln(4)
pdf2.set_draw_color(0, 153, 76)
pdf2.set_line_width(0.5)
pdf2.line(10, pdf2.get_y(), 200, pdf2.get_y())
pdf2.ln(6)

pdf2.set_text_color(0, 102, 51)
pdf2.set_font('Chinese', size=13)
pdf2.cell(w=0, h=8, text='一、经典排序算法复杂度对比', new_x='LMARGIN', new_y='NEXT')
pdf2.set_font('Chinese', size=10)
pdf2.set_text_color(30, 30, 30)
sorts = [
    '1. 快速排序：平均 O(n log n)，最坏 O(n^2)，空间复杂度 O(log n)，不稳定',
    '2. 归并排序：最好/最坏/平均均为 O(n log n)，空间复杂度 O(n)，稳定',
    '3. 堆排序：最好/最坏/平均均为 O(n log n)，空间复杂度 O(1)，不稳定',
    '4. 插入排序：最好 O(n)，最坏 O(n^2)，空间复杂度 O(1)，稳定'
]
for s in sorts:
    pdf2.cell(w=0, h=6, text='   ' + s, new_x='LMARGIN', new_y='NEXT')

pdf2.ln(4)
pdf2.set_text_color(0, 102, 51)
pdf2.set_font('Chinese', size=13)
pdf2.cell(w=0, h=8, text='二、二叉树先序/中序/后序遍历递归模板', new_x='LMARGIN', new_y='NEXT')
pdf2.set_font('Chinese', size=9)
pdf2.set_text_color(40, 40, 40)
code = [
    'void InOrderTraversal(TreeNode* root) {',
    '    if (root == NULL) return;',
    '    InOrderTraversal(root->left);   // 递归遍历左子树',
    '    printf("%d ", root->val);       // 访问根节点',
    '    InOrderTraversal(root->right);  // 递归遍历右子树',
    '}'
]
for c in code:
    pdf2.cell(w=0, h=5, text='   ' + c, new_x='LMARGIN', new_y='NEXT')

pdf2.ln(4)
pdf2.set_text_color(0, 102, 51)
pdf2.set_font('Chinese', size=13)
pdf2.cell(w=0, h=8, text='三、图论最短路径 (Dijkstra) 核心思想', new_x='LMARGIN', new_y='NEXT')
pdf2.set_font('Chinese', size=10)
pdf2.set_text_color(30, 30, 30)
dijk = [
    '1. 适用场景：带非负权值的有向图/无向图单源最短路径求解；',
    '2. 核心状态：dist[] 数组记录源点到各点当前最短距离，visited[] 记录已确定节点；',
    '3. 贪心策略：每次从未访问节点中选取 dist 最小的节点 u，利用 u 的邻接边松弛更新其余节点。'
]
for dk in dijk:
    pdf2.cell(w=0, h=6, text='   * ' + dk, new_x='LMARGIN', new_y='NEXT')

pdf2.output(os.path.join(out_dir, 'haust_c_language_data_structures.pdf'))
print('Data Structures PDF created.')

# 3. 大学物理
pdf3 = FPDF()
pdf3.add_page()
pdf3.add_font('Chinese', '', font_path)
pdf3.set_font('Chinese', size=18)
pdf3.cell(w=0, h=12, text='河南科技大学 · 大学物理（力学与电磁学）考前公式清单', new_x='LMARGIN', new_y='NEXT', align='C')
pdf3.set_font('Chinese', size=10)
pdf3.set_text_color(100, 100, 100)
pdf3.cell(w=0, h=8, text='工科各学院通用 · 考前冲刺重点公式快速背诵版', new_x='LMARGIN', new_y='NEXT', align='C')
pdf3.ln(4)
pdf3.set_draw_color(153, 51, 102)
pdf3.set_line_width(0.5)
pdf3.line(10, pdf3.get_y(), 200, pdf3.get_y())
pdf3.ln(6)

pdf3.set_text_color(102, 0, 51)
pdf3.set_font('Chinese', size=13)
pdf3.cell(w=0, h=8, text='一、经典力学与刚体转动定律', new_x='LMARGIN', new_y='NEXT')
pdf3.set_font('Chinese', size=10)
pdf3.set_text_color(30, 30, 30)
phys1 = [
    '1. 牛顿第二定律：F = dp/dt = m * a',
    '2. 质点动量守恒：合外力为零时，系统总动量保持不变',
    '3. 刚体定轴转动微分方程：M = J * alpha (合外力矩 = 转动惯量 * 角加速度)',
    '4. 刚体定轴转动动能：E_k = (1/2) * J * omega^2'
]
for p in phys1:
    pdf3.cell(w=0, h=6, text='   ' + p, new_x='LMARGIN', new_y='NEXT')

pdf3.ln(4)
pdf3.set_text_color(102, 0, 51)
pdf3.set_font('Chinese', size=13)
pdf3.cell(w=0, h=8, text='二、静电场与稳恒磁场定律', new_x='LMARGIN', new_y='NEXT')
pdf3.set_font('Chinese', size=10)
pdf3.set_text_color(30, 30, 30)
phys2 = [
    '1. 静电场高斯定理：闭合曲面电通量 = 内部包围净电荷 / epsilon_0',
    '2. 静电场环路定理：静电场沿任意闭合路径积分恒为零（保守场性质）',
    '3. 安培环路定理：磁感应强度沿任意闭合回路积分 = mu_0 * 穿过回路电流代数和',
    '4. 法拉第电磁感应定律：感应电动势 epsilon = - d(Phi)/dt'
]
for p in phys2:
    pdf3.cell(w=0, h=6, text='   ' + p, new_x='LMARGIN', new_y='NEXT')

pdf3.output(os.path.join(out_dir, 'haust_college_physics.pdf'))
print('Physics PDF created.')

# 4. 考研英语
pdf4 = FPDF()
pdf4.add_page()
pdf4.add_font('Chinese', '', font_path)
pdf4.set_font('Chinese', size=18)
pdf4.cell(w=0, h=12, text='河南科技大学 · 考研英语真题高频核心词汇与写作模板', new_x='LMARGIN', new_y='NEXT', align='C')
pdf4.set_font('Chinese', size=10)
pdf4.set_text_color(100, 100, 100)
pdf4.cell(w=0, h=8, text='河科大考研学子交流专供 · 经典结构与万能表达', new_x='LMARGIN', new_y='NEXT', align='C')
pdf4.ln(4)
pdf4.set_draw_color(204, 102, 0)
pdf4.set_line_width(0.5)
pdf4.line(10, pdf4.get_y(), 200, pdf4.get_y())
pdf4.ln(6)

pdf4.set_text_color(153, 51, 0)
pdf4.set_font('Chinese', size=13)
pdf4.cell(w=0, h=8, text='一、写作高频精彩连接与论证短语', new_x='LMARGIN', new_y='NEXT')
pdf4.set_font('Chinese', size=10)
pdf4.set_text_color(30, 30, 30)
eng = [
    '1. 引出首句：As is vividly depicted in the picture / chart above...',
    '2. 深度分析：It is widely acknowledged that this phenomenon triggers widespread concern.',
    '3. 原因剖析：Several primary factors account for this noteworthy trend.',
    '4. 建议措施：Effective measures should be implemented to address the situation properly.',
    '5. 总结升华：Only in this way can we achieve a sustainable and promising development.'
]
for eg in eng:
    pdf4.cell(w=0, h=6, text='   ' + eg, new_x='LMARGIN', new_y='NEXT')

pdf4.output(os.path.join(out_dir, 'haust_kaoyan_english.pdf'))
print('English PDF created.')

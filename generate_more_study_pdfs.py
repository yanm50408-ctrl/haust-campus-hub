import os
from fpdf import FPDF

out_dir = r'd:\AIdata\Antigravity\work\haust-campus-hub\public\downloads'
os.makedirs(out_dir, exist_ok=True)
font_path = 'C:/Windows/Fonts/simhei.ttf' if os.path.exists('C:/Windows/Fonts/simhei.ttf') else 'C:/Windows/Fonts/msyh.ttc'

def create_header(pdf, title, subtitle, line_color=(0, 102, 204)):
    pdf.add_page()
    pdf.add_font('Chinese', '', font_path)
    pdf.set_font('Chinese', size=17)
    pdf.cell(w=0, h=12, text=title, new_x='LMARGIN', new_y='NEXT', align='C')
    pdf.set_font('Chinese', size=10)
    pdf.set_text_color(100, 100, 100)
    pdf.cell(w=0, h=8, text=subtitle, new_x='LMARGIN', new_y='NEXT', align='C')
    pdf.ln(3)
    pdf.set_draw_color(*line_color)
    pdf.set_line_width(0.5)
    pdf.line(10, pdf.get_y(), 200, pdf.get_y())
    pdf.ln(5)

# 1. 线性代数与空间解析几何
pdf1 = FPDF()
create_header(pdf1, '河南科技大学 · 线性代数期末核心考点与矩阵公式手册', '数统学院/全校工科经管通识课 · 考前冲刺必备', (0, 102, 204))
pdf1.set_text_color(0, 51, 102)
pdf1.set_font('Chinese', size=13)
pdf1.cell(w=0, h=8, text='一、行列式常用性质与计算技巧', new_x='LMARGIN', new_y='NEXT')
pdf1.set_font('Chinese', size=10)
pdf1.set_text_color(30, 30, 30)
tips1 = [
    '1. 互换行列式的两行(列)，行列式变号；两行(列)成比例，行列式值为 0；',
    '2. |kA| = k^n * |A| (其中 A 为 n 阶方阵)；|AB| = |A| * |B|；|A^T| = |A|；|A^(-1)| = 1 / |A|；',
    '3. 范德蒙德行列式与三对角行列式递推公式在河科大期末大题中常见，熟记按行(列)展开定理。'
]
for t in tips1:
    pdf1.cell(w=0, h=6, text='   ' + t, new_x='LMARGIN', new_y='NEXT')

pdf1.ln(4)
pdf1.set_text_color(0, 51, 102)
pdf1.set_font('Chinese', size=13)
pdf1.cell(w=0, h=8, text='二、矩阵运算与逆矩阵求法', new_x='LMARGIN', new_y='NEXT')
pdf1.set_font('Chinese', size=10)
pdf1.set_text_color(30, 30, 30)
tips2 = [
    '1. 逆矩阵公式：A^(-1) = (1 / |A|) * A* (伴随矩阵)；',
    '2. 初等行变换求逆：构造增广矩阵 (A | E) 经过初等行变换化为 (E | A^(-1))；',
    '3. 伴随矩阵性质：A * A* = A* * A = |A| * E；|A*| = |A|^(n-1)；(kA)* = k^(n-1) * A*。'
]
for t in tips2:
    pdf1.cell(w=0, h=6, text='   ' + t, new_x='LMARGIN', new_y='NEXT')

pdf1.ln(4)
pdf1.set_text_color(0, 51, 102)
pdf1.set_font('Chinese', size=13)
pdf1.cell(w=0, h=8, text='三、向量组线性相关性与线性方程组解的判定', new_x='LMARGIN', new_y='NEXT')
pdf1.set_font('Chinese', size=10)
pdf1.set_text_color(30, 30, 30)
tips3 = [
    '1. 齐次方程组 Ax = 0：r(A) = n 仅有零解；r(A) < n 有非零无穷解，基础解系含 n - r(A) 个解向量；',
    '2. 非齐次方程组 Ax = b：r(A) != r(A|b) 无解；r(A) = r(A|b) = n 唯一解；r(A) = r(A|b) < n 无穷多解；',
    '3. 施密特正交化公式：b1 = a1, b2 = a2 - (a2·b1 / b1·b1) * b1。'
]
for t in tips3:
    pdf1.cell(w=0, h=6, text='   ' + t, new_x='LMARGIN', new_y='NEXT')

pdf1.output(os.path.join(out_dir, 'haust_linear_algebra.pdf'))
print('Linear Algebra PDF created.')

# 2. 概率论与数理统计
pdf2 = FPDF()
create_header(pdf2, '河南科技大学 · 概率论与数理统计高频公式与考点清单', '数学与统计学院教学组 · 期末重点公式汇编', (153, 51, 0))
pdf2.set_text_color(153, 51, 0)
pdf2.set_font('Chinese', size=13)
pdf2.cell(w=0, h=8, text='一、条件概率与三大经典公式', new_x='LMARGIN', new_y='NEXT')
pdf2.set_font('Chinese', size=10)
pdf2.set_text_color(30, 30, 30)
prob1 = [
    '1. 条件概率公式：P(A|B) = P(AB) / P(B)  (P(B) > 0)；乘法公式：P(AB) = P(B)P(A|B)；',
    '2. 全概率公式：P(A) = sum( P(Bi) * P(A|Bi) )，其中 B1,B2...Bn 构成样本空间的一个划分；',
    '3. 贝叶斯公式 (逆概公式)：P(Bj|A) = (P(Bj)P(A|Bj)) / sum( P(Bi)P(A|Bi) )。'
]
for p in prob1:
    pdf2.cell(w=0, h=6, text='   ' + p, new_x='LMARGIN', new_y='NEXT')

pdf2.ln(4)
pdf2.set_text_color(153, 51, 0)
pdf2.set_font('Chinese', size=13)
pdf2.cell(w=0, h=8, text='二、常见随机变量分布与数字特征', new_x='LMARGIN', new_y='NEXT')
pdf2.set_font('Chinese', size=10)
pdf2.set_text_color(30, 30, 30)
prob2 = [
    '1. 0-1分布 B(1, p)：E(X) = p, D(X) = p(1-p)；二项分布 B(n, p)：E(X) = np, D(X) = np(1-p)；',
    '2. 泊松分布 P(lambda)：E(X) = lambda, D(X) = lambda；',
    '3. 均匀分布 U(a, b)：E(X) = (a+b)/2, D(X) = (b-a)^2 / 12；',
    '4. 指数分布 E(lambda)：E(X) = 1/lambda, D(X) = 1/lambda^2 (具备无记忆性)；',
    '5. 正态分布 N(mu, sigma^2)：E(X) = mu, D(X) = sigma^2；标准化公式：Z = (X - mu) / sigma ~ N(0, 1)。'
]
for p in prob2:
    pdf2.cell(w=0, h=6, text='   ' + p, new_x='LMARGIN', new_y='NEXT')

pdf2.output(os.path.join(out_dir, 'haust_probability_and_statistics.pdf'))
print('Probability PDF created.')

# 3. Python 程序设计与大学计算机
pdf3 = FPDF()
create_header(pdf3, '河南科技大学 · Python程序设计期末上机与必考题型速记', '信息工程学院 · 大一通识程序设计必刷代码', (0, 128, 128))
pdf3.set_text_color(0, 102, 102)
pdf3.set_font('Chinese', size=13)
pdf3.cell(w=0, h=8, text='一、高频内置数据结构操作要点', new_x='LMARGIN', new_y='NEXT')
pdf3.set_font('Chinese', size=10)
pdf3.set_text_color(30, 30, 30)
py1 = [
    '1. 列表推导式：[x**2 for x in range(10) if x % 2 == 0] (高效简洁过滤)；',
    '2. 字典核心方法：d.get(key, default), d.items(), d.keys(), d.values()；',
    '3. 集合去重与交并差：s1 & s2 (交集), s1 | s2 (并集), s1 - s2 (差集)；',
    '4. 切片技巧：s[::-1] 字符串/列表快速反转，s[start:end:step]。'
]
for p in py1:
    pdf3.cell(w=0, h=6, text='   ' + p, new_x='LMARGIN', new_y='NEXT')

pdf3.ln(4)
pdf3.set_text_color(0, 102, 102)
pdf3.set_font('Chinese', size=13)
pdf3.cell(w=0, h=8, text='二、文件操作与异常处理规范', new_x='LMARGIN', new_y='NEXT')
pdf3.set_font('Chinese', size=10)
pdf3.set_text_color(30, 30, 30)
py2 = [
    '1. with open(\"data.txt\", \"r\", encoding=\"utf-8\") as f: lines = f.readlines()；',
    '2. 异常捕获模板：try...except ValueError as e...finally (常考文件读写异常处理)；',
    '3. 内置排序函数：sorted(students, key=lambda x: x[\"score\"], reverse=True)。'
]
for p in py2:
    pdf3.cell(w=0, h=6, text='   ' + p, new_x='LMARGIN', new_y='NEXT')

pdf3.output(os.path.join(out_dir, 'haust_python_programming.pdf'))
print('Python PDF created.')

# 4. 工程制图与机械CAD
pdf4 = FPDF()
create_header(pdf4, '河南科技大学 · 工程制图与机械CAD标准件画法规范速查', '机电/车辆/材料/农装学院 · 机械制图考前重点', (128, 0, 128))
pdf4.set_text_color(102, 0, 102)
pdf4.set_font('Chinese', size=13)
pdf4.cell(w=0, h=8, text='一、正投影投影规律与三视图投影关系', new_x='LMARGIN', new_y='NEXT')
pdf4.set_font('Chinese', size=10)
pdf4.set_text_color(30, 30, 30)
cad1 = [
    '1. 三等关系：主、俯视图长对正；主、左视图高平齐；俯、左视图宽相等；',
    '2. 方位对应：主视图反映上下左右；俯视图反映前后左右；左视图反映上下前后（远离主视方向为前）；',
    '3. 剖视图画法：剖切平面通过孔、槽等结构的对称平面，剖面线倾斜 45 度均匀细实线。'
]
for c in cad1:
    pdf4.cell(w=0, h=6, text='   ' + c, new_x='LMARGIN', new_y='NEXT')

pdf4.ln(4)
pdf4.set_text_color(102, 0, 102)
pdf4.set_font('Chinese', size=13)
pdf4.cell(w=0, h=8, text='二、螺纹、齿轮与常用标准件规定画法', new_x='LMARGIN', new_y='NEXT')
pdf4.set_font('Chinese', size=10)
pdf4.set_text_color(30, 30, 30)
cad2 = [
    '1. 外螺纹：大径粗实线，小径细实线(约3/4圈圆弧)，螺纹终止线粗实线；',
    '2. 内螺纹(钻孔与攻丝)：大径细实线，小径粗实线，倒角及螺纹孔底画 120 度锥角；',
    '3. 标准直齿圆柱齿轮：齿顶圆粗实线，分度圆点画线，齿根圆细实线(剖视图中齿根线画粗实线)。'
]
for c in cad2:
    pdf4.cell(w=0, h=6, text='   ' + c, new_x='LMARGIN', new_y='NEXT')

pdf4.output(os.path.join(out_dir, 'haust_engineering_drawing.pdf'))
print('Engineering Drawing PDF created.')

# 5. 马克思主义基本原理
pdf5 = FPDF()
create_header(pdf5, '河南科技大学 · 马克思主义基本原理期末重点简答论述背诵框架', '马克思主义学院 · 全校通识思政必修课速成指南', (204, 0, 0))
pdf5.set_text_color(153, 0, 0)
pdf5.set_font('Chinese', size=13)
pdf5.cell(w=0, h=8, text='一、辩证唯物主义核心原理与方法论', new_x='LMARGIN', new_y='NEXT')
pdf5.set_font('Chinese', size=10)
pdf5.set_text_color(30, 30, 30)
marx1 = [
    '1. 物质与意识辩证关系：物质决定意识，意识对物质具有反作用(主观能动性与客观规律相统一)；',
    '2. 事物的普遍联系与永恒发展：联系的客观性、普遍性、多样性；对立统一规律是唯物辩证法的实质和核心；',
    '3. 矛盾同一性与斗争性：矛盾双方既对立又统一，推动事物发展；普遍性与特殊性辩证关系原理；',
    '4. 实践是认识的基础：实践是认识的来源、发展的动力、检验真理的唯一标准以及认识的目的。'
]
for m in marx1:
    pdf5.cell(w=0, h=6, text='   ' + m, new_x='LMARGIN', new_y='NEXT')

pdf5.ln(4)
pdf5.set_text_color(153, 0, 0)
pdf5.set_font('Chinese', size=13)
pdf5.cell(w=0, h=8, text='二、唯物史观与剩余价值学说高频大题', new_x='LMARGIN', new_y='NEXT')
pdf5.set_font('Chinese', size=10)
pdf5.set_text_color(30, 30, 30)
marx2 = [
    '1. 生产力与生产关系矛盾运动规律：生产力决定生产关系，生产关系反作用于生产力；',
    '2. 经济基础与上层建筑矛盾运动规律：经济基础决定上层建筑，上层建筑反作用于经济基础；',
    '3. 人民群众是历史的创造者：唯物史观群众观点与群众路线；',
    '4. 剩余价值的生产与资本积累：不变资本(c)与可变资本(v)的划分依据，绝对剩余价值与相对剩余价值。'
]
for m in marx2:
    pdf5.cell(w=0, h=6, text='   ' + m, new_x='LMARGIN', new_y='NEXT')

pdf5.output(os.path.join(out_dir, 'haust_marxist_philosophy.pdf'))
print('Marxist Philosophy PDF created.')

# 6. 电路分析基础
pdf6 = FPDF()
create_header(pdf6, '河南科技大学 · 电路分析基础期末重点定律与典型例题解析', '信息工程/电气自动化专业 · 核心基础课通关手册', (0, 102, 153))
pdf6.set_text_color(0, 76, 153)
pdf6.set_font('Chinese', size=13)
pdf6.cell(w=0, h=8, text='一、电阻电路基本定律与分析方法', new_x='LMARGIN', new_y='NEXT')
pdf6.set_font('Chinese', size=10)
pdf6.set_text_color(30, 30, 30)
cir1 = [
    '1. 基尔霍夫电流定律 (KCL)：电路任意节点流入电流代数和恒等于零 sum(i) = 0；',
    '2. 基尔霍夫电压定律 (KVL)：电路任意闭合回路沿绕行方向各支路电压降代数和恒等于零 sum(u) = 0；',
    '3. 节点电压法与回路电流法：列写矩阵方程的标准格式与自电导、互电导正负判定法则；',
    '4. 戴维南与诺顿等效定理：任意含源一端口网络均可等效为独立电压源与电阻串联(开路电压 Uoc + 等效内阻 Req)。'
]
for c in cir1:
    pdf6.cell(w=0, h=6, text='   ' + c, new_x='LMARGIN', new_y='NEXT')

pdf6.ln(4)
pdf6.set_text_color(0, 76, 153)
pdf6.set_font('Chinese', size=13)
pdf6.cell(w=0, h=8, text='二、动态电路一阶时域分析三要素法', new_x='LMARGIN', new_y='NEXT')
pdf6.set_font('Chinese', size=10)
pdf6.set_text_color(30, 30, 30)
cir2 = [
    '1. 换路定则：电容电压不能跃变 u_C(0+) = u_C(0-)，电感电流不能跃变 i_L(0+) = i_L(0-)；',
    '2. 三要素通用公式：f(t) = f(infinity) + [f(0+) - f(infinity)] * e^(-t / tau)；',
    '3. 时间常数 tau：RC 电路 tau = Req * C；RL 电路 tau = L / Req (Req为换路后除源等效电阻)。'
]
for c in cir2:
    pdf6.cell(w=0, h=6, text='   ' + c, new_x='LMARGIN', new_y='NEXT')

pdf6.output(os.path.join(out_dir, 'haust_circuit_analysis.pdf'))
print('Circuit Analysis PDF created.')

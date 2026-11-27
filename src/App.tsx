import { useState } from 'react';
import {
  Home,
  BookOpen,
  Trophy,
  User,
  Shield,
  Plus,
  GraduationCap,
  Megaphone,
} from 'lucide-react';
import type { CampusItem, SectionType } from './types/campus';
import { useCampusStore } from './hooks/useCampusStore';
import { HomeView } from './components/HomeView';
import { SectionExplorer } from './components/SectionExplorer';
import { ItemDetailModal } from './components/ItemDetailModal';
import { PublishModal } from './components/PublishModal';
import { UserCenterView } from './components/UserCenterView';
import { AdminDashboardView } from './components/AdminDashboardView';

type NavTab = 'home' | SectionType | 'user' | 'admin';

export function App() {
  const store = useCampusStore();
  const [activeTab, setActiveTab] = useState<NavTab>(() => {
    if (typeof window !== 'undefined' && window.location.search.includes('admin')) {
      return 'admin';
    }
    return 'home';
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [publishOpen, setPublishOpen] = useState(false);
  const [publishSection, setPublishSection] = useState<SectionType>('study');

  const selectedItem = store.items.find((i) => i.id === selectedItemId) || null;

  const handleSelectItem = (item: CampusItem) => {
    store.incrementView(item.id);
    setSelectedItemId(item.id);
  };

  const handleOpenPublish = (sec: SectionType = 'study') => {
    setPublishSection(sec);
    setPublishOpen(true);
  };

  const navItems: { key: NavTab; label: string; icon: typeof Home }[] = [
    { key: 'home', label: '首页', icon: Home },
    { key: 'study', label: '学习资料', icon: BookOpen },
    { key: 'competition', label: '竞赛项目', icon: Trophy },
    { key: 'official', label: '官网信息', icon: Megaphone },
  ];

  const isAdmin = store.currentUser?.role === 'admin';

  const pendingCount =
    store.items.filter((i) => i.status === 'pending').length +
    store.reports.filter((r) => r.status === 'pending').length;

  return (
    <div className="min-h-screen bg-slate-50 pb-20 sm:pb-8">
      {/* 顶部导航栏（桌面端完整导航 + 移动端精简顶栏） */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-950 text-white shadow-xs">
              <GraduationCap className="h-5 w-5 text-cyan-300" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-sm font-bold tracking-tight text-zinc-950">
                河科汇
                <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
                  HAUST
                </span>
              </div>
              <div className="hidden text-[10px] text-slate-500 sm:block">
                河南科技大学校园综合信息平台
              </div>
            </div>
          </button>

          {/* 桌面端主导航 */}
          <nav className="hidden items-center gap-1 lg:flex">
            {navItems.map((nav) => {
              const Icon = nav.icon;
              const isActive = activeTab === nav.key;
              return (
                <button
                  key={nav.key}
                  type="button"
                  onClick={() => setActiveTab(nav.key)}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-zinc-950 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-zinc-950'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {nav.label}
                </button>
              );
            })}
          </nav>

          {/* 右侧操作区 */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() =>
                handleOpenPublish(
                  activeTab === 'study' ||
                    activeTab === 'competition' ||
                    activeTab === 'job' ||
                    activeTab === 'market' ||
                    activeTab === 'official'
                    ? activeTab
                    : 'study'
                )
              }
              className="hidden shrink-0 items-center gap-1 whitespace-nowrap rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-500 sm:inline-flex"
            >
              <Plus className="h-3.5 w-3.5" />
              投稿发布
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={() => setActiveTab('admin')}
                className={`relative inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
                  activeTab === 'admin'
                    ? 'border-zinc-950 bg-zinc-950 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Shield className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">管理后台</span>
                {pendingCount > 0 && (
                  <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                    {pendingCount}
                  </span>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => setActiveTab('user')}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                activeTab === 'user'
                  ? 'border-zinc-950 bg-zinc-950 text-white'
                  : 'border-slate-200 bg-white text-zinc-900 hover:bg-slate-50'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              <span className="max-w-[64px] truncate">
                {store.currentUser ? store.currentUser.name : '登录'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* 主内容容器 */}
      <main className="mx-auto max-w-6xl px-4 pt-5 sm:px-6">
        {activeTab === 'home' && (
          <HomeView
            items={store.items}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onNavigateSection={(sec) => setActiveTab(sec)}
            favorites={store.favorites}
            onToggleFavorite={store.toggleFavorite}
            onSelectItem={handleSelectItem}
            onOpenPublish={() => handleOpenPublish('study')}
          />
        )}

        {(activeTab === 'study' ||
          activeTab === 'competition' ||
          activeTab === 'job' ||
          activeTab === 'market' ||
          activeTab === 'official') && (
          <SectionExplorer
            key={activeTab}
            section={activeTab}
            items={store.items}
            categories={store.categories}
            favorites={store.favorites}
            onToggleFavorite={store.toggleFavorite}
            onSelectItem={handleSelectItem}
            onOpenPublish={(sec) => handleOpenPublish(sec)}
          />
        )}

        {activeTab === 'user' && (
          <UserCenterView
            currentUser={store.currentUser}
            items={store.items}
            favorites={store.favorites}
            reports={store.reports}
            colleges={store.categories.studyColleges}
            onLoginDemo={store.loginAsDemo}
            onRegisterStudent={store.registerStudent}
            onLogout={store.logout}
            onToggleFavorite={store.toggleFavorite}
            onSelectItem={handleSelectItem}
            onUpdateStatus={store.updateItemStatus}
            onDeleteItem={store.deleteItem}
            onOpenPublish={() => handleOpenPublish('study')}
            onGoAdmin={() => setActiveTab('admin')}
          />
        )}

        {activeTab === 'admin' && (
          <AdminDashboardView
            currentUser={store.currentUser}
            items={store.items}
            reports={store.reports}
            categories={store.categories}
            onLoginAdminWithCode={store.loginAdminWithCode}
            onUpdateStatus={store.updateItemStatus}
            onUpdateExpiry={(id, expiresAt) => store.updateItem(id, { expiresAt })}
            onDeleteItem={store.deleteItem}
            onResolveReport={store.resolveReport}
            onAddCategory={store.addCategoryOption}
            onRemoveCategory={store.removeCategoryOption}
            onResetDemo={store.resetDemoData}
            onSelectItem={handleSelectItem}
          />
        )}
      </main>

      {/* 移动端/平板端底部固定导航栏 */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-slate-200 bg-white/95 py-1.5 backdrop-blur-md lg:hidden">
        {navItems.map((nav) => {
          const Icon = nav.icon;
          const isActive = activeTab === nav.key;
          return (
            <button
              key={nav.key}
              type="button"
              onClick={() => setActiveTab(nav.key)}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-medium ${
                isActive ? 'text-blue-600' : 'text-slate-500'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{nav.label}</span>
            </button>
          );
        })}
      </nav>

      {/* 信息详情弹窗 */}
      <ItemDetailModal
        item={selectedItem}
        isFavorite={selectedItem ? store.favorites.includes(selectedItem.id) : false}
        onClose={() => setSelectedItemId(null)}
        onToggleFavorite={store.toggleFavorite}
        onDownload={store.incrementDownload}
        onSubmitReport={(item, reason, detail) =>
          store.addReport({
            itemId: item.id,
            itemTitle: item.title,
            section: item.section,
            reason,
            detail,
            reporterName: store.currentUser?.name || '热心同学',
          })
        }
      />

      {/* 投稿发布弹窗 */}
      <PublishModal
        isOpen={publishOpen}
        defaultSection={publishSection}
        categories={store.categories}
        currentUser={store.currentUser}
        onClose={() => setPublishOpen(false)}
        onPublish={(newItem) => {
          store.addItem(newItem);
          setActiveTab(newItem.section);
        }}
      />
    </div>
  );
}

export default App;

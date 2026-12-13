import { lazy, Suspense, useState } from 'react';
import { HistoryDrawer } from './components/layout/HistoryDrawer';
import { Navbar } from './components/layout/Navbar';
import { SettingsModal } from './components/layout/SettingsModal';
import { useAppRoute } from './hooks/useAppRoute';
import { useCrisisDashboard } from './hooks/useCrisisDashboard';
import { useIncidentHistory } from './hooks/useIncidentHistory';
import type { GeminiModelId, Language } from './types/crisis';

const DashboardPage = lazy(() => import('./pages/DashboardPage'));

/**
 * Root LIFEBridge AI application shell with lazy-loaded views, settings, and history.
 */
export default function App() {
  const { route, navigate } = useAppRoute();
  const [language, setLanguage] = useState<Language>('en');
  const [selectedModel, setSelectedModel] = useState<GeminiModelId>('gemini-4-hydrogen');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  const history = useIncidentHistory();
  const dashboard = useCrisisDashboard({
    language,
    selectedModel,
    onSaveIncident: history.addIncident,
  });

  const handleLanguageChange = (nextLang: Language) => {
    setLanguage(nextLang);
    if (dashboard.meta?.isDemo) {
      dashboard.runOfflineDemo(nextLang);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#18181B]">
      <Navbar
        route={route}
        onNavigate={navigate}
        language={language}
        onLanguageChange={handleLanguageChange}
        historyCount={history.items.length}
        onOpenHistory={() => setHistoryOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <Suspense
        fallback={
          <main className="mx-auto max-w-7xl px-6 py-16 text-center text-sm text-zinc-600">
            Loading crisis command desk...
          </main>
        }
      >
        <DashboardPage
          language={language}
          onLanguageChange={handleLanguageChange}
          onOpenSettings={() => setSettingsOpen(true)}
          dashboard={dashboard}
        />
      </Suspense>

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        language={language}
        selectedModel={selectedModel}
        onModelChange={setSelectedModel}
        onPreviewOfflineDemo={() => {
          navigate('/dashboard');
          dashboard.runOfflineDemo();
        }}
      />

      <HistoryDrawer
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        language={language}
        items={history.items}
        onSelect={(item) => {
          navigate('/dashboard');
          dashboard.loadHistoryItem(item);
        }}
        onDelete={history.deleteIncident}
        onClearAll={history.clearHistory}
      />
    </div>
  );
}

import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { HistoryDrawer } from './components/layout/HistoryDrawer';
import { Navbar } from './components/layout/Navbar';
import { SettingsModal } from './components/layout/SettingsModal';
import { DEMO_SCENARIOS } from './data/demoScenarios';
import { useCrisisDashboard } from './hooks/useCrisisDashboard';
import { useIncidentHistory } from './hooks/useIncidentHistory';
import { useTheme } from './hooks/useTheme';
import { fetchGeminiHealth } from './services/geminiService';
import type { GeminiModelId, Language } from './types/crisis';
import { getSessionGeminiKey } from './utils/sessionKeyStore';

const DashboardPage = lazy(() => import('./pages/DashboardPage'));

/**
 * Root LIFEBridge AI application shell rendering the Crisis Command Dashboard cleanly.
 */
export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [language, setLanguage] = useState<Language>('en');
  const [selectedModel, setSelectedModel] = useState<GeminiModelId>('gemini-4-hydrogen');
  const [serverKeyConfigured, setServerKeyConfigured] = useState(false);
  const [hasSessionKey, setHasSessionKey] = useState(() => Boolean(getSessionGeminiKey()));
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const handledDemoRef = useRef(false);

  const history = useIncidentHistory();
  const dashboard = useCrisisDashboard({
    language,
    selectedModel,
    onSaveIncident: history.addIncident,
  });

  useEffect(() => {
    void fetchGeminiHealth().then((res) => setServerKeyConfigured(res.serverKeyConfigured));
  }, []);

  useEffect(() => {
    if (handledDemoRef.current) return;
    const demoParam = new URLSearchParams(window.location.search).get('demo');
    if (demoParam === 'flood') {
      handledDemoRef.current = true;
      const floodScenario = DEMO_SCENARIOS[0];
      if (floodScenario) dashboard.selectScenario(floodScenario);
      dashboard.runOfflineDemo();
    }
  }, [dashboard]);

  const handleLanguageChange = (nextLang: Language) => {
    setLanguage(nextLang);
    if (dashboard.meta?.isDemo) {
      dashboard.runOfflineDemo(nextLang);
    }
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F7F8F6] text-[#0F172A] dark:bg-[#070D14] dark:text-[#F8FAFC]">
      <Navbar
        language={language}
        onLanguageChange={handleLanguageChange}
        theme={theme}
        onToggleTheme={toggleTheme}
        historyCount={history.items.length}
        onOpenHistory={() => setHistoryOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <Suspense
        fallback={
          <main className="mx-auto max-w-7xl px-6 py-16 text-center text-sm text-zinc-600 dark:text-slate-300">
            Loading LIFEBridge AI...
          </main>
        }
      >
        <DashboardPage
          language={language}
          onLanguageChange={handleLanguageChange}
          selectedModel={selectedModel}
          serverKeyConfigured={serverKeyConfigured}
          hasSessionKey={hasSessionKey}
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
        serverKeyConfigured={serverKeyConfigured}
        onKeyUpdated={() => setHasSessionKey(Boolean(getSessionGeminiKey()))}
        onPreviewOfflineDemo={() => dashboard.runOfflineDemo()}
      />

      <HistoryDrawer
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        language={language}
        items={history.items}
        onSelect={(item) => dashboard.loadHistoryItem(item)}
        onDelete={history.deleteIncident}
        onClearAll={history.clearHistory}
      />
    </div>
  );
}

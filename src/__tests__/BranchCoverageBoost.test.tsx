import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AnalysisHeader } from '../components/dashboard/AnalysisHeader';
import { HistoryDrawer } from '../components/layout/HistoryDrawer';
import { SettingsModal } from '../components/layout/SettingsModal';
import { BridgeStorySection } from '../components/landing/BridgeStorySection';
import { getDemoSampleAnalysis } from '../data/demoSampleAnalysis';
import { useIncidentHistory } from '../hooks/useIncidentHistory';

function HistoryAndDialogHarness() {
  const history = useIncidentHistory();
  return (
    <div>
      <button type="button" onClick={() => history.clearHistory()}>
        Reset History
      </button>
      <HistoryDrawer
        isOpen
        onClose={vi.fn()}
        language="hi"
        items={history.items}
        onSelect={vi.fn()}
        onDelete={history.deleteIncident}
        onClearAll={history.clearHistory}
      />
      <SettingsModal
        isOpen
        onClose={vi.fn()}
        language="hi"
        selectedModel="gemini-3.8-flash"
        onModelChange={vi.fn()}
        serverKeyConfigured={false}
        onKeyUpdated={vi.fn()}
        onPreviewOfflineDemo={vi.fn()}
      />
    </div>
  );
}

describe('Branch coverage for speech toggle, dialog trap, SVG geometry, and history storage', () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('handles malformed history storage, Hindi dialogs, Tab key trap, and speech toggle', async () => {
    const user = userEvent.setup();
    localStorage.setItem('lifebridge_incident_history_v1', '{bad-json');

    render(
      <div>
        <HistoryAndDialogHarness />
        <AnalysisHeader
          headingRef={{ current: null }}
          analysis={getDemoSampleAnalysis('en')}
          meta={{
            model: 'gemini-4-hydrogen',
            latencyMs: 100,
            cacheHit: false,
            modalitiesUsed: ['text'],
            isDemo: true,
          }}
          language="en"
          onLanguageChange={vi.fn()}
        />
      </div>,
    );

    expect(screen.getByText(/अभी कोई सहेजी गई रिपोर्ट नहीं है/i)).toBeInTheDocument();
    await user.tab();
    await user.tab({ shift: true });
    await user.click(screen.getByRole('button', { name: 'Reset History' }));

    const cancelSpy = vi.spyOn(window.speechSynthesis, 'cancel');
    const readBtn = screen.getByRole('button', { name: /Read Aloud/i });
    await user.click(readBtn);
    await user.click(screen.getByRole('button', { name: /Stop Audio/i }));
    expect(cancelSpy).toHaveBeenCalled();
  });

  it('measures SVG path geometry when getTotalLength and getPointAtLength exist', async () => {
    const proto = SVGElement.prototype as unknown as {
      getTotalLength?: () => number;
      getPointAtLength?: (len: number) => { x: number; y: number };
    };
    const origTotal = proto.getTotalLength;
    const origPoint = proto.getPointAtLength;
    proto.getTotalLength = () => 1200;
    proto.getPointAtLength = (len: number) => ({ x: 100 + len * 0.5, y: 120 });

    render(<BridgeStorySection language="en" />);
    await new Promise((r) => setTimeout(r, 30));
    fireEvent.scroll(window);

    proto.getTotalLength = origTotal;
    proto.getPointAtLength = origPoint;
  });
});

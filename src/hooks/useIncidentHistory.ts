import { useCallback, useState } from 'react';
import type { AnalysisMeta, CrisisAnalysis, IncidentHistoryItem, Language } from '../types/crisis';

const STORAGE_KEY = 'lifebridge_incident_history_v1';
const MAX_HISTORY_ITEMS = 15;

function readStoredHistory(): IncidentHistoryItem[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is IncidentHistoryItem =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as IncidentHistoryItem).id === 'string' &&
        typeof (item as IncidentHistoryItem).analysis === 'object',
    );
  } catch {
    return [];
  }
}

function writeStoredHistory(items: IncidentHistoryItem[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, MAX_HISTORY_ITEMS)));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

/**
 * Manages sanitized incident history in localStorage (no raw media blobs or API keys).
 */
export function useIncidentHistory() {
  const [items, setItems] = useState<IncidentHistoryItem[]>(() => readStoredHistory());

  const addIncident = useCallback(
    (params: {
      inputPreview: string;
      language: Language;
      analysis: CrisisAnalysis;
      meta: AnalysisMeta;
    }): IncidentHistoryItem => {
      const entry: IncidentHistoryItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
        inputPreview: params.inputPreview.trim().slice(0, 140) || params.analysis.incidentTitle,
        language: params.language,
        analysis: params.analysis,
        meta: params.meta,
      };
      setItems((prev) => {
        const next = [entry, ...prev].slice(0, MAX_HISTORY_ITEMS);
        writeStoredHistory(next);
        return next;
      });
      return entry;
    },
    [],
  );

  const deleteIncident = useCallback((id: string) => {
    setItems((prev) => {
      const next = prev.filter((item) => item.id !== id);
      writeStoredHistory(next);
      return next;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setItems([]);
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  return { items, addIncident, deleteIncident, clearHistory };
}

import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { CodeExportView } from './components/CodeExportView';
import { IconLibraryView } from './components/IconLibraryView';
import { RulesEditorView } from './components/RulesEditorView';
import { INITIAL_RULE_GROUPS } from './data/kicadRules';
import { generatePcbIconsPy } from './generators/pysideGenerator';
import {
  CopperFinishId,
  KicadRuleItem,
  RuleCategoryGroup,
  UnitMode,
  WorkspaceTab,
} from './types/pcb';

const STORAGE_KEY = 'copperglyph_state_v1';

interface PersistedState {
  groups: RuleCategoryGroup[];
  finish: CopperFinishId;
  unit: UnitMode;
  selectedRuleId: string;
}

function loadPersistedState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        groups: INITIAL_RULE_GROUPS,
        finish: 'enig',
        unit: 'mm',
        selectedRuleId: 'diff_pairs_routing',
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (!Array.isArray(parsed.groups) || parsed.groups.length === 0) {
      throw new Error('Invalid state');
    }
    return {
      groups: parsed.groups,
      finish: parsed.finish ?? 'enig',
      unit: parsed.unit ?? 'mm',
      selectedRuleId: parsed.selectedRuleId ?? 'diff_pairs_routing',
    };
  } catch {
    return {
      groups: INITIAL_RULE_GROUPS,
      finish: 'enig',
      unit: 'mm',
      selectedRuleId: 'diff_pairs_routing',
    };
  }
}

const NAV_TABS: { id: WorkspaceTab; label: string }[] = [
  { id: 'rules', label: 'Rules Editor' },
  { id: 'icons', label: 'Icon Library' },
  { id: 'pyside', label: 'PySide6 Code' },
  { id: 'kicad', label: 'KiCad Output' },
];

export default function App() {
  const [initial] = useState<PersistedState>(() => loadPersistedState());
  const [tab, setTab] = useState<WorkspaceTab>('rules');
  const [groups, setGroups] = useState<RuleCategoryGroup[]>(initial.groups);
  const [selectedRuleId, setSelectedRuleId] = useState<string>(initial.selectedRuleId);
  const [finish, setFinish] = useState<CopperFinishId>(initial.finish);
  const [unit, setUnit] = useState<UnitMode>(initial.unit);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const payload: PersistedState = { groups, finish, unit, selectedRuleId };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [groups, finish, unit, selectedRuleId]);

  const notify = (msg: string) => {
    setToast(msg);
    window.clearTimeout((window as unknown as { __cgToast?: number }).__cgToast);
    (window as unknown as { __cgToast?: number }).__cgToast = window.setTimeout(() => {
      setToast(null);
    }, 2200);
  };

  const handleUpdateField = (ruleId: string, fieldKey: string, valueMm: number | null) => {
    setGroups((prev) =>
      prev.map((grp) => ({
        ...grp,
        rules: grp.rules.map((rule) => {
          if (rule.id !== ruleId) return rule;
          return {
            ...rule,
            fields: rule.fields.map((f) => (f.key === fieldKey ? { ...f, valueMm } : f)),
            layers: rule.layers.map((l) =>
              fieldKey in l.values ? { ...l, values: { ...l.values, [fieldKey]: valueMm } } : l
            ),
          };
        }),
      }))
    );
  };

  const handleUpdateLayerCell = (
    ruleId: string,
    layerIdx: number,
    fieldKey: string,
    valueMm: number | null
  ) => {
    setGroups((prev) =>
      prev.map((grp) => ({
        ...grp,
        rules: grp.rules.map((rule) => {
          if (rule.id !== ruleId) return rule;
          return {
            ...rule,
            layers: rule.layers.map((layer, idx) =>
              idx === layerIdx
                ? { ...layer, values: { ...layer.values, [fieldKey]: valueMm } }
                : layer
            ),
          };
        }),
      }))
    );
  };

  const handleUpdateRuleMeta = (
    ruleId: string,
    patch: Partial<
      Pick<
        KicadRuleItem,
        'name' | 'comment' | 'conditionQuery' | 'impedanceProfile' | 'useImpedanceProfile'
      >
    >
  ) => {
    setGroups((prev) =>
      prev.map((grp) => ({
        ...grp,
        rules: grp.rules.map((rule) => (rule.id === ruleId ? { ...rule, ...patch } : rule)),
      }))
    );
  };

  const handleResetDefaults = () => {
    setGroups(INITIAL_RULE_GROUPS);
    setSelectedRuleId('diff_pairs_routing');
    notify('Restored default KiCad rule constraints');
  };

  const handleQuickExportPy = () => {
    const content = generatePcbIconsPy(finish);
    const blob = new Blob([content], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pcb_icons.py';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    notify('Downloaded pcb_icons.py');
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#1d1f23] text-[#e6e8ec]">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="flex shrink-0 items-center justify-between gap-8 border-b border-[#3c4049] bg-[#26292e] px-5 py-3 lg:px-6">
        <button
          type="button"
          onClick={() => setTab('rules')}
          className="text-lg font-bold tracking-tight text-[#f3f5f8] whitespace-nowrap shrink-0"
        >
          CopperGlyph
        </button>

        <nav className="flex items-center gap-5 overflow-x-auto sm:gap-7" aria-label="Workspace views">
          {NAV_TABS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative py-1 text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active ? 'text-[#f8d96b]' : 'text-[#b5bcc7] hover:text-[#f3f5f8]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-[13px] h-[2px] transition-opacity ${
                    active ? 'bg-[#e5b93c] opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={handleQuickExportPy}
            className="inline-flex items-center gap-1.5 rounded bg-[#e5b93c] px-4 py-1.5 text-xs font-semibold text-[#17191c] transition-colors hover:bg-[#f0ca55] whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            Export .py
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="min-h-0 flex-1 overflow-hidden">
        {tab === 'rules' && (
          <RulesEditorView
            groups={groups}
            selectedRuleId={selectedRuleId}
            onSelectRule={setSelectedRuleId}
            onUpdateField={handleUpdateField}
            onUpdateLayerCell={handleUpdateLayerCell}
            onUpdateRuleMeta={handleUpdateRuleMeta}
            onResetDefaults={handleResetDefaults}
            onJumpToDru={() => setTab('kicad')}
            finish={finish}
            onChangeFinish={setFinish}
            unit={unit}
            onChangeUnit={setUnit}
          />
        )}

        {tab === 'icons' && (
          <IconLibraryView finish={finish} onChangeFinish={setFinish} onNotify={notify} />
        )}

        {(tab === 'pyside' || tab === 'kicad') && (
          <CodeExportView
            mode={tab}
            groups={groups}
            finish={finish}
            onChangeFinish={setFinish}
            onNotify={notify}
          />
        )}
      </main>

      {/* Subtle transient feedback toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-5 z-50 rounded border border-[#e5b93c]/50 bg-[#26292e] px-3.5 py-2 text-xs font-medium text-[#f8d96b] shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, RotateCcw, Search } from 'lucide-react';
import { formatRuleDimension } from '../data/kicadRules';
import { COPPER_FINISHES } from '../data/pcbIcons';
import { CopperFinishId, KicadRuleItem, RuleCategoryGroup, UnitMode } from '../types/pcb';
import { PcbIconSvg } from './PcbIconSvg';
import { RuleDiagramCanvas } from './RuleDiagramCanvas';

interface RulesEditorViewProps {
  groups: RuleCategoryGroup[];
  selectedRuleId: string;
  onSelectRule: (id: string) => void;
  onUpdateField: (ruleId: string, fieldKey: string, valueMm: number | null) => void;
  onUpdateLayerCell: (ruleId: string, layerIdx: number, fieldKey: string, valueMm: number | null) => void;
  onUpdateRuleMeta: (ruleId: string, patch: Partial<Pick<KicadRuleItem, 'name' | 'comment' | 'conditionQuery' | 'impedanceProfile' | 'useImpedanceProfile'>>) => void;
  onResetDefaults: () => void;
  onJumpToDru: () => void;
  finish: CopperFinishId;
  onChangeFinish: (finish: CopperFinishId) => void;
  unit: UnitMode;
  onChangeUnit: (unit: UnitMode) => void;
}

const QUERY_PRESETS = [
  'All',
  "A.Type == 'Track' && B.Type == 'Pad'",
  "A.inDiffPair('*_P', '*_N')",
  "A.NetClass == 'Power'",
  "A.NetClass == 'HV_PRI' && B.NetClass == 'SELV'",
  "A.Layer == 'Edge.Cuts'",
  "A.Type == 'Via'",
  "A.Hole_Type == 'Oval'",
];

export const RulesEditorView: React.FC<RulesEditorViewProps> = ({
  groups,
  selectedRuleId,
  onSelectRule,
  onUpdateField,
  onUpdateLayerCell,
  onUpdateRuleMeta,
  onResetDefaults,
  onJumpToDru,
  finish,
  onChangeFinish,
  unit,
  onChangeUnit,
}) => {
  const [search, setSearch] = useState('');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const allRules = useMemo(() => groups.flatMap((g) => g.rules), [groups]);
  const selectedRule = useMemo(
    () => allRules.find((r) => r.id === selectedRuleId) ?? allRules[0],
    [allRules, selectedRuleId]
  );

  const filteredGroups = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((g) => ({
        ...g,
        rules: g.rules.filter(
          (r) =>
            r.name.toLowerCase().includes(q) ||
            r.category.toLowerCase().includes(q) ||
            r.comment.toLowerCase().includes(q) ||
            r.kicadConstraint.toLowerCase().includes(q)
        ),
      }))
      .filter((g) => g.rules.length > 0);
  }, [groups, search]);

  const toggleGroup = (id: string) => {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toDisplayNumeric = (valMm: number | null) => {
    if (valMm === null) return '';
    return unit === 'mil' ? Number((valMm / 0.0254).toFixed(1)) : Number(valMm.toFixed(3));
  };

  const fromDisplayNumeric = (raw: string): number | null => {
    if (raw.trim() === '') return null;
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 0) return null;
    return unit === 'mil' ? n * 0.0254 : n;
  };

  const tableFields = selectedRule.fields.filter((f) => f.key !== 'maxUncoupled');

  return (
    <div className="flex h-full min-h-0 flex-col lg:flex-row">
      {/* Left Rule Tree Sidebar (Altium QTreeWidget equivalent) */}
      <aside className="flex w-full shrink-0 flex-col border-b border-[#3c4049] bg-[#23262b] lg:w-[272px] lg:border-b-0 lg:border-r">
        <div className="border-b border-[#31353d] p-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#858d99]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search rules..."
              className="w-full rounded border border-[#3c4049] bg-[#1a1c20] py-1.5 pl-8 pr-2.5 text-xs text-[#e6e8ec] placeholder-[#7c8490] outline-none transition-colors focus:border-[#e5b93c]"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-1.5 py-2">
          {filteredGroups.length === 0 ? (
            <div className="px-3 py-6 text-center text-xs text-[#9aa1ad]">
              No rules match "{search}".
            </div>
          ) : (
            filteredGroups.map((group) => {
              const isCollapsed = Boolean(collapsed[group.id]) && !search;
              return (
                <div key={group.id} className="mb-1">
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-[13px] font-medium text-[#d8dce3] transition-colors hover:bg-[#2d3138]"
                  >
                    {isCollapsed ? (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#858d99]" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#858d99]" />
                    )}
                    <PcbIconSvg icon={group.icon} size={18} finish={finish} className="shrink-0" />
                    <span className="truncate">{group.label}</span>
                  </button>

                  {!isCollapsed && (
                    <div className="mt-0.5 space-y-0.5 pl-5">
                      {group.rules.map((rule) => {
                        const active = rule.id === selectedRule.id;
                        return (
                          <button
                            key={rule.id}
                            type="button"
                            onClick={() => onSelectRule(rule.id)}
                            className={`flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left text-[12.5px] transition-colors ${
                              active
                                ? 'bg-[#363b45] text-[#f5f7fa] ring-1 ring-inset ring-[#e5b93c]/50'
                                : 'text-[#b5bcc7] hover:bg-[#2b2f36] hover:text-[#e6e8ec]'
                            }`}
                          >
                            <PcbIconSvg icon={rule.icon} size={17} finish={finish} className="shrink-0" />
                            <span className="truncate">{rule.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Subtle toolbar at bottom of sidebar for Finish & Units */}
        <div className="flex flex-col gap-2.5 border-t border-[#31353d] bg-[#1f2226] p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-[#9aa1ad]">Copper Finish</span>
            <select
              value={finish}
              onChange={(e) => onChangeFinish(e.target.value as CopperFinishId)}
              aria-label="Copper surface finish"
              className="rounded border border-[#3c4049] bg-[#181a1e] px-2 py-1 text-[11.5px] text-[#e6e8ec] outline-none focus:border-[#e5b93c]"
            >
              {Object.values(COPPER_FINISHES).map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-[#9aa1ad]">Units</span>
            <div className="inline-flex rounded border border-[#3c4049] bg-[#181a1e] p-0.5">
              {(['mm', 'mil'] as UnitMode[]).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => onChangeUnit(u)}
                  className={`rounded-sm px-2.5 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    unit === u ? 'bg-[#e5b93c] text-[#17191c]' : 'text-[#9aa1ad] hover:text-[#e6e8ec]'
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Inspector Area */}
      <section className="flex min-w-0 flex-1 flex-col overflow-y-auto bg-[#1d1f23] p-4 lg:p-6">
        <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-5">
          {/* Top Metadata Row matching screenshot */}
          <div className="grid grid-cols-1 gap-3 border-b border-[#31353d] pb-4 md:grid-cols-12 md:items-end">
            <div className="md:col-span-4">
              <label className="mb-1 block text-xs font-medium text-[#9aa1ad]">Name</label>
              <input
                type="text"
                value={selectedRule.name}
                onChange={(e) => onUpdateRuleMeta(selectedRule.id, { name: e.target.value })}
                className="w-full rounded border border-[#3c4049] bg-[#26292e] px-2.5 py-1.5 font-mono text-[12.5px] text-[#f0f2f5] outline-none focus:border-[#e5b93c]"
              />
            </div>
            <div className="md:col-span-5">
              <label className="mb-1 block text-xs font-medium text-[#9aa1ad]">Comment</label>
              <input
                type="text"
                value={selectedRule.comment}
                onChange={(e) => onUpdateRuleMeta(selectedRule.id, { comment: e.target.value })}
                className="w-full rounded border border-[#3c4049] bg-[#26292e] px-2.5 py-1.5 text-[12.5px] text-[#d8dce3] outline-none focus:border-[#e5b93c]"
              />
            </div>
            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[#9aa1ad]">Rule ID</label>
              <div className="rounded border border-[#31353d] bg-[#22252a] px-2.5 py-1.5 font-mono text-[12px] text-[#9aa1ad] tabular-nums">
                {selectedRule.uniqueId}
              </div>
            </div>
            <div className="md:col-span-1">
              <button
                type="button"
                onClick={onJumpToDru}
                className="w-full rounded border border-[#3c4049] bg-[#2a2e35] px-2.5 py-1.5 text-xs font-medium text-[#e6e8ec] transition-colors hover:border-[#e5b93c] hover:text-[#f8d96b] whitespace-nowrap"
              >
                .dru
              </button>
            </div>
          </div>

          {/* Where The Object Matches */}
          <div>
            <div className="mb-2 flex items-center justify-between gap-4">
              <h2 className="text-[13px] font-semibold text-[#e6e8ec]">Where The Object Matches</h2>
              <span className="text-xs text-[#9aa1ad]">
                {selectedRule.category} · {selectedRule.kicadConstraint}
              </span>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={selectedRule.conditionQuery}
                onChange={(e) => onUpdateRuleMeta(selectedRule.id, { conditionQuery: e.target.value })}
                className="flex-1 rounded border border-[#3c4049] bg-[#26292e] px-3 py-1.5 font-mono text-xs text-[#e6e8ec] outline-none focus:border-[#e5b93c]"
              />
              <select
                aria-label="KiCad query presets"
                value=""
                onChange={(e) => {
                  if (e.target.value) {
                    onUpdateRuleMeta(selectedRule.id, { conditionQuery: e.target.value });
                  }
                }}
                className="rounded border border-[#3c4049] bg-[#26292e] px-2.5 py-1.5 text-xs text-[#d0d5dd] outline-none focus:border-[#e5b93c]"
              >
                <option value="">Insert preset...</option>
                {QUERY_PRESETS.map((q) => (
                  <option key={q} value={q}>
                    {q}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Live Constraints Visual Diagram */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[13px] font-semibold text-[#e6e8ec]">Constraints</h2>
              <div className="flex items-center gap-3 text-xs text-[#9aa1ad]">
                <span>{selectedRule.appliesAllLayers ? 'Values shown apply to copper stackup' : 'Layer-specific rules'}</span>
                {selectedRule.useImpedanceProfile !== undefined && (
                  <label className="flex items-center gap-1.5 text-[#d8dce3]">
                    <input
                      type="checkbox"
                      checked={selectedRule.useImpedanceProfile}
                      onChange={(e) => onUpdateRuleMeta(selectedRule.id, { useImpedanceProfile: e.target.checked })}
                      className="accent-[#e5b93c]"
                    />
                    <span>Impedance {selectedRule.impedanceProfile ?? 'D90 (2)'}</span>
                  </label>
                )}
              </div>
            </div>

            <RuleDiagramCanvas rule={selectedRule} finish={finish} unit={unit} />

            {/* Editable Numeric Controls Strip */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {selectedRule.fields.map((field) => (
                <div key={field.key} className="rounded border border-[#31353d] bg-[#24272c] px-3 py-2">
                  <label className="mb-1 flex items-center justify-between text-[11px] font-medium text-[#9aa1ad]">
                    <span className="truncate">{field.label}</span>
                    <span className="font-mono text-[#7c8490]">{unit}</span>
                  </label>
                  <input
                    type="number"
                    step={unit === 'mil' ? 0.5 : field.stepMm ?? 0.01}
                    min={0}
                    value={toDisplayNumeric(field.valueMm)}
                    placeholder="N/A"
                    onChange={(e) => onUpdateField(selectedRule.id, field.key, fromDisplayNumeric(e.target.value))}
                    className="w-full rounded border border-[#3c4049] bg-[#1a1c20] px-2 py-1 font-mono text-[12.5px] text-[#8ec5ff] tabular-nums outline-none focus:border-[#e5b93c]"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Layer Matrix Table (matching Altium bottom layer table) */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <h2 className="text-[13px] font-semibold text-[#e6e8ec]">Layer Overrides</h2>
              <button
                type="button"
                onClick={onResetDefaults}
                className="inline-flex items-center gap-1.5 rounded border border-[#3c4049] bg-[#26292e] px-2.5 py-1 text-xs font-medium text-[#c5cbd5] transition-colors hover:border-[#e5b93c] hover:text-[#f8d96b] whitespace-nowrap"
              >
                <RotateCcw className="h-3 w-3" />
                Reset defaults
              </button>
            </div>

            <div className="overflow-x-auto rounded border border-[#3c4049] bg-[#22252a]">
              <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#3c4049] bg-[#2a2e35] text-[#c5cbd5]">
                    {tableFields.map((f) => (
                      <th key={f.key} className="px-3 py-2 font-medium whitespace-nowrap">
                        {f.label}
                      </th>
                    ))}
                    <th className="px-3 py-2 font-medium whitespace-nowrap">Layer Name</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#31353d]">
                  {selectedRule.layers.map((layer, idx) => (
                    <tr key={layer.kicadLayer} className="transition-colors hover:bg-[#2a2e34]">
                      {tableFields.map((f) => (
                        <td key={f.key} className="px-3 py-2">
                          <input
                            type="number"
                            step={unit === 'mil' ? 0.5 : f.stepMm ?? 0.01}
                            min={0}
                            aria-label={`${layer.layerName} ${f.label}`}
                            value={toDisplayNumeric(layer.values[f.key] ?? null)}
                            onChange={(e) => onUpdateLayerCell(selectedRule.id, idx, f.key, fromDisplayNumeric(e.target.value))}
                            className="w-24 rounded border border-transparent bg-transparent px-1.5 py-0.5 font-mono text-xs text-[#e6e8ec] tabular-nums outline-none transition-colors hover:border-[#3c4049] focus:border-[#e5b93c] focus:bg-[#1a1c20]"
                          />
                        </td>
                      ))}
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2 whitespace-nowrap">
                          <span
                            className="inline-block h-3.5 w-3.5 shrink-0 rounded-[2px] border border-black/40"
                            style={{ backgroundColor: layer.color }}
                            aria-hidden="true"
                          />
                          <span className="font-medium text-[#e6e8ec]">{layer.layerName}</span>
                          <span className="font-mono text-[11px] text-[#858d99]">{layer.kicadLayer}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[11.5px] text-[#858d99]">
              Active preview summary: {selectedRule.name} ({selectedRule.layers.length} stackup entries,{' '}
              {formatRuleDimension(selectedRule.fields[0]?.valueMm ?? null, unit)} primary constraint).
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

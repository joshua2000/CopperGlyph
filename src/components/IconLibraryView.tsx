import React, { useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, Search } from 'lucide-react';
import { COPPER_FINISHES, ICON_CATEGORIES, PCB_ICONS } from '../data/pcbIcons';
import { generateSingleIconSnippet } from '../generators/pysideGenerator';
import { CopperFinishId, PcbIconCategory, PcbIconId, PreviewBackdropId } from '../types/pcb';
import { PcbIconSvg } from './PcbIconSvg';

interface IconLibraryViewProps {
  finish: CopperFinishId;
  onChangeFinish: (finish: CopperFinishId) => void;
  onNotify: (msg: string) => void;
}

const BACKDROP_CLASSES: Record<PreviewBackdropId, { label: string; cls: string; cardText: string }> = {
  cad: { label: 'CAD Slate', cls: 'cad-grid-bg', cardText: 'text-[#e6e8ec]' },
  mask: { label: 'Solder Mask', cls: 'pcb-mask-bg', cardText: 'text-[#eef7f2]' },
  light: { label: 'Light GUI', cls: 'light-gui-bg', cardText: 'text-[#1f242c]' },
};

export const IconLibraryView: React.FC<IconLibraryViewProps> = ({ finish, onChangeFinish, onNotify }) => {
  const [category, setCategory] = useState<PcbIconCategory | 'all'>('all');
  const [search, setSearch] = useState('');
  const [tileSize, setTileSize] = useState<number>(48);
  const [backdrop, setBackdrop] = useState<PreviewBackdropId>('cad');
  const [selectedId, setSelectedId] = useState<PcbIconId>('diff_pair');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const previewSvgWrapRef = useRef<HTMLDivElement>(null);

  const filteredIcons = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PCB_ICONS.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.kicadObject.toLowerCase().includes(q)
      );
    });
  }, [category, search]);

  const selectedIcon = useMemo(
    () => PCB_ICONS.find((i) => i.id === selectedId) ?? PCB_ICONS[0],
    [selectedId]
  );

  const pySnippet = useMemo(
    () => generateSingleIconSnippet(selectedIcon, finish),
    [selectedIcon, finish]
  );

  const getRealSvgMarkup = (): string => {
    const svgEl = previewSvgWrapRef.current?.querySelector('svg');
    if (!svgEl) return '';
    const clone = svgEl.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('width', '64');
    clone.setAttribute('height', '64');
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    return `<?xml version="1.0" encoding="UTF-8"?>\n${clone.outerHTML}`;
  };

  const handleCopy = async (key: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      onNotify(`Copied ${label}`);
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      onNotify('Clipboard unavailable in this browser context');
    }
  };

  const handleDownloadSvg = () => {
    const svgText = getRealSvgMarkup();
    if (!svgText) return;
    const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedIcon.id}_${finish}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onNotify(`Downloaded ${selectedIcon.id}_${finish}.svg`);
  };

  const bgSpec = BACKDROP_CLASSES[backdrop];

  return (
    <div className="flex h-full min-h-0 flex-col lg:flex-row">
      {/* Main Catalog Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[#1d1f23]">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-[#3c4049] bg-[#23262b] px-4 py-3 lg:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Category filter tabs */}
            <div className="flex flex-wrap items-center gap-1 rounded border border-[#31353d] bg-[#1a1c20] p-0.5">
              {ICON_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`rounded-sm px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    category === cat.id
                      ? 'bg-[#363b45] text-[#f8d96b]'
                      : 'text-[#9aa1ad] hover:text-[#e6e8ec]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Search */}
            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#858d99]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter icons..."
                className="w-full rounded border border-[#3c4049] bg-[#1a1c20] py-1.5 pl-8 pr-2.5 text-xs text-[#e6e8ec] placeholder-[#7c8490] outline-none focus:border-[#e5b93c]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#9aa1ad]">
            <span>
              {filteredIcons.length} objects · {COPPER_FINISHES[finish].label}
            </span>
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2">
                <span>Finish</span>
                <select
                  value={finish}
                  onChange={(e) => onChangeFinish(e.target.value as CopperFinishId)}
                  className="rounded border border-[#3c4049] bg-[#1a1c20] px-2 py-1 text-xs text-[#e6e8ec] outline-none focus:border-[#e5b93c]"
                >
                  {Object.values(COPPER_FINISHES).map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex items-center gap-2">
                <span>Size</span>
                <select
                  value={tileSize}
                  onChange={(e) => setTileSize(Number(e.target.value))}
                  className="rounded border border-[#3c4049] bg-[#1a1c20] px-2 py-1 font-mono text-xs text-[#e6e8ec] tabular-nums outline-none focus:border-[#e5b93c]"
                >
                  {[24, 32, 48, 64].map((sz) => (
                    <option key={sz} value={sz}>
                      {sz}px
                    </option>
                  ))}
                </select>
              </label>

              <div className="inline-flex rounded border border-[#31353d] bg-[#1a1c20] p-0.5">
                {(Object.keys(BACKDROP_CLASSES) as PreviewBackdropId[]).map((bd) => (
                  <button
                    key={bd}
                    type="button"
                    onClick={() => setBackdrop(bd)}
                    className={`rounded-sm px-2 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                      backdrop === bd ? 'bg-[#363b45] text-[#f8d96b]' : 'text-[#9aa1ad] hover:text-[#e6e8ec]'
                    }`}
                  >
                    {BACKDROP_CLASSES[bd].label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Icon Grid */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-6">
          {filteredIcons.length === 0 ? (
            <div className="flex h-48 items-center justify-center rounded border border-[#31353d] bg-[#23262b] text-sm text-[#9aa1ad]">
              No PCB icons match your current filter.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
              {filteredIcons.map((item) => {
                const active = item.id === selectedIcon.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`group flex flex-col items-center gap-3 rounded-md border p-4 text-center transition-colors ${
                      active
                        ? 'border-[#e5b93c] bg-[#2a2e35]'
                        : 'border-[#31353d] bg-[#23262b] hover:border-[#4b515c] hover:bg-[#282c32]'
                    }`}
                  >
                    <div
                      className={`${bgSpec.cls} flex h-20 w-full items-center justify-center rounded border ${
                        backdrop === 'light' ? 'border-black/10' : 'border-white/5'
                      }`}
                    >
                      <PcbIconSvg icon={item.id} size={tileSize} finish={finish} />
                    </div>
                    <div className="w-full">
                      <div className="truncate text-[12.5px] font-medium text-[#e6e8ec]">{item.name}</div>
                      <div className="mt-0.5 truncate font-mono text-[10.5px] text-[#858d99]">{item.id}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right Inspection Drawer */}
      <aside className="flex w-full shrink-0 flex-col overflow-y-auto border-t border-[#3c4049] bg-[#23262b] p-5 lg:w-[340px] lg:border-l lg:border-t-0">
        <div
          ref={previewSvgWrapRef}
          className={`${bgSpec.cls} flex h-44 w-full items-center justify-center rounded-md border border-[#3c4049]`}
        >
          <PcbIconSvg icon={selectedIcon.id} size={112} finish={finish} title={selectedIcon.name} />
        </div>

        <div className="mt-4 border-b border-[#31353d] pb-4">
          <h2 className="text-base font-semibold text-[#f3f5f8]">{selectedIcon.name}</h2>
          <p className="mt-1 text-xs leading-relaxed text-[#a6adb9]">{selectedIcon.summary}</p>
          <div className="mt-3 flex flex-wrap gap-x-2 gap-y-1 text-[11.5px] text-[#9aa1ad]">
            <span>{selectedIcon.layers}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">min {selectedIcon.recommendedMinPx}px</span>
          </div>
        </div>

        {/* True-size legibility strip */}
        <div className="border-b border-[#31353d] py-4">
          <div className="mb-2.5 text-xs font-medium text-[#c5cbd5]">Scale Verification Strip</div>
          <div className={`${bgSpec.cls} flex items-end justify-between rounded border border-[#31353d] px-3 py-3`}>
            {[16, 20, 24, 32, 48].map((sz) => (
              <div key={sz} className="flex flex-col items-center gap-1.5">
                <PcbIconSvg icon={selectedIcon.id} size={sz} finish={finish} />
                <span className={`font-mono text-[10px] tabular-nums ${backdrop === 'light' ? 'text-[#394150]' : 'text-[#9aa1ad]'}`}>
                  {sz}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 py-4">
          <button
            type="button"
            onClick={handleDownloadSvg}
            className="flex flex-1 items-center justify-center gap-1.5 rounded bg-[#e5b93c] px-3 py-2 text-xs font-semibold text-[#17191c] transition-colors hover:bg-[#f0ca55] whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Save .svg
          </button>
          <button
            type="button"
            onClick={() => handleCopy('svg', getRealSvgMarkup(), `${selectedIcon.id}.svg`)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded border border-[#3c4049] bg-[#2a2e35] px-3 py-2 text-xs font-medium text-[#e6e8ec] transition-colors hover:border-[#e5b93c] whitespace-nowrap"
          >
            {copiedKey === 'svg' ? <Check className="h-3.5 w-3.5 text-[#59b583]" /> : <Copy className="h-3.5 w-3.5" />}
            Copy SVG
          </button>
        </div>

        {/* PySide6 Usage Snippet */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#c5cbd5]">PySide6 Usage</span>
            <button
              type="button"
              onClick={() => handleCopy('py', pySnippet, 'PySide6 snippet')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#e5b93c] hover:text-[#f8d96b]"
            >
              {copiedKey === 'py' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              Copy Python
            </button>
          </div>
          <pre className="overflow-x-auto rounded border border-[#31353d] bg-[#181a1e] p-3 font-mono text-[11px] leading-relaxed text-[#cfd6e2]">
            <code>{pySnippet}</code>
          </pre>
        </div>
      </aside>
    </div>
  );
};

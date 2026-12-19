import React, { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { COPPER_FINISHES } from '../data/pcbIcons';
import { generateKicadDru, generatePcbIconsPy, generateRulesEditorPy } from '../generators/pysideGenerator';
import { CopperFinishId, RuleCategoryGroup } from '../types/pcb';

interface CodeExportViewProps {
  mode: 'pyside' | 'kicad';
  groups: RuleCategoryGroup[];
  finish: CopperFinishId;
  onChangeFinish: (finish: CopperFinishId) => void;
  onNotify: (msg: string) => void;
}

export const CodeExportView: React.FC<CodeExportViewProps> = ({
  mode,
  groups,
  finish,
  onChangeFinish,
  onNotify,
}) => {
  const [pyFile, setPyFile] = useState<'icons' | 'editor'>('icons');
  const [copied, setCopied] = useState(false);

  const code = useMemo(() => {
    if (mode === 'kicad') {
      return generateKicadDru(groups);
    }
    return pyFile === 'icons' ? generatePcbIconsPy(finish) : generateRulesEditorPy(groups, finish);
  }, [mode, pyFile, groups, finish]);

  const filename =
    mode === 'kicad'
      ? 'project_rules.kicad_dru'
      : pyFile === 'icons'
        ? 'pcb_icons.py'
        : 'kicad_rules_editor.py';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      onNotify(`Copied ${filename}`);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      onNotify('Clipboard unavailable in this browser context');
    }
  };

  const handleDownload = (targetName: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = targetName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onNotify(`Downloaded ${targetName}`);
  };

  const linesCount = code.split('\n').length;

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#1d1f23] p-4 lg:p-6">
      <div className="mx-auto flex h-full min-h-0 w-full max-w-[1160px] flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3c4049] pb-3">
          <div className="flex flex-wrap items-center gap-3">
            {mode === 'pyside' ? (
              <div className="inline-flex rounded border border-[#3c4049] bg-[#23262b] p-0.5">
                <button
                  type="button"
                  onClick={() => setPyFile('icons')}
                  className={`rounded-sm px-3 py-1.5 font-mono text-xs font-medium transition-colors whitespace-nowrap ${
                    pyFile === 'icons' ? 'bg-[#363b45] text-[#f8d96b]' : 'text-[#9aa1ad] hover:text-[#e6e8ec]'
                  }`}
                >
                  pcb_icons.py
                </button>
                <button
                  type="button"
                  onClick={() => setPyFile('editor')}
                  className={`rounded-sm px-3 py-1.5 font-mono text-xs font-medium transition-colors whitespace-nowrap ${
                    pyFile === 'editor' ? 'bg-[#363b45] text-[#f8d96b]' : 'text-[#9aa1ad] hover:text-[#e6e8ec]'
                  }`}
                >
                  kicad_rules_editor.py
                </button>
              </div>
            ) : (
              <div>
                <h2 className="text-sm font-semibold text-[#f3f5f8]">project_rules.kicad_dru</h2>
                <p className="text-xs text-[#9aa1ad]">
                  Drop directly into your KiCad 8/9 project folder next to your `.kicad_pcb` board file.
                </p>
              </div>
            )}

            <span className="text-xs text-[#858d99] tabular-nums">{linesCount} lines</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {mode === 'pyside' && (
              <select
                value={finish}
                aria-label="Default Python icon finish"
                onChange={(e) => onChangeFinish(e.target.value as CopperFinishId)}
                className="rounded border border-[#3c4049] bg-[#26292e] px-2.5 py-1.5 text-xs text-[#e6e8ec] outline-none focus:border-[#e5b93c]"
              >
                {Object.values(COPPER_FINISHES).map((f) => (
                  <option key={f.id} value={f.id}>
                    Default: {f.label}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded border border-[#3c4049] bg-[#2a2e35] px-3 py-1.5 text-xs font-medium text-[#e6e8ec] transition-colors hover:border-[#e5b93c] whitespace-nowrap"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#59b583]" /> : <Copy className="h-3.5 w-3.5" />}
              Copy
            </button>

            <button
              type="button"
              onClick={() => handleDownload(filename, code)}
              className="inline-flex items-center gap-1.5 rounded bg-[#e5b93c] px-3.5 py-1.5 text-xs font-semibold text-[#17191c] transition-colors hover:bg-[#f0ca55] whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              Download {filename}
            </button>

            {mode === 'pyside' && (
              <button
                type="button"
                onClick={() => {
                  handleDownload('pcb_icons.py', generatePcbIconsPy(finish));
                  window.setTimeout(() => handleDownload('kicad_rules_editor.py', generateRulesEditorPy(groups, finish)), 180);
                }}
                className="inline-flex items-center gap-1.5 rounded border border-[#3c4049] bg-[#26292e] px-3 py-1.5 text-xs font-medium text-[#d8dce3] transition-colors hover:border-[#e5b93c] whitespace-nowrap"
              >
                Download both
              </button>
            )}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-auto rounded-md border border-[#3c4049] bg-[#16181c]">
          <pre className="p-4 font-mono text-[12px] leading-[1.6] text-[#d5dce6]">
            <code>{code}</code>
          </pre>
        </div>

        {mode === 'pyside' ? (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#9aa1ad]">
            <span>
              Quick start: <code className="rounded bg-[#26292e] px-1.5 py-0.5 font-mono text-[#e6e8ec]">pip install PySide6</code> then{' '}
              <code className="rounded bg-[#26292e] px-1.5 py-0.5 font-mono text-[#e6e8ec]">python kicad_rules_editor.py</code>
            </span>
            <span>Place both files in the same directory · No external SVG or PNG assets needed</span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#9aa1ad]">
            <span>Every rule edit in the Rules Editor tab updates this `.kicad_dru` file instantaneously.</span>
            <span>Compatible with KiCad 8 & KiCad 9 Custom Rules</span>
          </div>
        )}
      </div>
    </div>
  );
};

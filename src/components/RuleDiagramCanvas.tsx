import React, { useId } from 'react';
import { formatRuleDimension } from '../data/kicadRules';
import { COPPER_FINISHES } from '../data/pcbIcons';
import { CopperFinishId, KicadRuleItem, UnitMode } from '../types/pcb';

interface RuleDiagramCanvasProps {
  rule: KicadRuleItem;
  finish: CopperFinishId;
  unit: UnitMode;
}

function getVal(rule: KicadRuleItem, key: string, fallback: number): number {
  const f = rule.fields.find((item) => item.key === key);
  return f && f.valueMm !== null ? f.valueMm : fallback;
}

function arrowHeadDefs(id: string, stroke: string) {
  return (
    <>
      <marker
        id={`${id}-arr`}
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="5.5"
        markerHeight="5.5"
        orient="auto-start-reverse"
      >
        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={stroke} />
      </marker>
    </>
  );
}

export const RuleDiagramCanvas: React.FC<RuleDiagramCanvasProps> = ({ rule, finish, unit }) => {
  const rid = useId().replace(/[:]/g, '');
  const p = COPPER_FINISHES[finish];
  const cuGrad = `url(#${rid}-cu)`;
  const padGrad = `url(#${rid}-pad)`;
  const boreGrad = `url(#${rid}-bore)`;
  const secGrad = `url(#${rid}-sec)`;
  const witness = '#c9d0db';
  const calloutBlue = '#8ec5ff';

  const renderDiagram = () => {
    switch (rule.diagram) {
      case 'diffpair': {
        const minGap = getVal(rule, 'minGap', 0.2);
        const prefGap = getVal(rule, 'prefGap', 0.2);
        const maxGap = getVal(rule, 'maxGap', 0.2);
        const minWidth = getVal(rule, 'minWidth', 0.204);
        const prefWidth = getVal(rule, 'prefWidth', 0.204);
        const maxWidth = getVal(rule, 'maxWidth', 0.204);
        const uncoupled = getVal(rule, 'maxUncoupled', 12.7);

        // Visually scale trace width & separation within safe drafting bounds
        const wMin = Math.max(5.5, Math.min(13, minWidth * 36));
        const wPref = Math.max(6.5, Math.min(15, prefWidth * 40));
        const wMax = Math.max(8, Math.min(17, maxWidth * 44));
        const gapMin = Math.max(10, Math.min(28, 12 + (minGap - 0.1) * 34));
        const gapPref = Math.max(14, Math.min(34, 15 + (prefGap - 0.1) * 34));
        const gapMax = Math.max(16, Math.min(38, 18 + (maxGap - 0.1) * 34));
        const midY = 104;

        const yTop1 = midY - gapMin / 2 - wMin / 2;
        const yBot1 = midY + gapMin / 2 + wMin / 2;
        const yTop2 = midY - gapPref / 2 - wPref / 2;
        const yBot2 = midY + gapPref / 2 + wPref / 2;
        const yTop3 = midY - gapMax / 2 - wMax / 2;
        const yBot3 = midY + gapMax / 2 + wMax / 2;

        return (
          <g>
            {/* Header readouts matching the Altium editor layout */}
            <text x="242" y="24" textAnchor="middle" fill={witness} fontSize="11" fontWeight="500">Min Width</text>
            <text x="242" y="40" textAnchor="middle" fill={calloutBlue} fontSize="11" className="font-mono tabular-nums">
              {formatRuleDimension(rule.fields.find((f) => f.key === 'minWidth')?.valueMm ?? null, unit)}
            </text>
            <text x="322" y="24" textAnchor="middle" fill={witness} fontSize="11" fontWeight="500">Min Gap</text>
            <text x="322" y="40" textAnchor="middle" fill={calloutBlue} fontSize="11" className="font-mono tabular-nums">
              {formatRuleDimension(minGap, unit)}
            </text>

            <text x="434" y="24" textAnchor="middle" fill={witness} fontSize="11" fontWeight="500">Preferred Width</text>
            <text x="434" y="40" textAnchor="middle" fill={calloutBlue} fontSize="11" className="font-mono tabular-nums">
              {formatRuleDimension(rule.fields.find((f) => f.key === 'prefWidth')?.valueMm ?? null, unit)}
            </text>
            <text x="530" y="24" textAnchor="middle" fill={witness} fontSize="11" fontWeight="500">Preferred Gap</text>
            <text x="530" y="40" textAnchor="middle" fill={calloutBlue} fontSize="11" className="font-mono tabular-nums">
              {formatRuleDimension(prefGap, unit)}
            </text>

            <text x="622" y="24" textAnchor="middle" fill={witness} fontSize="11" fontWeight="500">Max Width</text>
            <text x="622" y="40" textAnchor="middle" fill={calloutBlue} fontSize="11" className="font-mono tabular-nums">
              {formatRuleDimension(rule.fields.find((f) => f.key === 'maxWidth')?.valueMm ?? null, unit)}
            </text>
            <text x="698" y="24" textAnchor="middle" fill={witness} fontSize="11" fontWeight="500">Max Gap</text>
            <text x="698" y="40" textAnchor="middle" fill={calloutBlue} fontSize="11" className="font-mono tabular-nums">
              {formatRuleDimension(maxGap, unit)}
            </text>

            {/* Left paired pads */}
            <circle cx="88" cy="70" r="19" fill={padGrad} stroke={p.metalEdge} strokeWidth="1.8" />
            <circle cx="88" cy="70" r="9.5" fill={boreGrad} stroke={p.boreRim} strokeWidth="1.2" />
            <circle cx="88" cy="138" r="19" fill={padGrad} stroke={p.metalEdge} strokeWidth="1.8" />
            <circle cx="88" cy="138" r="9.5" fill={boreGrad} stroke={p.boreRim} strokeWidth="1.2" />

            {/* Upper diff pair trace wrapping obstacle */}
            <path
              d={`M 103 70 L 122 86 L 138 86 L 154 62 L 194 62 L 218 ${yTop1} L 382 ${yTop1} L 392 ${yTop2} L 570 ${yTop2} L 584 ${yTop3} L 728 ${yTop3}`}
              fill="none"
              stroke={p.metalEdge}
              strokeWidth={wPref + 3.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={`M 103 70 L 122 86 L 138 86 L 154 62 L 194 62 L 218 ${yTop1} L 382 ${yTop1} L 392 ${yTop2} L 570 ${yTop2} L 584 ${yTop3} L 728 ${yTop3}`}
              fill="none"
              stroke={cuGrad}
              strokeWidth={wPref}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Metallic top highlight */}
            <path
              d={`M 155 60.2 L 193 60.2 L 217 ${yTop1 - 1.6} L 381 ${yTop1 - 1.6} L 392 ${yTop2 - 1.6} L 569 ${yTop2 - 1.6} L 584 ${yTop3 - 1.6} L 726 ${yTop3 - 1.6}`}
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.28"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Lower diff pair trace wrapping obstacle */}
            <path
              d={`M 103 138 L 122 122 L 138 122 L 154 146 L 194 146 L 218 ${yBot1} L 382 ${yBot1} L 392 ${yBot2} L 570 ${yBot2} L 584 ${yBot3} L 728 ${yBot3}`}
              fill="none"
              stroke={p.metalEdge}
              strokeWidth={wPref + 3.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={`M 103 138 L 122 122 L 138 122 L 154 146 L 194 146 L 218 ${yBot1} L 382 ${yBot1} L 392 ${yBot2} L 570 ${yBot2} L 584 ${yBot3} L 728 ${yBot3}`}
              fill="none"
              stroke={cuGrad}
              strokeWidth={wPref}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Right terminal pads */}
            <rect x="720" y={yTop3 - 12} width="18" height="24" rx="4" fill={padGrad} stroke={p.metalEdge} strokeWidth="1.6" />
            <rect x="720" y={yBot3 - 12} width="18" height="24" rx="4" fill={padGrad} stroke={p.metalEdge} strokeWidth="1.6" />

            {/* Central plated obstacle via */}
            <circle cx="174" cy={midY} r="28" fill={padGrad} stroke={p.metalEdge} strokeWidth="2" />
            <circle cx="174" cy={midY} r="23" fill="none" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="1.4" />
            <circle cx="174" cy={midY} r="13.5" fill={boreGrad} stroke={p.boreRim} strokeWidth="1.4" />

            {/* Witness arrows for Gap measurements */}
            <line x1="292" y1={yTop1 - 24} x2="292" y2={yTop1 - 5} stroke={witness} strokeWidth="1" markerEnd={`url(#${rid}-arr)`} />
            <line x1="292" y1={yTop1 + wPref + 2} x2="292" y2={yBot1 - wPref - 2} stroke={witness} strokeWidth="1" markerStart={`url(#${rid}-arr)`} markerEnd={`url(#${rid}-arr)`} />
            <line x1="482" y1={yTop2 - 24} x2="482" y2={yTop2 - 5} stroke={witness} strokeWidth="1" markerEnd={`url(#${rid}-arr)`} />
            <line x1="482" y1={yTop2 + wPref + 2} x2="482" y2={yBot2 - wPref - 2} stroke={witness} strokeWidth="1" markerStart={`url(#${rid}-arr)`} markerEnd={`url(#${rid}-arr)`} />
            <line x1="658" y1={yTop3 - 24} x2="658" y2={yTop3 - 5} stroke={witness} strokeWidth="1" markerEnd={`url(#${rid}-arr)`} />
            <line x1="658" y1={yTop3 + wPref + 2} x2="658" y2={yBot3 - wPref - 2} stroke={witness} strokeWidth="1" markerStart={`url(#${rid}-arr)`} markerEnd={`url(#${rid}-arr)`} />

            {/* Uncoupled length bracket */}
            <path d="M 122 148 L 146 168 L 202 168 L 222 144" fill="none" stroke={calloutBlue} strokeWidth="1.1" strokeOpacity="0.85" />
            <text x="80" y="182" fill={witness} fontSize="11">Max Uncoupled Length</text>
            <text x="206" y="182" fill={calloutBlue} fontSize="11" className="font-mono tabular-nums">
              {formatRuleDimension(uncoupled, unit)}
            </text>
          </g>
        );
      }

      case 'width': {
        const minW = getVal(rule, 'minWidth', 0.45);
        const prefW = getVal(rule, 'prefWidth', 0.8);
        const maxW = getVal(rule, 'maxWidth', 2.5);
        const h1 = Math.max(10, Math.min(26, minW * 24));
        const h2 = Math.max(18, Math.min(42, prefW * 24));
        const h3 = Math.max(28, Math.min(62, maxW * 20));
        const cy = 108;

        return (
          <g>
            {[
              { x: 145, label: 'Min Width', val: minW, h: h1 },
              { x: 390, label: 'Preferred Width', val: prefW, h: h2 },
              { x: 635, label: 'Max Width', val: maxW, h: h3 },
            ].map((col) => (
              <g key={col.label}>
                <text x={col.x} y="30" textAnchor="middle" fill={witness} fontSize="11" fontWeight="500">{col.label}</text>
                <text x={col.x} y="47" textAnchor="middle" fill={calloutBlue} fontSize="11" className="font-mono tabular-nums">
                  {formatRuleDimension(col.val, unit)}
                </text>
                <line x1={col.x} y1={cy - col.h / 2 - 22} x2={col.x} y2={cy - col.h / 2 - 4} stroke={witness} strokeWidth="1" markerEnd={`url(#${rid}-arr)`} />
                <line x1={col.x} y1={cy + col.h / 2 + 22} x2={col.x} y2={cy + col.h / 2 + 4} stroke={witness} strokeWidth="1" markerEnd={`url(#${rid}-arr)`} />
              </g>
            ))}
            <path
              d={`M 60 ${cy - h1 / 2} H 245 L 285 ${cy - h2 / 2} H 500 L 545 ${cy - h3 / 2} H 720 V ${cy + h3 / 2} H 545 L 500 ${cy + h2 / 2} H 285 L 245 ${cy + h1 / 2} H 60 Z`}
              fill={cuGrad}
              stroke={p.metalEdge}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <line x1="65" y1={cy - h1 / 2 + 3} x2="243" y2={cy - h1 / 2 + 3} stroke="#ffffff" strokeOpacity="0.28" strokeWidth="1.2" />
            <line x1="286" y1={cy - h2 / 2 + 4} x2="498" y2={cy - h2 / 2 + 4} stroke="#ffffff" strokeOpacity="0.28" strokeWidth="1.4" />
            <line x1="546" y1={cy - h3 / 2 + 5} x2="715" y2={cy - h3 / 2 + 5} stroke="#ffffff" strokeOpacity="0.28" strokeWidth="1.8" />
          </g>
        );
      }

      case 'via': {
        const minD = getVal(rule, 'minDiameter', 0.45);
        const prefD = getVal(rule, 'prefDiameter', 0.6);
        const minH = getVal(rule, 'minHole', 0.2);
        const prefH = getVal(rule, 'prefHole', 0.3);
        const outerR = Math.max(36, Math.min(54, prefD * 72));
        const innerR = Math.max(15, Math.min(outerR - 10, prefH * 72));

        return (
          <g>
            {/* Top-down realistic via */}
            <text x="210" y="28" textAnchor="middle" fill={witness} fontSize="11">Top View · Annular Copper</text>
            <circle cx="210" cy="108" r={outerR + 8} fill={p.maskFill} stroke={p.maskStroke} strokeWidth="1" strokeDasharray="4 2" />
            <circle cx="210" cy="108" r={outerR} fill={padGrad} stroke={p.metalEdge} strokeWidth="2" />
            <circle cx="210" cy="108" r={outerR - 5} fill="none" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="1.4" />
            <circle cx="210" cy="108" r={innerR} fill={boreGrad} stroke={p.boreRim} strokeWidth="1.5" />
            <line x1={210 - outerR} y1="176" x2={210 + outerR} y2="176" stroke={witness} strokeWidth="1" markerStart={`url(#${rid}-arr)`} markerEnd={`url(#${rid}-arr)`} />
            <text x="210" y="191" textAnchor="middle" fill={calloutBlue} fontSize="11" className="font-mono tabular-nums">
              Ø {formatRuleDimension(prefD, unit)} (min {formatRuleDimension(minD, unit)})
            </text>

            {/* Cross-section realistic FR-4 stackup */}
            <text x="540" y="28" textAnchor="middle" fill={witness} fontSize="11">PCB Stackup Cross-Section (4 Layer)</text>
            <rect x="400" y="54" width="280" height="106" rx="3" fill={p.substrateFill} stroke={p.substrateEdge} strokeWidth="1.5" />
            <rect x="400" y="54" width="280" height="10" fill={cuGrad} />
            <rect x="400" y="88" width="280" height="8" fill={secGrad} opacity="0.8" />
            <rect x="400" y="118" width="280" height="8" fill={secGrad} opacity="0.8" />
            <rect x="400" y="150" width="280" height="10" fill={cuGrad} />
            {/* Plated barrel */}
            <rect x={540 - outerR * 0.72} y="49" width={outerR * 1.44} height="116" fill={cuGrad} stroke={p.metalEdge} strokeWidth="1.4" />
            <rect x={540 - innerR * 0.72} y="49" width={innerR * 1.44} height="116" fill="#0d0f12" stroke={p.boreRim} strokeWidth="1" />
            <line x1={540 - innerR * 0.72} y1="176" x2={540 + innerR * 0.72} y2="176" stroke={witness} strokeWidth="1" markerStart={`url(#${rid}-arr)`} markerEnd={`url(#${rid}-arr)`} />
            <text x="540" y="191" textAnchor="middle" fill={calloutBlue} fontSize="11" className="font-mono tabular-nums">
              Drill Ø {formatRuleDimension(prefH, unit)} (min {formatRuleDimension(minH, unit)})
            </text>
          </g>
        );
      }

      case 'boardedge': {
        const ec = getVal(rule, 'edgeClearance', 0.35);
        const vs = getVal(rule, 'vScoreSetback', 0.5);
        const gapPx = Math.max(26, Math.min(82, ec * 78));

        return (
          <g>
            {/* Substrate body */}
            <rect x="90" y="42" width="490" height="122" rx="8" fill={p.substrateFill} stroke={p.outlineColor} strokeWidth="2.4" />
            {/* Inner copper pour inset by edge clearance */}
            <rect x="116" y="64" width={464 - gapPx} height="78" rx="4" fill={cuGrad} stroke={p.metalEdge} strokeWidth="1.6" />
            <line x1="120" y1="68" x2={574 - gapPx} y2="68" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="1.4" />
            <circle cx="190" cy="103" r="16" fill={boreGrad} stroke={p.boreRim} strokeWidth="1.4" />
            <circle cx="280" cy="103" r="16" fill={boreGrad} stroke={p.boreRim} strokeWidth="1.4" />

            {/* Edge.Cuts router line callout */}
            <line x1="580" y1="24" x2="580" y2="184" stroke={p.outlineColor} strokeWidth="2" strokeDasharray="5 3" />
            <text x="596" y="54" fill={p.outlineColor} fontSize="11" fontWeight="600">Edge.Cuts</text>
            <text x="596" y="70" fill={witness} fontSize="10.5">Milled Board Contour</text>

            {/* Bidirectional clearance arrow */}
            <line x1={580 - gapPx} y1="103" x2="578" y2="103" stroke={witness} strokeWidth="1.4" markerStart={`url(#${rid}-arr)`} markerEnd={`url(#${rid}-arr)`} />
            <text x={580 - gapPx / 2} y="30" textAnchor="middle" fill={witness} fontSize="11">Cu to Edge</text>
            <text x={580 - gapPx / 2} y="46" textAnchor="middle" fill={calloutBlue} fontSize="11" className="font-mono tabular-nums">
              {formatRuleDimension(ec, unit)}
            </text>

            {/* V-Score setback label */}
            <text x="116" y="184" fill={witness} fontSize="11">V-Score Pullback</text>
            <text x="218" y="184" fill={calloutBlue} fontSize="11" className="font-mono tabular-nums">
              {formatRuleDimension(vs, unit)}
            </text>
          </g>
        );
      }

      case 'slot': {
        const sw = getVal(rule, 'slotWidth', 0.8);
        const sl = getVal(rule, 'slotLength', 2.6);
        const cr = getVal(rule, 'copperRim', 0.35);
        const outerW = Math.max(180, Math.min(340, sl * 95));
        const outerH = Math.max(66, Math.min(108, (sw + cr * 2) * 52));
        const innerW = Math.max(115, outerW - cr * 120);
        const innerH = Math.max(30, outerH - cr * 75);

        return (
          <g>
            {/* Plated oval slot */}
            <rect
              x={390 - outerW / 2}
              y={104 - outerH / 2}
              width={outerW}
              height={outerH}
              rx={outerH / 2}
              fill={cuGrad}
              stroke={p.metalEdge}
              strokeWidth="2"
            />
            <rect
              x={390 - innerW / 2}
              y={104 - innerH / 2}
              width={innerW}
              height={innerH}
              rx={innerH / 2}
              fill="#0c0e11"
              stroke={p.boreRim}
              strokeWidth="1.6"
            />
            {/* Slot length dimension */}
            <line x1={390 - innerW / 2} y1="36" x2={390 + innerW / 2} y2="36" stroke={witness} strokeWidth="1.1" markerStart={`url(#${rid}-arr)`} markerEnd={`url(#${rid}-arr)`} />
            <text x="390" y="25" textAnchor="middle" fill={calloutBlue} fontSize="11" className="font-mono tabular-nums">
              Slot Length {formatRuleDimension(sl, unit)}
            </text>

            {/* Slot width dimension */}
            <line x1={390 + outerW / 2 + 22} y1={104 - innerH / 2} x2={390 + outerW / 2 + 22} y2={104 + innerH / 2} stroke={witness} strokeWidth="1.1" markerStart={`url(#${rid}-arr)`} markerEnd={`url(#${rid}-arr)`} />
            <text x={390 + outerW / 2 + 34} y="108" fill={calloutBlue} fontSize="11" className="font-mono tabular-nums">
              {formatRuleDimension(sw, unit)}
            </text>

            {/* Rim dimension */}
            <text x="390" y="182" textAnchor="middle" fill={witness} fontSize="11">
              Plated Copper Rim <tspan fill={calloutBlue} className="font-mono tabular-nums">{formatRuleDimension(cr, unit)}</tspan>
            </text>
          </g>
        );
      }

      case 'annular': {
        const ring = getVal(rule, 'minRing', 0.13);
        const drill = getVal(rule, 'drillDia', 0.3);
        const padDia = getVal(rule, 'padDia', 0.65);
        const rOuter = 66;
        const rInner = Math.max(20, Math.min(50, (drill / padDia) * rOuter));
        return (
          <g>
            <circle cx="390" cy="102" r={rOuter + 10} fill={p.maskFill} stroke={p.maskStroke} strokeWidth="1" strokeDasharray="3 2" />
            <circle cx="390" cy="102" r={rOuter} fill={padGrad} stroke={p.metalEdge} strokeWidth="2.2" />
            <circle cx="390" cy="102" r={rOuter - 6} fill="none" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="1.4" />
            <circle cx="390" cy="102" r={rInner} fill={boreGrad} stroke={p.boreRim} strokeWidth="1.6" />
            {/* Ring thickness caliper */}
            <line x1={390 + rInner + 2} y1="102" x2={390 + rOuter - 2} y2="102" stroke={witness} strokeWidth="1.4" markerStart={`url(#${rid}-arr)`} markerEnd={`url(#${rid}-arr)`} />
            <text x={390 + rOuter + 22} y="98" fill={witness} fontSize="11">Min Annular Ring</text>
            <text x={390 + rOuter + 22} y="114" fill={calloutBlue} fontSize="11.5" className="font-mono tabular-nums">
              {formatRuleDimension(ring, unit)}
            </text>
            <text x="235" y="98" textAnchor="end" fill={witness} fontSize="11">Finished Drill</text>
            <text x="235" y="114" textAnchor="end" fill={calloutBlue} fontSize="11.5" className="font-mono tabular-nums">
              Ø {formatRuleDimension(drill, unit)}
            </text>
            <line x1="244" y1="102" x2={390 - rInner - 2} y2="102" stroke={witness} strokeWidth="1" strokeDasharray="2 2" markerEnd={`url(#${rid}-arr)`} />
          </g>
        );
      }

      case 'thermal': {
        const spoke = getVal(rule, 'spokeWidth', 0.35);
        const gap = getVal(rule, 'thermalGap', 0.3);
        const spokePx = Math.max(14, Math.min(34, spoke * 48));
        const gapPx = Math.max(10, Math.min(26, gap * 38));
        return (
          <g>
            <rect x="210" y="34" width="360" height="138" rx="6" fill={cuGrad} stroke={p.metalEdge} strokeWidth="1.8" />
            <circle cx="390" cy="103" r={38 + gapPx} fill="#16181c" stroke={p.metalEdge} strokeWidth="1.4" />
            <rect x={390 - spokePx / 2} y="34" width={spokePx} height="138" fill={cuGrad} />
            <rect x="210" y={103 - spokePx / 2} width="360" height={spokePx} fill={cuGrad} />
            <circle cx="390" cy="103" r="34" fill={padGrad} stroke={p.metalEdge} strokeWidth="1.8" />
            <circle cx="390" cy="103" r="17" fill={boreGrad} stroke={p.boreRim} strokeWidth="1.4" />
            <text x="192" y="96" textAnchor="end" fill={witness} fontSize="11">Spoke Width</text>
            <text x="192" y="112" textAnchor="end" fill={calloutBlue} fontSize="11" className="font-mono tabular-nums">
              {formatRuleDimension(spoke, unit)}
            </text>
            <text x="588" y="96" fill={witness} fontSize="11">Thermal Gap</text>
            <text x="588" y="112" fill={calloutBlue} fontSize="11" className="font-mono tabular-nums">
              {formatRuleDimension(gap, unit)}
            </text>
          </g>
        );
      }

      case 'creepage': {
        const crp = getVal(rule, 'minCreepage', 4.0);
        const slot = getVal(rule, 'slotWidth', 1.6);
        return (
          <g>
            <rect x="130" y="42" width="130" height="122" rx="4" fill={cuGrad} stroke={p.metalEdge} strokeWidth="1.8" />
            <rect x="520" y="42" width="130" height="122" rx="4" fill={secGrad} stroke={p.metalEdge} strokeWidth="1.8" />
            <rect x="358" y="54" width="64" height="122" rx="30" fill="#0d0f12" stroke={p.outlineColor} strokeWidth="2.2" />
            <path d="M 260 88 H 335 V 32 H 445 V 88 H 520" fill="none" stroke={calloutBlue} strokeWidth="1.6" strokeDasharray="5 3" markerStart={`url(#${rid}-arr)`} markerEnd={`url(#${rid}-arr)`} />
            <text x="390" y="24" textAnchor="middle" fill={calloutBlue} fontSize="11" className="font-mono tabular-nums">
              Min Creepage Path {formatRuleDimension(crp, unit)}
            </text>
            <text x="390" y="122" textAnchor="middle" fill={witness} fontSize="10.5">NPTH Slot</text>
            <text x="390" y="138" textAnchor="middle" fill={p.outlineColor} fontSize="10.5" className="font-mono tabular-nums">
              {formatRuleDimension(slot, unit)}
            </text>
          </g>
        );
      }

      default: {
        // clearance, mask, length, hole, short
        const primary = rule.fields[0];
        const secondary = rule.fields[1];
        return (
          <g>
            <rect x="120" y="52" width="190" height="96" rx="8" fill={cuGrad} stroke={p.metalEdge} strokeWidth="1.8" />
            <rect x="126" y="58" width="178" height="16" rx="3" fill="#ffffff" fillOpacity="0.22" />
            <rect x="470" y="52" width="190" height="96" rx="8" fill={rule.diagram === 'short' ? secGrad : cuGrad} stroke={p.metalEdge} strokeWidth="1.8" />
            <rect x="476" y="58" width="178" height="16" rx="3" fill="#ffffff" fillOpacity="0.22" />
            {rule.diagram === 'mask' ? (
              <>
                <rect x="108" y="40" width="214" height="120" rx="10" fill={p.maskFill} fillOpacity="0.4" stroke={p.maskStroke} strokeWidth="1.5" strokeDasharray="4 2" />
                <rect x="458" y="40" width="214" height="120" rx="10" fill={p.maskFill} fillOpacity="0.4" stroke={p.maskStroke} strokeWidth="1.5" strokeDasharray="4 2" />
              </>
            ) : null}
            {rule.diagram === 'short' ? (
              <>
                <circle cx="390" cy="100" r="28" fill="#2d1013" stroke={p.hazardColor} strokeWidth="2.2" />
                <path d="M 378 88 L 402 112 M 402 88 L 378 112" stroke={p.hazardColor} strokeWidth="3.5" strokeLinecap="round" />
              </>
            ) : (
              <>
                <line x1="316" y1="100" x2="464" y2="100" stroke={witness} strokeWidth="1.4" markerStart={`url(#${rid}-arr)`} markerEnd={`url(#${rid}-arr)`} />
                <text x="390" y="84" textAnchor="middle" fill={witness} fontSize="11">{primary?.label ?? 'Spacing'}</text>
                <text x="390" y="122" textAnchor="middle" fill={calloutBlue} fontSize="12" className="font-mono tabular-nums">
                  {formatRuleDimension(primary?.valueMm ?? null, unit)}
                </text>
              </>
            )}
            {secondary ? (
              <text x="390" y="180" textAnchor="middle" fill={witness} fontSize="11">
                {secondary.label}: <tspan fill={calloutBlue} className="font-mono tabular-nums">{formatRuleDimension(secondary.valueMm, unit)}</tspan>
              </text>
            ) : null}
          </g>
        );
      }
    }
  };

  return (
    <div className="cad-grid-bg w-full overflow-hidden rounded-md border border-[#3c4049]">
      <svg viewBox="0 0 780 206" className="block h-[210px] w-full select-none" role="img" aria-label={`${rule.name} visual constraint diagram`}>
        <defs>
          <linearGradient id={`${rid}-cu`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={p.metalLight} />
            <stop offset="50%" stopColor={p.metalMid} />
            <stop offset="100%" stopColor={p.metalDark} />
          </linearGradient>
          <radialGradient id={`${rid}-pad`} cx="35%" cy="32%" r="70%">
            <stop offset="0%" stopColor={p.metalLight} />
            <stop offset="60%" stopColor={p.metalMid} />
            <stop offset="100%" stopColor={p.metalDark} />
          </radialGradient>
          <radialGradient id={`${rid}-bore`} cx="45%" cy="40%" r="65%">
            <stop offset="0%" stopColor="#090a0c" />
            <stop offset="72%" stopColor={p.boreFill} />
            <stop offset="100%" stopColor={p.boreRim} />
          </radialGradient>
          <linearGradient id={`${rid}-sec`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={p.secondaryLight} />
            <stop offset="100%" stopColor={p.secondaryDark} />
          </linearGradient>
          {arrowHeadDefs(rid, witness)}
        </defs>
        {renderDiagram()}
      </svg>
    </div>
  );
};

import React, { useId } from 'react';
import { COPPER_FINISHES } from '../data/pcbIcons';
import { CopperFinishId, CopperFinishPalette, PcbIconId } from '../types/pcb';

interface PcbIconSvgProps {
  icon: PcbIconId;
  size?: number;
  finish?: CopperFinishId;
  className?: string;
  title?: string;
}

function buildDefs(idPrefix: string, p: CopperFinishPalette) {
  return (
    <defs>
      <linearGradient id={`${idPrefix}-cu`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor={p.metalLight} />
        <stop offset="52%" stopColor={p.metalMid} />
        <stop offset="100%" stopColor={p.metalDark} />
      </linearGradient>
      <linearGradient id={`${idPrefix}-cu-v`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={p.metalLight} />
        <stop offset="48%" stopColor={p.metalMid} />
        <stop offset="100%" stopColor={p.metalDark} />
      </linearGradient>
      <radialGradient id={`${idPrefix}-pad`} cx="35%" cy="32%" r="70%">
        <stop offset="0%" stopColor={p.metalLight} />
        <stop offset="60%" stopColor={p.metalMid} />
        <stop offset="100%" stopColor={p.metalDark} />
      </radialGradient>
      <radialGradient id={`${idPrefix}-bore`} cx="45%" cy="40%" r="65%">
        <stop offset="0%" stopColor="#090a0c" />
        <stop offset="72%" stopColor={p.boreFill} />
        <stop offset="100%" stopColor={p.boreRim} />
      </radialGradient>
      <linearGradient id={`${idPrefix}-sec`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor={p.secondaryLight} />
        <stop offset="100%" stopColor={p.secondaryDark} />
      </linearGradient>
      <linearGradient id={`${idPrefix}-sub`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor={p.substrateFill} />
        <stop offset="100%" stopColor="#181b1c" />
      </linearGradient>
      <pattern
        id={`${idPrefix}-hatch`}
        width="4"
        height="4"
        patternTransform="rotate(45 0 0)"
        patternUnits="userSpaceOnUse"
      >
        <line x1="0" y1="0" x2="0" y2="4" stroke={p.hazardColor} strokeWidth="1.2" strokeOpacity="0.8" />
      </pattern>
      <linearGradient id={`${idPrefix}-bevel`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#000000" stopOpacity="0.28" />
      </linearGradient>
    </defs>
  );
}

function renderIconGeometry(icon: PcbIconId, id: string, p: CopperFinishPalette) {
  const cu = `url(#${id}-cu)`;
  const cuv = `url(#${id}-cu-v)`;
  const pad = `url(#${id}-pad)`;
  const bore = `url(#${id}-bore)`;
  const sec = `url(#${id}-sec)`;
  const sub = `url(#${id}-sub)`;
  const hatch = `url(#${id}-hatch)`;

  switch (icon) {
    case 'track_straight':
      return (
        <g>
          <path d="M5 12 H19" stroke={p.metalEdge} strokeWidth="6.2" strokeLinecap="round" />
          <path d="M5 12 H19" stroke={cuv} strokeWidth="4.4" strokeLinecap="round" />
          <path d="M5 10.6 H19" stroke="#ffffff" strokeOpacity="0.32" strokeWidth="0.9" strokeLinecap="round" />
          <circle cx="5.2" cy="12" r="3.4" fill={pad} stroke={p.metalEdge} strokeWidth="0.9" />
          <circle cx="18.8" cy="12" r="3.4" fill={pad} stroke={p.metalEdge} strokeWidth="0.9" />
          <circle cx="5.2" cy="12" r="1.4" fill={bore} />
          <circle cx="18.8" cy="12" r="1.4" fill={bore} />
        </g>
      );

    case 'diff_pair':
      return (
        <g>
          {/* Upper positive trace routing around center obstacle */}
          <path
            d="M2.5 8 H7.2 L9.4 5.2 H14.6 L16.8 8 H21.5"
            fill="none"
            stroke={p.metalEdge}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M2.5 8 H7.2 L9.4 5.2 H14.6 L16.8 8 H21.5"
            fill="none"
            stroke={cu}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Lower negative trace */}
          <path
            d="M2.5 16 H7.2 L9.4 18.8 H14.6 L16.8 16 H21.5"
            fill="none"
            stroke={p.metalEdge}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M2.5 16 H7.2 L9.4 18.8 H14.6 L16.8 16 H21.5"
            fill="none"
            stroke={cu}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Center obstacle via */}
          <circle cx="12" cy="12" r="3.6" fill={pad} stroke={p.metalEdge} strokeWidth="0.85" />
          <circle cx="12" cy="12" r="1.55" fill={bore} stroke={p.boreRim} strokeWidth="0.5" />
          {/* End pads */}
          <circle cx="3" cy="8" r="1.9" fill={pad} stroke={p.metalEdge} strokeWidth="0.7" />
          <circle cx="3" cy="16" r="1.9" fill={pad} stroke={p.metalEdge} strokeWidth="0.7" />
          <circle cx="21" cy="8" r="1.9" fill={pad} stroke={p.metalEdge} strokeWidth="0.7" />
          <circle cx="21" cy="16" r="1.9" fill={pad} stroke={p.metalEdge} strokeWidth="0.7" />
        </g>
      );

    case 'track_miter45':
      return (
        <g>
          <path
            d="M4 17.5 H9.5 L15.5 6.5 H20"
            fill="none"
            stroke={p.metalEdge}
            strokeWidth="5.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M4 17.5 H9.5 L15.5 6.5 H20"
            fill="none"
            stroke={cu}
            strokeWidth="3.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M4.2 16.4 H9.1 L15.1 5.4 H19.7"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.28"
            strokeWidth="0.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="4.2" cy="17.5" r="2.7" fill={pad} stroke={p.metalEdge} strokeWidth="0.8" />
          <circle cx="19.8" cy="6.5" r="2.7" fill={pad} stroke={p.metalEdge} strokeWidth="0.8" />
          <circle cx="4.2" cy="17.5" r="1.1" fill={bore} />
          <circle cx="19.8" cy="6.5" r="1.1" fill={bore} />
        </g>
      );

    case 'track_arc':
      return (
        <g>
          <path
            d="M3.5 18 H8 A8.5 8.5 0 0 0 16.5 9.5 V5"
            fill="none"
            stroke={p.metalEdge}
            strokeWidth="5.4"
            strokeLinecap="round"
          />
          <path
            d="M3.5 18 H8 A8.5 8.5 0 0 0 16.5 9.5 V5"
            fill="none"
            stroke={cu}
            strokeWidth="3.7"
            strokeLinecap="round"
          />
          <path
            d="M3.5 16.9 H8 A7.4 7.4 0 0 0 15.4 9.5 V5"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.3"
            strokeWidth="0.7"
            strokeLinecap="round"
          />
          <circle cx="4" cy="18" r="2.4" fill={pad} stroke={p.metalEdge} strokeWidth="0.75" />
          <circle cx="16.5" cy="5.2" r="2.4" fill={pad} stroke={p.metalEdge} strokeWidth="0.75" />
        </g>
      );

    case 'track_width_step':
      return (
        <g>
          <path
            d="M2.2 7.5 H9.8 L13.8 10.2 H21.6 V13.8 H13.8 L9.8 16.5 H2.2 Z"
            fill={cuv}
            stroke={p.metalEdge}
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
          <line x1="2.8" y1="8.7" x2="9.6" y2="8.7" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="0.85" />
          <line x1="13.8" y1="11.1" x2="21.0" y2="11.1" stroke="#ffffff" strokeOpacity="0.32" strokeWidth="0.65" />
          <path d="M12 4.5 V7.8 M12 19.5 V16.2" stroke={p.silkColor} strokeWidth="0.9" strokeLinecap="round" strokeOpacity="0.85" />
        </g>
      );

    case 'track_fanout':
      return (
        <g>
          <path d="M7.5 15 L15.5 7" stroke={p.metalEdge} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M7.5 15 L15.5 7" stroke={cu} strokeWidth="1.9" strokeLinecap="round" />
          <path d="M15.5 7 H21" stroke={p.metalEdge} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M15.5 7 H21" stroke={cu} strokeWidth="1.6" strokeLinecap="round" />
          <rect x="3.2" y="12.2" width="6.2" height="6.2" rx="1.2" fill={pad} stroke={p.metalEdge} strokeWidth="0.85" />
          <rect x="4.3" y="13.1" width="4" height="1.1" rx="0.4" fill="#ffffff" fillOpacity="0.28" />
          <circle cx="15.5" cy="7" r="3.2" fill={pad} stroke={p.metalEdge} strokeWidth="0.85" />
          <circle cx="15.5" cy="7" r="1.45" fill={bore} stroke={p.boreRim} strokeWidth="0.45" />
        </g>
      );

    case 'track_serpentine':
      return (
        <g>
          <path
            d="M2.2 12 H5.2 V6.2 A1.8 1.8 0 0 1 8.8 6.2 V17.8 A1.8 1.8 0 0 0 12.4 17.8 V6.2 A1.8 1.8 0 0 1 16 6.2 V17.8 A1.8 1.8 0 0 0 19.2 17.8 V12 H21.8"
            fill="none"
            stroke={p.metalEdge}
            strokeWidth="3.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M2.2 12 H5.2 V6.2 A1.8 1.8 0 0 1 8.8 6.2 V17.8 A1.8 1.8 0 0 0 12.4 17.8 V6.2 A1.8 1.8 0 0 1 16 6.2 V17.8 A1.8 1.8 0 0 0 19.2 17.8 V12 H21.8"
            fill="none"
            stroke={cu}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      );

    case 'track_teardrop':
      return (
        <g>
          <path
            d="M2.4 10.6 H10.8 Q13.2 10.6 15.8 7.5 A5.2 5.2 0 1 1 15.8 16.5 Q13.2 13.4 10.8 13.4 H2.4 Z"
            fill={cu}
            stroke={p.metalEdge}
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
          <circle cx="15.8" cy="12" r="2.2" fill={bore} stroke={p.boreRim} strokeWidth="0.55" />
          <line x1="3" y1="11.4" x2="10.5" y2="11.4" stroke="#ffffff" strokeOpacity="0.32" strokeWidth="0.7" />
        </g>
      );

    case 'pad_smd_rect':
      return (
        <g>
          <rect x="2.6" y="4.6" width="18.8" height="14.8" rx="1.6" fill={p.maskFill} stroke={p.maskStroke} strokeWidth="0.75" strokeOpacity="0.85" />
          <rect x="4.5" y="6.6" width="15" height="10.8" rx="1.0" fill={cu} stroke={p.metalEdge} strokeWidth="0.9" />
          <rect x="5.4" y="7.4" width="13.2" height="2.4" rx="0.6" fill="#ffffff" fillOpacity="0.28" />
          <rect x="6.5" y="9.4" width="11" height="5.2" rx="0.6" fill={p.metalDark} fillOpacity="0.22" />
        </g>
      );

    case 'pad_smd_qfn':
      return (
        <g>
          <rect x="2.6" y="2.6" width="18.8" height="18.8" rx="2.2" fill={sub} stroke={p.substrateEdge} strokeWidth="0.75" />
          <rect x="7.6" y="7.6" width="8.8" height="8.8" rx="1.0" fill={cu} stroke={p.metalEdge} strokeWidth="0.75" />
          {/* Lead pads around 4 sides */}
          {[8, 12, 16].map((pos) => (
            <React.Fragment key={pos}>
              <rect x={pos - 1.1} y="3.5" width="2.2" height="2.8" rx="0.8" fill={cuv} stroke={p.metalEdge} strokeWidth="0.4" />
              <rect x={pos - 1.1} y="17.7" width="2.2" height="2.8" rx="0.8" fill={cuv} stroke={p.metalEdge} strokeWidth="0.4" />
              <rect x="3.5" y={pos - 1.1} width="2.8" height="2.2" rx="0.8" fill={cu} stroke={p.metalEdge} strokeWidth="0.4" />
              <rect x="17.7" y={pos - 1.1} width="2.8" height="2.2" rx="0.8" fill={cu} stroke={p.metalEdge} strokeWidth="0.4" />
            </React.Fragment>
          ))}
          <rect x="9" y="9" width="2.8" height="2.8" rx="0.4" fill="#ffffff" fillOpacity="0.22" />
          <rect x="12.2" y="9" width="2.8" height="2.8" rx="0.4" fill="#ffffff" fillOpacity="0.22" />
          <rect x="9" y="12.2" width="2.8" height="2.8" rx="0.4" fill="#ffffff" fillOpacity="0.22" />
          <rect x="12.2" y="12.2" width="2.8" height="2.8" rx="0.4" fill="#ffffff" fillOpacity="0.22" />
        </g>
      );

    case 'pad_pth_round':
      return (
        <g>
          <circle cx="12" cy="12" r="9.4" fill={p.maskFill} stroke={p.maskStroke} strokeWidth="0.7" strokeOpacity="0.75" />
          <circle cx="12" cy="12" r="7.9" fill={pad} stroke={p.metalEdge} strokeWidth="0.95" />
          <circle cx="10.4" cy="10.2" r="5.6" fill="none" stroke="#ffffff" strokeOpacity="0.24" strokeWidth="0.9" />
          <circle cx="12" cy="12" r="3.9" fill={bore} stroke={p.boreRim} strokeWidth="0.8" />
        </g>
      );

    case 'pad_pth_oval':
      return (
        <g>
          <rect x="2.2" y="5.6" width="19.6" height="12.8" rx="6.4" fill={p.maskFill} stroke={p.maskStroke} strokeWidth="0.7" strokeOpacity="0.75" />
          <rect x="3.5" y="6.8" width="17" height="10.4" rx="5.2" fill={cuv} stroke={p.metalEdge} strokeWidth="0.9" />
          <path d="M7.6 8.3 H16.4" stroke="#ffffff" strokeOpacity="0.32" strokeWidth="0.85" strokeLinecap="round" />
          <circle cx="12" cy="12" r="3.1" fill={bore} stroke={p.boreRim} strokeWidth="0.75" />
        </g>
      );

    case 'pad_thermal_relief':
      return (
        <g>
          <rect x="2.4" y="2.4" width="19.2" height="19.2" rx="2.0" fill={cu} stroke={p.metalEdge} strokeWidth="0.85" />
          <circle cx="12" cy="12" r="7.2" fill={p.boreFill} stroke={p.metalEdge} strokeWidth="0.6" />
          {/* 4 thermal spokes */}
          <rect x="10.2" y="2.8" width="3.6" height="18.4" fill={cuv} />
          <rect x="2.8" y="10.2" width="18.4" height="3.6" fill={cu} />
          <circle cx="12" cy="12" r="4.9" fill={pad} stroke={p.metalEdge} strokeWidth="0.75" />
          <circle cx="12" cy="12" r="2.55" fill={bore} stroke={p.boreRim} strokeWidth="0.65" />
        </g>
      );

    case 'pad_castellated':
      return (
        <g>
          <rect x="3" y="2.5" width="11.5" height="19" rx="1.4" fill={sub} stroke={p.outlineColor} strokeWidth="1.05" />
          {[6.5, 12, 17.5].map((cy) => (
            <g key={cy}>
              <rect x="9.5" y={cy - 2.1} width="6.5" height="4.2" rx="0.8" fill={cuv} stroke={p.metalEdge} strokeWidth="0.65" />
              <path d={`M14.5 ${cy - 1.5} A1.5 1.5 0 0 0 14.5 ${cy + 1.5} Z`} fill={bore} stroke={p.boreRim} strokeWidth="0.5" />
            </g>
          ))}
          <line x1="14.5" y1="2.5" x2="14.5" y2="21.5" stroke={p.outlineColor} strokeWidth="0.9" strokeDasharray="2 1.2" />
        </g>
      );

    case 'pad_bga_array':
      return (
        <g>
          <rect x="2.5" y="2.5" width="19" height="19" rx="2" fill={p.maskFill} stroke={p.maskStroke} strokeWidth="0.7" strokeOpacity="0.8" />
          {[6.5, 12, 17.5].map((cx) =>
            [6.5, 12, 17.5].map((cy) => (
              <g key={`${cx}-${cy}`}>
                <circle cx={cx} cy={cy} r="2.05" fill={pad} stroke={p.metalEdge} strokeWidth="0.55" />
                <circle cx={cx - 0.55} cy={cy - 0.55} r="0.55" fill="#ffffff" fillOpacity="0.38" />
              </g>
            ))
          )}
        </g>
      );

    case 'pad_fiducial':
      return (
        <g>
          <circle cx="12" cy="12" r="9" fill={p.maskFill} stroke={p.maskStroke} strokeWidth="0.9" strokeDasharray="2 1.5" />
          <circle cx="12" cy="12" r="4.6" fill={pad} stroke={p.metalEdge} strokeWidth="0.9" />
          <circle cx="10.7" cy="10.7" r="1.2" fill="#ffffff" fillOpacity="0.38" />
          <path d="M12 2 V5.5 M12 18.5 V22 M2 12 H5.5 M18.5 12 H22" stroke={p.silkColor} strokeWidth="0.85" strokeOpacity="0.75" />
        </g>
      );

    case 'via_through':
      return (
        <g>
          <circle cx="12" cy="12" r="8.2" fill={pad} stroke={p.metalEdge} strokeWidth="0.95" />
          <circle cx="12" cy="12" r="6.7" fill="none" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="0.8" />
          <circle cx="12" cy="12" r="4.3" fill={bore} stroke={p.boreRim} strokeWidth="0.85" />
        </g>
      );

    case 'via_blind':
      return (
        <g>
          {/* PCB stackup cross section */}
          <rect x="2.5" y="4" width="19" height="16" rx="1.2" fill={sub} stroke={p.substrateEdge} strokeWidth="0.75" />
          {/* Top / inner / bottom copper planes */}
          <rect x="2.5" y="4" width="19" height="2.4" fill={cuv} />
          <rect x="2.5" y="10.8" width="19" height="2.1" fill={sec} />
          <rect x="2.5" y="17.6" width="19" height="2.4" fill={cuv} opacity="0.65" />
          {/* Blind barrel from L1 to L2 */}
          <rect x="8.6" y="4" width="6.8" height="8.9" fill={cu} stroke={p.metalEdge} strokeWidth="0.55" />
          <rect x="10.2" y="4" width="3.6" height="7.9" fill={bore} />
        </g>
      );

    case 'via_buried':
      return (
        <g>
          <rect x="2.5" y="3.5" width="19" height="17" rx="1.2" fill={sub} stroke={p.substrateEdge} strokeWidth="0.75" />
          <rect x="2.5" y="3.5" width="19" height="2" fill={cuv} opacity="0.55" />
          <rect x="2.5" y="8" width="19" height="2" fill={cuv} />
          <rect x="2.5" y="14" width="19" height="2" fill={sec} />
          <rect x="2.5" y="18.5" width="19" height="2" fill={cuv} opacity="0.55" />
          {/* Buried internal barrel */}
          <rect x="8.6" y="8" width="6.8" height="8" fill={cu} stroke={p.metalEdge} strokeWidth="0.55" />
          <rect x="10.3" y="8.8" width="3.4" height="6.4" fill={bore} />
        </g>
      );

    case 'via_micro':
      return (
        <g>
          <rect x="2.5" y="4.5" width="19" height="15" rx="1.2" fill={sub} stroke={p.substrateEdge} strokeWidth="0.75" />
          <rect x="2.5" y="4.5" width="19" height="2.4" fill={cuv} />
          <rect x="2.5" y="11.2" width="19" height="2.1" fill={sec} />
          {/* Laser tapered trapezoid */}
          <polygon points="7.5,4.5 16.5,4.5 14.3,12.4 9.7,12.4" fill={cu} stroke={p.metalEdge} strokeWidth="0.6" />
          <polygon points="9.4,4.5 14.6,4.5 13.1,11.6 10.9,11.6" fill={bore} />
        </g>
      );

    case 'via_in_pad':
      return (
        <g>
          <rect x="3.5" y="5" width="17" height="14" rx="1.8" fill={cu} stroke={p.metalEdge} strokeWidth="0.9" />
          <rect x="4.5" y="6" width="15" height="2.4" rx="0.6" fill="#ffffff" fillOpacity="0.24" />
          <circle cx="12" cy="12" r="4.6" fill={pad} stroke={p.metalEdge} strokeWidth="0.8" />
          <circle cx="12" cy="12" r="2.2" fill={p.secondaryDark} stroke={p.metalLight} strokeWidth="0.55" />
          <circle cx="11.3" cy="11.3" r="0.6" fill="#ffffff" fillOpacity="0.35" />
        </g>
      );

    case 'via_tented':
      return (
        <g>
          <circle cx="12" cy="12" r="8.6" fill={p.maskFill} stroke={p.maskStroke} strokeWidth="1" />
          <circle cx="12" cy="12" r="6.8" fill={pad} fillOpacity="0.45" stroke={p.metalMid} strokeWidth="0.7" strokeOpacity="0.6" />
          <circle cx="12" cy="12" r="3.5" fill="#102b1f" stroke={p.maskStroke} strokeWidth="0.7" />
          <path d="M7.5 8.2 A6.8 6.8 0 0 1 15 6.8" fill="none" stroke="#ffffff" strokeOpacity="0.26" strokeWidth="1.0" strokeLinecap="round" />
        </g>
      );

    case 'via_stitch_fence':
      return (
        <g>
          <rect x="2.5" y="9.8" width="19" height="4.4" rx="1.0" fill={cuv} stroke={p.metalEdge} strokeWidth="0.65" />
          {[5.2, 12, 18.8].map((cx) => (
            <React.Fragment key={cx}>
              <circle cx={cx} cy="5.5" r="2.4" fill={pad} stroke={p.metalEdge} strokeWidth="0.6" />
              <circle cx={cx} cy="5.5" r="1.05" fill={bore} />
              <circle cx={cx} cy="18.5" r="2.4" fill={pad} stroke={p.metalEdge} strokeWidth="0.6" />
              <circle cx={cx} cy="18.5" r="1.05" fill={bore} />
            </React.Fragment>
          ))}
        </g>
      );

    case 'slot_plated_oval':
      return (
        <g>
          <rect x="2" y="6.2" width="20" height="11.6" rx="5.8" fill={cuv} stroke={p.metalEdge} strokeWidth="0.95" />
          <line x1="7.5" y1="7.5" x2="16.5" y2="7.5" stroke="#ffffff" strokeOpacity="0.34" strokeWidth="0.85" strokeLinecap="round" />
          <rect x="5" y="9.1" width="14" height="5.8" rx="2.9" fill={bore} stroke={p.boreRim} strokeWidth="0.8" />
        </g>
      );

    case 'slot_npth_mill':
      return (
        <g>
          <rect x="2.2" y="4.5" width="19.6" height="15" rx="2" fill={sub} stroke={p.substrateEdge} strokeWidth="0.8" />
          <rect x="4.6" y="8.6" width="14.8" height="6.8" rx="3.4" fill="#0d0f12" stroke={p.outlineColor} strokeWidth="1.25" />
          <rect x="5.8" y="9.6" width="12.4" height="4.8" rx="2.4" fill="none" stroke="#ffffff" strokeOpacity="0.14" strokeWidth="0.6" />
        </g>
      );

    case 'hole_mounting_keyed':
      return (
        <g>
          <circle cx="12" cy="12" r="9.4" fill={pad} stroke={p.metalEdge} strokeWidth="0.9" />
          <circle cx="12" cy="12" r="4.6" fill={bore} stroke={p.boreRim} strokeWidth="0.9" />
          {[0, 60, 120, 180, 240, 300].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const vx = 12 + Math.cos(rad) * 7.1;
            const vy = 12 + Math.sin(rad) * 7.1;
            return <circle key={deg} cx={vx} cy={vy} r="1.05" fill={bore} stroke={p.metalEdge} strokeWidth="0.3" />;
          })}
        </g>
      );

    case 'hole_countersunk':
      return (
        <g>
          <circle cx="12" cy="12" r="9.4" fill={p.substrateFill} stroke={p.substrateEdge} strokeWidth="0.8" />
          <circle cx="12" cy="12" r="7.5" fill={pad} stroke={p.metalEdge} strokeWidth="0.8" />
          <circle cx="12" cy="12" r="5.6" fill={p.metalDark} opacity="0.55" />
          <circle cx="12" cy="12" r="3.6" fill={bore} stroke={p.boreRim} strokeWidth="0.8" />
        </g>
      );

    case 'panel_vscore':
      return (
        <g>
          <rect x="2.4" y="3.5" width="19.2" height="17" rx="1.6" fill={sub} stroke={p.substrateEdge} strokeWidth="0.8" />
          <rect x="4" y="5.5" width="6.2" height="13" rx="0.8" fill={p.maskFill} stroke={p.maskStroke} strokeWidth="0.6" />
          <rect x="13.8" y="5.5" width="6.2" height="13" rx="0.8" fill={p.maskFill} stroke={p.maskStroke} strokeWidth="0.6" />
          <line x1="12" y1="2" x2="12" y2="22" stroke={p.outlineColor} strokeWidth="1.2" strokeDasharray="2.5 1.5" />
          <polygon points="10.2,2.4 13.8,2.4 12,4.8" fill={p.outlineColor} />
          <polygon points="10.2,21.6 13.8,21.6 12,19.2" fill={p.outlineColor} />
        </g>
      );

    case 'panel_mousebites':
      return (
        <g>
          <path d="M2.4 6 H21.6 V18 H2.4 Z" fill={sub} stroke={p.outlineColor} strokeWidth="1.0" />
          <rect x="7" y="5.2" width="10" height="1.6" fill={sub} />
          <rect x="7" y="17.2" width="10" height="1.6" fill={sub} />
          {[8.2, 10.7, 13.2, 15.7].map((cx) => (
            <React.Fragment key={cx}>
              <circle cx={cx} cy="6" r="1.0" fill={bore} stroke={p.outlineColor} strokeWidth="0.45" />
              <circle cx={cx} cy="18" r="1.0" fill={bore} stroke={p.outlineColor} strokeWidth="0.45" />
            </React.Fragment>
          ))}
        </g>
      );

    case 'edge_gold_fingers':
      return (
        <g>
          <rect x="2.5" y="3.5" width="19" height="16.5" rx="1.2" fill={p.maskFill} stroke={p.outlineColor} strokeWidth="0.95" />
          {[4.6, 8.6, 12.6, 16.6].map((x, idx) => (
            <rect
              key={x}
              x={x}
              y={idx === 1 ? 8.5 : 10}
              width="2.6"
              height={idx === 1 ? 10.8 : 9.3}
              rx="0.5"
              fill={cuv}
              stroke={p.metalEdge}
              strokeWidth="0.45"
            />
          ))}
        </g>
      );

    case 'zone_keepout':
      return (
        <g>
          <rect x="3" y="3" width="18" height="18" rx="1.8" fill={hatch} stroke={p.hazardColor} strokeWidth="1.3" strokeDasharray="3 1.5" />
          <line x1="6" y1="6" x2="18" y2="18" stroke={p.hazardColor} strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.9" />
          <line x1="18" y1="6" x2="6" y2="18" stroke={p.hazardColor} strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.9" />
        </g>
      );

    case 'outline_chamfer':
      return (
        <g>
          <polygon
            points="6.2,3.2 17.8,3.2 21,6.4 21,17.6 17.8,20.8 6.2,20.8 3,17.6 3,6.4"
            fill={sub}
            stroke={p.outlineColor}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <rect x="7" y="7" width="10" height="10" rx="1" fill={p.maskFill} fillOpacity="0.55" stroke={p.maskStroke} strokeWidth="0.6" strokeOpacity="0.7" />
          <circle cx="6.8" cy="17.2" r="1.2" fill={bore} stroke={p.outlineColor} strokeWidth="0.55" />
          <circle cx="17.2" cy="6.8" r="1.2" fill={bore} stroke={p.outlineColor} strokeWidth="0.55" />
        </g>
      );

    case 'outline_rounded':
      return (
        <g>
          <rect x="2.8" y="4.2" width="18.4" height="15.6" rx="4.2" fill={sub} stroke={p.outlineColor} strokeWidth="1.4" />
          <rect x="5" y="6.4" width="14" height="11.2" rx="2.4" fill="none" stroke={p.metalMid} strokeWidth="0.75" strokeDasharray="2 1.2" />
          <circle cx="7" cy="8.4" r="1.15" fill={bore} stroke={p.metalMid} strokeWidth="0.6" />
          <circle cx="17" cy="8.4" r="1.15" fill={bore} stroke={p.metalMid} strokeWidth="0.6" />
          <circle cx="7" cy="15.6" r="1.15" fill={bore} stroke={p.metalMid} strokeWidth="0.6" />
          <circle cx="17" cy="15.6" r="1.15" fill={bore} stroke={p.metalMid} strokeWidth="0.6" />
        </g>
      );

    case 'outline_contour':
      return (
        <g>
          <path
            d="M3 4 H13 V10.5 H21 V20 H3 Z"
            fill={sub}
            stroke={p.outlineColor}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d="M5.5 6.8 H10.5 V13 H18.5 V17.5 H5.5 Z" fill={p.maskFill} fillOpacity="0.6" stroke={p.maskStroke} strokeWidth="0.55" />
          <rect x="15.4" y="4.2" width="5.2" height="4.2" rx="0.8" fill="none" stroke={p.silkColor} strokeWidth="0.65" strokeDasharray="1.4 1.2" strokeOpacity="0.65" />
        </g>
      );

    case 'outline_clearance':
      return (
        <g>
          <rect x="2.6" y="4" width="13" height="16" rx="1.2" fill={cu} stroke={p.metalEdge} strokeWidth="0.85" />
          <line x1="20.4" y1="2.4" x2="20.4" y2="21.6" stroke={p.outlineColor} strokeWidth="1.6" strokeLinecap="round" />
          {/* Bidirectional gap arrow */}
          <path d="M16.1 12 H19.7 M16.9 10.6 L15.6 12 L16.9 13.4 M18.9 10.6 L20.2 12 L18.9 13.4" stroke={p.silkColor} strokeWidth="0.95" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      );

    case 'mask_opening':
      return (
        <g>
          <rect x="2.2" y="3.2" width="19.6" height="17.6" rx="2.0" fill={p.maskFill} stroke={p.maskStroke} strokeWidth="0.9" />
          <rect x="5.4" y="6.2" width="13.2" height="11.6" rx="1.4" fill="#17191c" stroke={p.maskStroke} strokeWidth="0.7" />
          <rect x="6.8" y="7.6" width="10.4" height="8.8" rx="0.8" fill={cu} stroke={p.metalEdge} strokeWidth="0.75" />
          <rect x="7.8" y="8.6" width="8.4" height="1.9" rx="0.4" fill="#ffffff" fillOpacity="0.3" />
        </g>
      );

    case 'plane_copper_zone':
      return (
        <g>
          <rect x="2.5" y="2.5" width="19" height="19" rx="1.6" fill={cu} stroke={p.metalEdge} strokeWidth="0.9" />
          {/* Anti-pad isolation rings */}
          <circle cx="8" cy="8.5" r="3.4" fill={bore} stroke={p.metalEdge} strokeWidth="0.55" />
          <circle cx="8" cy="8.5" r="1.8" fill={pad} />
          <circle cx="16" cy="15.5" r="3.4" fill={bore} stroke={p.metalEdge} strokeWidth="0.55" />
          <circle cx="16" cy="15.5" r="1.8" fill={sec} />
          <line x1="3.4" y1="3.6" x2="20.6" y2="3.6" stroke="#ffffff" strokeOpacity="0.26" strokeWidth="0.75" />
        </g>
      );

    case 'rule_clearance':
      return (
        <g>
          <rect x="2.5" y="4.2" width="6.2" height="15.6" rx="1.2" fill={cuv} stroke={p.metalEdge} strokeWidth="0.85" />
          <rect x="15.3" y="4.2" width="6.2" height="15.6" rx="1.2" fill={cuv} stroke={p.metalEdge} strokeWidth="0.85" />
          <path d="M9.6 12 H14.4 M10.6 10.4 L9 12 L10.6 13.6 M13.4 10.4 L15 12 L13.4 13.6" stroke={p.silkColor} strokeWidth="1.05" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      );

    case 'rule_short_circuit':
      return (
        <g>
          <path d="M3.5 16 L13.5 6" stroke={cu} strokeWidth="4.0" strokeLinecap="round" />
          <path d="M10.5 18 L20.5 8" stroke={sec} strokeWidth="4.0" strokeLinecap="round" />
          <circle cx="12" cy="12" r="5.2" fill="#2a1012" stroke={p.hazardColor} strokeWidth="1.3" />
          <path d="M9.8 9.8 L14.2 14.2 M14.2 9.8 L9.8 14.2" stroke={p.hazardColor} strokeWidth="1.5" strokeLinecap="round" />
        </g>
      );

    case 'rule_annular_ring':
      return (
        <g>
          <circle cx="12" cy="12" r="8.8" fill={pad} stroke={p.metalEdge} strokeWidth="0.9" />
          <circle cx="12" cy="12" r="4.6" fill={bore} stroke={p.boreRim} strokeWidth="0.7" />
          <path d="M16.8 12 H20.8 M17.5 10.6 L16.2 12 L17.5 13.4 M19.9 10.6 L21.2 12 L19.9 13.4" stroke={p.silkColor} strokeWidth="0.85" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      );

    case 'rule_creepage':
      return (
        <g>
          <rect x="2.2" y="4.5" width="4.8" height="15" rx="1" fill={cuv} stroke={p.metalEdge} strokeWidth="0.75" />
          <rect x="17" y="4.5" width="4.8" height="15" rx="1" fill={sec} stroke={p.metalEdge} strokeWidth="0.75" />
          <rect x="10.4" y="8" width="3.2" height="11.8" rx="1.4" fill="#0e1013" stroke={p.outlineColor} strokeWidth="1.0" />
          <path d="M7.2 11.2 V5.8 H16.8 V11.2" fill="none" stroke={p.silkColor} strokeWidth="1.05" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1.8 1.2" />
        </g>
      );

    default:
      return null;
  }
}

export const PcbIconSvg: React.FC<PcbIconSvgProps> = ({
  icon,
  size = 24,
  finish = 'enig',
  className = '',
  title,
}) => {
  const reactId = useId().replace(/[:]/g, '');
  const palette = COPPER_FINISHES[finish];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      {buildDefs(reactId, palette)}
      {renderIconGeometry(icon, reactId, palette)}
    </svg>
  );
};

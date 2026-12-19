export type CopperFinishId = 'enig' | 'copper' | 'hasl' | 'kicad';

export type PreviewBackdropId = 'cad' | 'mask' | 'light';

export type UnitMode = 'mm' | 'mil';

export type WorkspaceTab = 'rules' | 'icons' | 'pyside' | 'kicad';

export interface CopperFinishPalette {
  id: CopperFinishId;
  label: string;
  metalLight: string;
  metalMid: string;
  metalDark: string;
  metalEdge: string;
  secondaryLight: string;
  secondaryDark: string;
  maskFill: string;
  maskStroke: string;
  boreFill: string;
  boreRim: string;
  substrateFill: string;
  substrateEdge: string;
  silkColor: string;
  outlineColor: string;
  hazardColor: string;
}

export type PcbIconCategory =
  | 'tracks'
  | 'pads'
  | 'vias'
  | 'slots'
  | 'outlines'
  | 'rules';

export type PcbIconId =
  // Copper Tracks & Routing
  | 'track_straight'
  | 'diff_pair'
  | 'track_miter45'
  | 'track_arc'
  | 'track_width_step'
  | 'track_fanout'
  | 'track_serpentine'
  | 'track_teardrop'
  // Pads & Lands
  | 'pad_smd_rect'
  | 'pad_smd_qfn'
  | 'pad_pth_round'
  | 'pad_pth_oval'
  | 'pad_thermal_relief'
  | 'pad_castellated'
  | 'pad_bga_array'
  | 'pad_fiducial'
  // Vias & Holes
  | 'via_through'
  | 'via_blind'
  | 'via_buried'
  | 'via_micro'
  | 'via_in_pad'
  | 'via_tented'
  | 'via_stitch_fence'
  // Slots & Mechanical
  | 'slot_plated_oval'
  | 'slot_npth_mill'
  | 'hole_mounting_keyed'
  | 'hole_countersunk'
  | 'panel_vscore'
  | 'panel_mousebites'
  | 'edge_gold_fingers'
  | 'zone_keepout'
  // Board Outlines & Masks
  | 'outline_chamfer'
  | 'outline_rounded'
  | 'outline_contour'
  | 'outline_clearance'
  | 'mask_opening'
  | 'plane_copper_zone'
  | 'rule_clearance'
  | 'rule_short_circuit'
  | 'rule_annular_ring'
  | 'rule_creepage';

export interface PcbIconSpec {
  id: PcbIconId;
  name: string;
  category: PcbIconCategory;
  kicadObject: string;
  pyFunction: string;
  layers: string;
  summary: string;
  recommendedMinPx: number;
}

export type RuleDiagramType =
  | 'diffpair'
  | 'width'
  | 'via'
  | 'clearance'
  | 'annular'
  | 'slot'
  | 'boardedge'
  | 'mask'
  | 'thermal'
  | 'length'
  | 'hole'
  | 'short'
  | 'creepage';

export interface RuleFieldSpec {
  key: string;
  label: string;
  valueMm: number | null;
  minMm?: number;
  maxMm?: number;
  stepMm?: number;
  nullable?: boolean;
  unitKind?: 'length' | 'angle';
}

export interface LayerConstraintRow {
  layerName: string;
  kicadLayer: string;
  color: string;
  values: Record<string, number | null>;
}

export interface KicadRuleItem {
  id: string;
  uniqueId: string;
  name: string;
  category: string;
  categoryIcon: PcbIconId;
  icon: PcbIconId;
  comment: string;
  conditionQuery: string;
  kicadSeverity: 'error' | 'warning';
  kicadConstraint: string;
  diagram: RuleDiagramType;
  appliesAllLayers: boolean;
  useImpedanceProfile?: boolean;
  impedanceProfile?: string;
  fields: RuleFieldSpec[];
  layers: LayerConstraintRow[];
}

export interface RuleCategoryGroup {
  id: string;
  label: string;
  icon: PcbIconId;
  rules: KicadRuleItem[];
}

import type { ComputedRef, Ref } from 'vue';
import type { LabScenario } from '@/types/api';

export interface VrpTerminalLine {
  type: 'info' | 'cmd' | 'output' | 'error' | 'success';
  prompt?: string;
  text: string;
}

export interface VrpEngineDeps {
  computed: typeof import('vue').computed;
  nextTick: typeof import('vue').nextTick;
  api: (path: string, opts?: RequestInit) => Promise<unknown>;
  labs: Ref<LabScenario[]>;
  activeLabId: Ref<string>;
  showLabSolution: Ref<boolean>;
  labTerminalLines: Ref<VrpTerminalLine[]>;
  labCommandInput: Ref<string>;
  labCommandHistory: Ref<string[]>;
  labHistoryIndex: Ref<number>;
  terminalScreenRef: Ref<HTMLElement | null>;
  labCheckResults: Record<string, Record<string, boolean>>;
  currentDeviceHostname: Ref<string>;
  currentDeviceMode: Ref<string>;
  currentSubViewParam: Ref<string>;
  deviceConfig: Record<string, unknown>;
  markDailyLabDone?: () => void;
  scopedKey?: (key: string) => string;
  onLabProgressSaved?: (results: Record<string, Record<string, boolean>>) => void;
}

export interface VrpLabEngine {
  quickCmdButtons: Array<{ label: string; cmd: string }>;
  activeLab: ComputedRef<LabScenario>;
  completedCheckpointCount: ComputedRef<number>;
  labScore: ComputedRef<number>;
  vrpLabPassedCount: ComputedRef<number>;
  currentPrompt: ComputedRef<string>;
  isCpDone: (cpId: string) => boolean;
  getLabCompletedCount: (labId: string) => number;
  loadLabs: () => Promise<void>;
  switchLab: (labId: string) => void;
  initLabDevice: () => void;
  clearTerminal: () => void;
  resetLabDevice: () => void;
  handleLabHistoryUp: () => void;
  handleLabHistoryDown: () => void;
  handleLabTabComplete: () => void;
  runQuickCommand: (cmd: string) => void;
  handleLabCommandSubmit: () => void;
  autoApplyLabSolution: () => void;
}

export declare function createVrpLabEngine(deps: VrpEngineDeps): VrpLabEngine;

export interface FormulaItem {
  id: string;
  tag: string;
  name: string;
  formula: string;
  prereq?: string;
  whyNeed?: string;
  plain?: string;
  vars?: string;
  logic?: string;
  example?: string;
  trap?: string;
  examTypes?: string;
  clozePrompt: string;
  clozeAns: string;
  clozeOpts: string[];
}

export interface PresetDataBundle {
  formulaList: FormulaItem[];
  netCheatTips: unknown[];
  secCheatTips: unknown[];
  netFlashcards: unknown[];
  secFlashcards: unknown[];
  secLabScenarios: unknown[];
  englishClozePassages: unknown[];
}

export declare const presetData: PresetDataBundle;

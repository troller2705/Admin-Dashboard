export interface FormField {
  id: string;
  // 1. Add 'richtext' to the list of allowed types
  type: 'text' | 'textarea' | 'number' | 'image' | 'select' | 'header' | 'richtext' | 'tags' | 'slider' | 'relationship' | 'age_calc';

  label: string;
  key: string;
  required: boolean;

  // Position & Size
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex?: number;

  // Style
  backgroundColor?: string;
  textColor?: string;
  fontSize?: number;
  textAlign?: 'left' | 'center' | 'right';
  fontWeight?: 'normal' | 'bold';

  borderRadius?: number;
  borderWidth?: number;
  borderColor?: string;

  // Logic & Options
  hideLabel?: boolean;   // <--- This fixes your error
  locked?: boolean;      // For locking position
  options?: string[];    // For dropdowns later

  // Slider Specifics
  minLabel?: string; // e.g. "Introvert"
  maxLabel?: string; // e.g. "Extrovert"

  // For Age Calculator
  currentYear?: number; // The reference year (e.g. 305 AC)
}

export interface BioTemplate {
  _id: string;
  name: string;         // e.g. "Monster", "NPC", "Main Character"
  fields: FormField[];  // The list of fields in order
}

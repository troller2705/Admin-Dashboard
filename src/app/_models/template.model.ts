export interface FormField {
  id: string;           // Unique ID for internal tracking
  type: 'text' | 'textarea' | 'number' | 'image' | 'select' | 'header';
  label: string;        // "Strength", "Backstory"
  key: string;          // "strength", "backstory" (saved in DB)
  required: boolean;
  options?: string[];   // For dropdowns (comma separated)

  // NEW: Absolute Positioning (Pixels)
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex?: number; // To handle layering

  // NEW: Styling
  backgroundColor?: string; // e.g. '#ffffff' or 'transparent'
  textColor?: string;       // e.g. '#000000'
  fontSize?: number;        // e.g. 14
}

export interface BioTemplate {
  _id: string;
  name: string;         // e.g. "Monster", "NPC", "Main Character"
  fields: FormField[];  // The list of fields in order
}

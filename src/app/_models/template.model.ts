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
}

export interface BioTemplate {
  _id: string;
  name: string;         // e.g. "Monster", "NPC", "Main Character"
  fields: FormField[];  // The list of fields in order
}

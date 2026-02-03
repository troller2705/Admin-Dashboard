export interface Var {
  _id: string;
  key: string;         // e.g. "maintenance_mode"
  value: string;       // e.g. "true" or "Welcome to CrossClaw!"
  description?: string; // Helper text for you (e.g. "Toggle site access")
  type: 'string' | 'boolean' | 'number' | 'json'; // Helps the UI show the right input
}

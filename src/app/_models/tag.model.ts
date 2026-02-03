export interface Tag {
  _id: string;
  key: string;        // e.g. "ANGULAR"
  name: string;       // e.g. "Angular"
  color: string;      // Background color (e.g. "lightgrey" or "#dd0031")
  text_color: string; // Text color (e.g. "black" or "#ffffff")
  type: string;       // e.g. "framework", "language", "tool"
  icon: string;       // URL to SVG/PNG
}

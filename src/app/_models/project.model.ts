export interface Tag {
  key: string;
  name: string;
  color: string;
  text_color: string;
  type: string;
  icon: string;
}

export interface Project {
  _id: string;
  id: number; // Legacy ID if you still use it
  name: string;
  summary: string;
  description: string;
  projectLink: string;
  sourceLink: string;
  tags: Tag[];     // We joined these in the backend!
  pictures: string[];
}

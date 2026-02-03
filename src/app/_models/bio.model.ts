export interface Bio {
  _id: string;
  projectId?: string;
  name: string;
  nickname: string;
  age: string;
  description: string;
  likes: string;
  dislikes: string;
  relationship: string;
  image: string;     // Main character art
  headshot: string;  // New: Icon / Face close-up
}

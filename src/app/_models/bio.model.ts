// export interface Bio {
//   _id: string;
//   projectId?: string;
//   name: string;
//   nickname: string;
//   age: string;
//   description: string;
//   likes: string;
//   dislikes: string;
//   relationship: string;
//   image: string;     // Main character art
//   headshot: string;  // New: Icon / Face close-up
// }

export interface Bio {
  _id: string;
  projectId?: string;
  templateId?: string; // Links to the definition (e.g. "Monster")

  // Universal Fields (Every character has these)
  name: string;
  image: string;

  // Dynamic Data (Where the custom fields live)
  // e.g. { strength: 10, loot: 'Gold', catchphrase: 'Hello' }
  data: { [key: string]: any };
}

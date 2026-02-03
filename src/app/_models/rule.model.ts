export interface GuildRequirement {
  guildId: string;
  mode: 'any' | 'all';
  roles: string[];
}

export interface Rule {
  _id: string;
  name: string;        // e.g. "adminAccess"
  category: string;    // e.g. "admin"
  description: string;
  mode: 'any' | 'all'; // Global mode
  guilds: GuildRequirement[];
}

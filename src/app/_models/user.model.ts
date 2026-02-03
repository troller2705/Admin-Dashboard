export interface GuildData {
  guildId: string;
  roles: string[]; // Array of Role IDs
  joinedAt: string;
  nickname?: string;
}

export interface User {
  _id: string;
  discordId: string;
  username: string;
  avatarHash: string;
  lastSynced: string;
  // The new structure
  guilds: GuildData[];
}

export interface RoleConfig {
  id: string;
  name: string;
  color?: string; // Optional if you add colors to DB later
}

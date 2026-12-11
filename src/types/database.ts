export type VideogameType = 'cs2' | 'dota2' | 'fortnite';

export type MatchStatus =
  | 'not_started'
  | 'running'
  | 'finished'
  | 'canceled'
  | 'postponed';

export interface PlayerRosterItem {
  id: number;
  name: string;
  first_name: string | null;
  last_name: string | null;
  nationality: string | null;
  image_url: string | null;
  role: string | null;
}

export interface StreamItem {
  language: string;
  raw_url: string;
  embed_url: string | null;
  main: boolean;
  official: boolean;
}

export interface MatchRosters {
  team1: PlayerRosterItem[];
  team2: PlayerRosterItem[];
}

export interface TeamRecord {
  id: string;
  pandascore_id: number;
  name: string;
  acronym: string | null;
  slug: string;
  image_url: string | null;
  location: string | null;
  videogame: VideogameType;
  players: PlayerRosterItem[];
  is_ukrainian: boolean;
  updated_at: string;
}

export interface MatchRecord {
  id: string;
  pandascore_id: number;
  slug: string;
  videogame: VideogameType;
  status: MatchStatus;
  scheduled_at: string;
  begin_at: string | null;
  end_at: string | null;
  number_of_games: number;
  league_name: string;
  league_image_url: string | null;
  serie_name: string | null;
  tournament_name: string | null;
  team1_id: string | null;
  team1_pandascore_id: number | null;
  team1_name: string;
  team1_acronym: string | null;
  team1_slug: string | null;
  team1_logo: string | null;
  team1_score: number;
  team2_id: string | null;
  team2_pandascore_id: number | null;
  team2_name: string;
  team2_acronym: string | null;
  team2_slug: string | null;
  team2_logo: string | null;
  team2_score: number;
  winner_pandascore_id: number | null;
  has_ukrainian_team: boolean;
  streams: StreamItem[];
  rosters: MatchRosters;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
}

export interface ArticleRecord {
  id: string;
  match_id: string | null;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  videogame: VideogameType;
  league_name: string | null;
  team1_name: string | null;
  team1_logo: string | null;
  team2_name: string | null;
  team2_logo: string | null;
  is_ukrainian: boolean;
  published_at: string;
}

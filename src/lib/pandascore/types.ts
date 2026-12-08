export interface PandaScorePlayer {
  id: number;
  name: string;
  first_name: string | null;
  last_name: string | null;
  nationality: string | null;
  image_url: string | null;
  role: string | null;
  active?: boolean;
}

export interface PandaScoreTeam {
  id: number;
  name: string;
  acronym: string | null;
  slug: string;
  image_url: string | null;
  location: string | null;
  players?: PandaScorePlayer[];
}

export interface PandaScoreOpponentWrapper {
  type: 'Team' | 'Player';
  opponent: PandaScoreTeam;
}

export interface PandaScoreResult {
  score: number;
  team_id: number;
}

export interface PandaScoreStream {
  language: string;
  raw_url: string;
  embed_url: string | null;
  main: boolean;
  official: boolean;
}

export interface PandaScoreLeague {
  id: number;
  name: string;
  image_url: string | null;
  slug: string;
}

export interface PandaScoreSerie {
  id: number;
  name: string | null;
  full_name: string;
}

export interface PandaScoreTournament {
  id: number;
  name: string;
}

export interface PandaScoreVideogame {
  id: number;
  name: string;
  slug: string;
}

export interface PandaScoreMatch {
  id: number;
  name: string;
  slug: string;
  status: 'not_started' | 'running' | 'finished' | 'canceled' | 'postponed';
  scheduled_at: string;
  begin_at: string | null;
  end_at: string | null;
  number_of_games: number;
  videogame: PandaScoreVideogame;
  league: PandaScoreLeague;
  serie: PandaScoreSerie | null;
  tournament: PandaScoreTournament | null;
  opponents: PandaScoreOpponentWrapper[];
  results: PandaScoreResult[];
  winner_id: number | null;
  streams_list: PandaScoreStream[];
}
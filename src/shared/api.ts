// Server <-> client er moddhe jaoa data-r type

export type ScoreEntry = { username: string; score: number };

export type InitResponse = {
  type: 'init';
  username: string;
  today: string; // server-er tarikh, jate shobar puzzle ek-i hoy
  leaderboard: ScoreEntry[];
};

export type ScoreRequest = { score: number; cleared: number; picks: number; win: boolean };

export type ScoreResponse = { type: 'score'; leaderboard: ScoreEntry[] };

export type ErrorResponse = { status: 'error'; message: string };

import './index.css';
import './game.css';

import { StrictMode, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { showToast } from '@devvit/web/client';
import type { InitResponse, ScoreEntry, ScoreRequest, ScoreResponse } from '../shared/api';
import {
  PHASE_LEN, TRAY_NORMAL, TRAY_TIDE, TYPES, WEATHER,
  analyse, applyPick, buildPuzzle, initialState, phaseOf, scoreOf, shareText, trayMax, weatherNow, wetType,
} from '../shared/puzzle';

const UNIT = 46; // ek tile-er jayga (px)

/* ---------- Leaderboard dekhano ---------- */
const Leaderboard = ({ rows, me }: { rows: ScoreEntry[]; me: string }) => (
  <div className="lb">
    <b>Today&apos;s top players</b>
    {rows.length === 0 && <div>No scores yet. Be the first!</div>}
    {rows.map((r, i) => (
      <div key={r.username} className={r.username === me ? 'me' : ''}>
        <span>{i + 1}. {r.username}</span>
        <b>{r.score}</b>
      </div>
    ))}
  </div>
);

/* ---------- Asol game (server theke tarikh ashar por) ---------- */
const Game = ({ init }: { init: InitResponse }) => {
  const puzzle = useMemo(() => buildPuzzle(init.today), [init.today]);
  const [state, setState] = useState(() => initialState(puzzle));
  const [board, setBoard] = useState<ScoreEntry[]>(init.leaderboard);
  const submitted = useRef(false); // ekbar-i score pathabo (practice-e pathabo na)
  const view = useMemo(() => analyse(puzzle, state), [puzzle, state]);

  const w = WEATHER[weatherNow(puzzle, state)];
  const next = WEATHER[puzzle.weather[phaseOf(state) + 1] ?? 'sunny'];
  const left = PHASE_LEN - (state.picks % PHASE_LEN);
  const wt = wetType(puzzle, state);
  const note = {
    sunny: 'No effect. Play freely.',
    cloudy: 'No effect.',
    rainy: `${TYPES[wt] ?? ''} tiles are soaked. They dry in ${left} moves.`,
    tide: `Tray shrinks to ${TRAY_TIDE} slots! Keep it clear.`,
  }[weatherNow(puzzle, state)];

  // Khela shesh hole score Redis-e pathai
  useEffect(() => {
    if (state.status === 'play' || submitted.current) return;
    submitted.current = true;
    const body: ScoreRequest = { score: scoreOf(state), cleared: state.cleared, picks: state.picks, win: state.status === 'win' };
    void fetch('/api/score', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then((r) => r.json())
      .then((d: ScoreResponse) => setBoard(d.leaderboard))
      .catch((e) => console.error('Score submit failed', e));
  }, [state]);

  const share = shareText(puzzle, state, init.today);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(share);
      showToast('Copied!');
    } catch {
      showToast('Could not copy');
    }
  };

  return (
    <div className="nt">
      <div className="top"><h1>Naval Tile Match</h1><span>{state.gone.filter((g) => !g).length} tiles left</span></div>
      <div className="banner" style={{ background: w.color }}>
        <b>{w.emoji} {w.name}</b> · {left} moves left
        <small>{note}</small>
        <small>Next: {next.emoji} {next.name}</small>
      </div>

      <div className="board">
        {puzzle.tiles.map((t, i) =>
          state.gone[i] ? null : (
            <button
              key={i}
              className={`tile ${!view.free[i] ? 'cov' : view.wet[i] ? 'wet' : ''}`}
              style={{ left: t.x * UNIT, top: t.y * UNIT, zIndex: t.z * 10 }}
              onClick={() => setState((s) => applyPick(puzzle, s, i))}
            >
              {TYPES[t.type]}
            </button>
          )
        )}
      </div>

      <div className="tray">
        {Array.from({ length: TRAY_NORMAL }, (_, s) => (
          <div key={s} className={`slot ${s >= trayMax(puzzle, state) ? 'off' : ''}`}>
            {state.tray[s] !== undefined ? TYPES[puzzle.tiles[state.tray[s]]?.type ?? 0] : ''}
          </div>
        ))}
      </div>
      {state.status === 'play' && <div className="msg">Match 3 identical tiles in the tray.</div>}

      {state.status !== 'play' && (
        <div className="card">
          <h2>{state.status === 'win' ? '🎉 Naval Beach legend!' : '😮 Tray overflowed'}</h2>
          <pre>{share}</pre>
          <button className="main" onClick={() => void copy()}>Copy result</button>
          <Leaderboard rows={board} me={init.username} />
          <button className="main" onClick={() => setState(initialState(puzzle))}>Play again (practice)</button>
        </div>
      )}
    </div>
  );
};

/* ---------- Server theke init data aniye Game chalai ---------- */
export const App = () => {
  const [init, setInit] = useState<InitResponse | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    fetch('/api/init')
      .then((r) => r.json())
      .then((d: InitResponse) => setInit(d))
      .catch(() => setFailed(true));
  }, []);
  if (failed) return <div className="nt msg">Could not load today&apos;s puzzle. Please try again.</div>;
  if (!init) return <div className="nt msg">Loading today&apos;s puzzle…</div>;
  return <Game init={init} />;
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

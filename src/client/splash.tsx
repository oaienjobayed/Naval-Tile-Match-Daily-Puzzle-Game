import './index.css';
import './game.css';

import { requestExpandedMode } from '@devvit/web/client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Feed-e ja dekha jay: halka, druto load hoy. Asol game game.tsx-e.
export const Splash = () => (
  <div className="splash">
    <div className="emoji">🧅☕🌊🌅🐟🛶</div>
    <h1>Naval Tile Match</h1>
    <p>Match 3 tiles. Beat the weather. New puzzle every day.</p>
    <button onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}>Play today&apos;s puzzle</button>
  </div>
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);

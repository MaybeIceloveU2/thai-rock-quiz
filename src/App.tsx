import { useState } from 'react';
import Host from './screens/Host';
import Player from './screens/Player';
import { LangToggle, Turntable, Wordmark } from './ui';
import { useLang } from './lib/i18n';
import { BANDS } from './data/songs';

type Route = { to: 'home' } | { to: 'host' } | { to: 'play'; pin: string };

function initialRoute(): Route {
  const pin = new URLSearchParams(location.search).get('pin');
  return pin ? { to: 'play', pin } : { to: 'home' };
}

export default function App() {
  const [route, setRoute] = useState<Route>(initialRoute);
  const home = () => { history.replaceState(null, '', location.pathname); setRoute({ to: 'home' }); };

  if (route.to === 'host') return <Host onExit={home} />;
  if (route.to === 'play') return <Player initialPin={route.pin} onExit={home} />;
  return <Home onHost={() => setRoute({ to: 'host' })} onJoin={() => setRoute({ to: 'play', pin: '' })} />;
}

function Home({ onHost, onJoin }: { onHost: () => void; onJoin: () => void }) {
  const [, t] = useLang();
  const thai = BANDS.filter((b) => b.group === 'th').map((b) => b.name);
  const intl = BANDS.filter((b) => b.group === 'intl').map((b) => b.name);
  return (
    <div className="home">
      <div className="home-lang"><LangToggle /></div>
      <div className="home-copy">
        <Wordmark />
        <p className="home-lede">{t.tagline}</p>
        <div className="home-actions">
          <button className="cta" onClick={onHost}>{t.createRoom} <small>{t.createRoomSub}</small></button>
          <button className="cta alt" onClick={onJoin}>{t.joinPin} <small>{t.joinPinSub}</small></button>
        </div>
        <div className="home-lineup">
          <p><b>{t.thaiArtists}</b> {thai.join(' / ')}</p>
          <p><b>{t.intlArtists}</b> {intl.join(' / ')}</p>
        </div>
      </div>
      <div className="home-art" aria-hidden>
        <Turntable revealed={false} spinning />
      </div>
      <footer className="home-foot">{t.previewCredit}</footer>
    </div>
  );
}

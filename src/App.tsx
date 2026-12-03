import { useState } from 'react';
import Host from './screens/Host';
import Player from './screens/Player';
import { Turntable, Wordmark } from './ui';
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
  return (
    <div className="home">
      <div className="home-copy">
        <Wordmark />
        <p className="home-lede">เกมทายเพลงร็อกไทยสำหรับแก๊งเพื่อน ฟังท่อนฮุก แล้วแข่งกันกดให้ไวที่สุด</p>
        <div className="home-actions">
          <button className="cta" onClick={onHost}>สร้างห้อง <small>เปิดบนจอใหญ่</small></button>
          <button className="cta alt" onClick={onJoin}>เข้าร่วมด้วย PIN <small>บนมือถือ</small></button>
        </div>
        <p className="home-lineup">{BANDS.map((b) => b.name).join(' / ')}</p>
      </div>
      <div className="home-art" aria-hidden>
        <Turntable revealed={false} spinning />
      </div>
      <footer className="home-foot">เสียงตัวอย่าง 30 วินาทีจาก Apple Music</footer>
    </div>
  );
}

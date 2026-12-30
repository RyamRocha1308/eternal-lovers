import { useEffect, useState } from 'react';
import content from './content/content.json';
import { useLocalStorage, fx } from './lib.js';
import Portal from './components/Portal.jsx';
import Home, { NossoTempo } from './components/Home.jsx';
import SeteOndas from './components/SeteOndas.jsx';
import Timeline from './components/Timeline.jsx';
import Placar from './components/Placar.jsx';
import Galeria from './components/Galeria.jsx';
import Memoria from './components/Memoria.jsx';
import Cartas from './components/Cartas.jsx';
import Trilha from './components/Trilha.jsx';
import Cupons from './components/Cupons.jsx';
import BucketList from './components/BucketList.jsx';
import MatchPoint from './components/MatchPoint.jsx';
import Effects from './components/Effects.jsx';
import Dock from './components/Dock.jsx';

// No automático, a página vai da meia-noite ao amanhecer conforme ela rola.
const FIXO = { dia: 'day', 'por-do-sol': 'dawn', noite: 'night' };

export default function App() {
  const [unlocked, setUnlocked] = useLocalStorage('unlocked', false);
  const [tideMode, setTideMode] = useLocalStorage('tide', 'auto');
  const [serving, setServing] = useState(false);
  const fixo = FIXO[tideMode];
  const tone = (t) => fixo ?? t;

  useEffect(() => {
    document.documentElement.dataset.tone = fixo ?? 'day';
  }, [fixo]);

  // easter eggs de teclado: AMO, MAR, Konami
  useEffect(() => {
    let buf = '';
    const konami = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let kpos = 0;
    const onKey = (e) => {
      if (!e.key || e.target.matches?.('input')) return;
      buf = (buf + e.key.toUpperCase()).slice(-3);
      if (buf === 'AMO') fx('rain', '💛');
      if (buf === 'MAR') fx('wave');
      kpos = e.key === konami[kpos] ? kpos + 1 : e.key === konami[0] ? 1 : 0;
      if (kpos === konami.length) {
        kpos = 0;
        fx('rain', '🌅');
        fx('toast', '🌅 Pôr do sol dourado ativado!');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const enter = () => {
    setServing(true);
    setTimeout(() => {
      setUnlocked(true);
      setServing(false);
      scrollTo(0, 0);
    }, 1100);
  };

  return (
    <>
      <Effects />
      {!unlocked ? (
        <Portal site={content.site} onUnlock={enter} serving={serving} />
      ) : (
        <>
          <main>
            <Home content={content} />
            <NossoTempo content={content} tone={tone('night')} />
            <SeteOndas content={content} tone={tone('night')} />
            <Timeline content={content} tone={tone('night')} />
            <Placar content={content} tone={tone('night')} />
            {!fixo && (
              <div className="amanhecer" aria-hidden="true">
                <i />
              </div>
            )}
            <Galeria tone={tone('dawn')} />
            <Memoria content={content} tone={tone('dawn')} />
            {!fixo && <div className="clareou" aria-hidden="true" />}
            <Cartas content={content} tone={tone('day')} />
            <Trilha content={content} tone={tone('day')} />
            <Cupons content={content} tone={tone('day')} />
            <BucketList content={content} tone={tone('day')} />
            <MatchPoint content={content} tone={tone('day')} />
          </main>
          <Dock tideMode={tideMode} setTideMode={setTideMode} site={content.site} musicas={content.musicas ?? []} />
        </>
      )}
    </>
  );
}

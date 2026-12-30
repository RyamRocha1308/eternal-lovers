import { useEffect, useState } from 'react';
import { startAmbient, stopAmbient, toast } from '../lib.js';
import MusicModal from './MusicModal.jsx';
import { Icon, Modal } from './ui.jsx';

const TIDES = [
  ['auto', 'da meia-noite ao amanhecer'],
  ['dia', 'dia claro'],
  ['por-do-sol', 'amanhecer'],
  ['noite', 'noite']
];
const SECOES = [
  ['home', 'A virada'],
  ['tempo', 'Nosso tempo juntos'],
  ['ondas', 'Sete ondas'],
  ['temporada', 'Nossa história'],
  ['placar', 'Nossos números'],
  ['album', 'Um pouco de nós'],
  ['memoria', 'Jogo da memória'],
  ['cartas', 'Cartas'],
  ['trilha', 'Trilha sonora'],
  ['cupons', 'Vale-presente'],
  ['saques', 'Próximas aventuras'],
  ['match', 'A última página']
];

export default function Dock({ tideMode, setTideMode, site, musicas }) {
  const [sound, setSound] = useState(false);
  const [music, setMusic] = useState(false);
  const [menu, setMenu] = useState(false);
  const [progress, setProgress] = useState(0);
  const [oculto, setOculto] = useState(false);
  const [aqui, setAqui] = useState('home');

  // o som só liga quando ela toca no botão (política dos navegadores)
  useEffect(() => {
    if (!sound) stopAmbient();
  }, [sound]);

  useEffect(() => {
    let antes = scrollY;
    const on = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      setProgress(max > 0 ? scrollY / max : 0);
      // desce: sai da frente; sobe, começo ou fim da página: volta
      const d = scrollY - antes;
      if (scrollY < 80 || max - scrollY < 80) setOculto(false);
      else if (Math.abs(d) > 6) setOculto(d > 0);
      antes = scrollY;
    };
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);

  const nextTide = () => {
    const i = TIDES.findIndex(([k]) => k === tideMode);
    const [k, nome] = TIDES[(i + 1) % TIDES.length];
    setTideMode(k);
    toast(`Clima: ${nome}`);
  };
  const abrirMenu = () => {
    const passou = SECOES.filter(([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < innerHeight / 2);
    setAqui(passou[passou.length - 1]?.[0] ?? 'home');
    setMenu(true);
  };
  const ir = (id) => {
    setMenu(false);
    // espera a janela fechar e liberar a rolagem
    setTimeout(() => document.getElementById(id)?.scrollIntoView(), 30);
  };

  return (
    <>
      <div className="progresso" aria-hidden="true" style={{ transform: `scaleX(${progress})` }} />
      <nav className={'dock' + (oculto ? ' oculto' : '')} aria-label="Controles">
        <button className="dock-menu" onClick={abrirMenu} aria-haspopup="dialog">
          <Icon name="menu" />
          Menu
        </button>
        <button data-tip="Trocar o clima" onClick={nextTide} aria-label={`Clima: ${TIDES.find(([k]) => k === tideMode)?.[1]}. Trocar`}>
          <Icon name={tideMode} />
        </button>
        <button
          data-tip={sound ? 'Desligar as ondas' : 'Som das ondas'}
          onClick={() => {
            if (!sound) {
              startAmbient();
              toast('🌊 Som das ondas ligado');
            }
            setSound(!sound);
          }}
          aria-pressed={sound}
          aria-label="Som das ondas"
        >
          <Icon name="ondas" />
        </button>
        <button data-tip="Nossa playlist" onClick={() => setMusic(true)} aria-label="Tocar nossa música" aria-haspopup="dialog">
          <Icon name="musica" />
        </button>
      </nav>
      {menu && (
        <Modal label="Menu" onClose={() => setMenu(false)} className="menu-card" tone="night">
          <header>
            <h3>Eternal Lovers</h3>
            <button className="icon-btn" onClick={() => setMenu(false)} aria-label="Fechar">
              <Icon name="fechar" />
            </button>
          </header>
          <ul>
            {SECOES.map(([id, nome]) => (
              <li key={id}>
                <button onClick={() => ir(id)} aria-current={id === aqui ? 'location' : undefined}>{nome}</button>
              </li>
            ))}
          </ul>
        </Modal>
      )}
      {music && <MusicModal site={site} musicas={musicas} onClose={() => setMusic(false)} />}
    </>
  );
}

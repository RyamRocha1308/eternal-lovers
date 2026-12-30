import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import DatePicker from './DatePicker.jsx';
import Fogos from './Fogos.jsx';
import { Section } from './ui.jsx';
import { diffParts, nextMilestones, countdown, useNow, fx, useLocalStorage } from '../lib.js';

const pad = (n) => String(n).padStart(2, '0');

function Encontro({ now, titulo, inicio, extras }) {
  const [data, setData] = useLocalStorage('proximo-encontro', ''); // "YYYY-MM-DDTHH:mm" (horário do aparelho)
  const [editing, setEditing] = useState(false);
  const alvo = data ? new Date(data) : null;
  const c = alvo ? countdown(alvo, now) : null;

  return (
    <div className="card encontro">
      <h3>{titulo}</h3>
      {!alvo ? (
        <button className="btn" onClick={() => setEditing(true)}>
          Escolher a data
        </button>
      ) : (
        <>
          <p>{c ? `${c.d}d ${pad(c.h)}h ${pad(c.m)}m ${pad(c.s)}s` : 'Chegou o dia! 💛'}</p>
          <small>
            {alvo.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })} às{' '}
            {alvo.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
          </small>
          <button className="link-btn" onClick={() => setEditing(true)}>
            Trocar data
          </button>
        </>
      )}
      {editing &&
        createPortal(
          <DatePicker
            value={data}
            inicio={inicio}
            extras={extras}
            onClose={() => setEditing(false)}
            onConfirm={(v) => {
              setData(v);
              setEditing(false);
            }}
          />,
          document.body
        )}
    </div>
  );
}

// Abertura: a virada do ano na praia
export default function Home({ content }) {
  const { site, anoNovo } = content;
  const now = useNow();
  const c = countdown(new Date(anoNovo.virada), now);
  const virou = !c;
  const taps = useRef(0);

  // se ela estiver com o site aberto na hora exata, o céu acende
  const antes = useRef(virou);
  useEffect(() => {
    if (virou && !antes.current) {
      fx('fogos');
      fx('confetti');
    }
    antes.current = virou;
  }, [virou]);

  const tapSky = () => {
    if (++taps.current % 7 === 0) fx('rain', '✨');
  };

  return (
    <header id="home" className="hero" data-tone="night">
      <Fogos onTap={tapSky} />
      <div className="mar" aria-hidden="true" />
      <div className="hero-in">
        <h1>Eternal Lovers</h1>
        <p className="hero-sub">Feito só para {site.nomeDela}</p>
        {virou ? (
          <div className="virou">
            <p className="ano">Feliz {anoNovo.ano}</p>
            <p>{anoNovo.mensagem}</p>
          </div>
        ) : (
          <div className="virada" role="timer" aria-label={`Contagem para ${anoNovo.ano}`}>
            <p>Falta pouco para o nosso {anoNovo.ano}</p>
            <div className="digitos">
              {[
                ['dias', c.d],
                ['horas', c.h],
                ['min', c.m],
                ['seg', c.s]
              ].map(([l, v]) => (
                <span key={l}>
                  <b>{pad(v)}</b>
                  <small>{l}</small>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
      <a href="#tempo" className="scroll-cue">
        Role até o sol nascer
      </a>
    </header>
  );
}

export function NossoTempo({ content, tone }) {
  const { site } = content;
  const now = useNow();
  const start = new Date(site.inicioRelacionamento);
  const t = diffParts(start, now);
  const dayPct = ((now.getHours() * 60 + now.getMinutes()) / 1440) * 100;
  const units = [
    [t.anos === 1 ? 'ano' : 'anos', t.anos],
    ['meses', t.meses],
    ['dias', t.dias],
    ['horas', t.horas],
    ['min', t.minutos],
    ['seg', t.segundos]
  ].filter(([, v], i) => i > 0 || v > 0);

  return (
    <Section id="tempo" tone={tone} title="Nosso tempo juntos">
      <div className="counter" role="timer" aria-label="Tempo juntos" style={{ '--n': units.length }}>
        {units.map(([label, v]) => (
          <div key={label}>
            <b>{pad(v)}</b>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <div className="tide" role="img" aria-label={`Maré do dia: ${Math.round(dayPct)}% do dia já passou`}>
        <div style={{ width: dayPct + '%' }} />
        <span>maré do dia</span>
      </div>
      <div className="cards">
        {nextMilestones(start, now).map((m) => {
          const c = countdown(m.date, now);
          return (
            <div className="card" key={m.label}>
              <h3>{m.label}</h3>
              <p>{c ? `${c.d}d ${pad(c.h)}h ${pad(c.m)}m` : 'É hoje!'}</p>
              <small>{m.date.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}</small>
            </div>
          );
        })}
        <Encontro now={now} titulo={site.proximoEncontroTitulo} inicio={site.inicioRelacionamento} extras={content.datasImportantes ?? []} />
      </div>
    </Section>
  );
}

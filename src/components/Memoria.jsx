import { useEffect, useRef, useState } from 'react';
import { Section, Modal } from './ui.jsx';
import { embaralhar, sortearFotos } from '../fotos.js';
import { useLocalStorage, fx, beep } from '../lib.js';

const PARES = 10;
const tempo = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

const novoJogo = (parecidas) => {
  const sorteadas = sortearFotos(PARES, parecidas);
  return embaralhar([...sorteadas, ...sorteadas].map((f, i) => ({ id: i, src: f.src, mini: f.mini ?? f.src, foto: (i % sorteadas.length) + 1 })));
};

export default function Memoria({ content, tone }) {
  const parecidas = content.memoria.parecidas;
  const [cartas, setCartas] = useState(() => novoJogo(parecidas));
  const [viradas, setViradas] = useState([]); // até 2 posições
  const [achadas, setAchadas] = useState([]); // srcs já encontrados
  const [jogadas, setJogadas] = useState(0);
  const [inicio, setInicio] = useState(null);
  const [seg, setSeg] = useState(0);
  const [fim, setFim] = useState(null); // { seg, jogadas, recorde }
  const [recorde, setRecorde] = useLocalStorage('memoria-recorde', null); // { jogadas, seg }
  const espera = useRef(0);
  const pares = cartas.length / 2;
  const completo = achadas.length === pares;

  useEffect(() => () => clearTimeout(espera.current), []);
  useEffect(() => {
    if (!inicio || completo) return;
    const t = setInterval(() => setSeg(Math.floor((Date.now() - inicio) / 1000)), 500);
    return () => clearInterval(t);
  }, [inicio, completo]);

  const recomecar = () => {
    clearTimeout(espera.current);
    setCartas(novoJogo(parecidas));
    setViradas([]);
    setAchadas([]);
    setJogadas(0);
    setInicio(null);
    setSeg(0);
    setFim(null);
  };

  const virar = (pos) => {
    const c = cartas[pos];
    if (achadas.includes(c.src) || viradas.includes(pos)) return;
    const comeco = inicio ?? Date.now();
    if (!inicio) setInicio(comeco);
    clearTimeout(espera.current);

    // primeira carta da jogada (se um par errado ainda estava aberto, ele fecha agora)
    if (viradas.length !== 1) {
      beep('hit');
      setViradas([pos]);
      return;
    }

    const total = jogadas + 1;
    setJogadas(total);
    if (cartas[viradas[0]].src !== c.src) {
      setViradas([viradas[0], pos]);
      espera.current = setTimeout(() => setViradas([]), 1000);
      return;
    }

    beep('ace');
    const agora = [...achadas, c.src];
    setAchadas(agora);
    setViradas([]);
    if (agora.length < pares) return;
    const s = Math.floor((Date.now() - comeco) / 1000);
    const melhor = !recorde || total < recorde.jogadas || (total === recorde.jogadas && s < recorde.seg);
    if (melhor) setRecorde({ jogadas: total, seg: s });
    setSeg(s);
    // deixa a última carta terminar de virar antes de comemorar
    espera.current = setTimeout(() => {
      setFim({ seg: s, jogadas: total, recorde: melhor });
      beep('win');
      fx('confetti');
    }, 700);
  };

  return (
    <Section id="memoria" tone={tone} title="Jogo da memória" intro={`São ${pares} pares de fotos nossas. A cada partida as fotos mudam.`}>
      <div className="mem">
        <div className="mem-info">
          <span>
            <b>{achadas.length}</b> de {pares} pares
          </span>
          <span>
            <b>{jogadas}</b> {jogadas === 1 ? 'jogada' : 'jogadas'}
          </span>
          <span>
            <b>{tempo(seg)}</b>
          </span>
        </div>
        <div className="mem-board">
          {cartas.map((c, pos) => {
            const achada = achadas.includes(c.src);
            const aberta = achada || viradas.includes(pos);
            return (
              <button
                key={c.id}
                className={'mem-card' + (aberta ? ' up' : '') + (achada ? ' ok' : '')}
                onClick={() => virar(pos)}
                aria-label={`Carta ${pos + 1}: ${aberta ? `foto ${c.foto}${achada ? ', par encontrado' : ''}` : 'virada para baixo'}`}
              >
                <span className="mem-in">
                  <span className="mem-back">
                    <svg viewBox="0 0 100 100" aria-hidden="true">
                      <use href="#fogo" />
                    </svg>
                  </span>
                  <span className="mem-front">
                    <img src={c.mini} alt="" decoding="async" draggable="false" />
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <div className="mem-foot">
          <button className="btn ghost small" onClick={recomecar}>
            Embaralhar
          </button>
          {recorde && (
            <p className="muted">
              Seu recorde: {recorde.jogadas} jogadas em {tempo(recorde.seg)}.
            </p>
          )}
        </div>
      </div>
      {/* desenho do verso, usado pelas 20 cartas */}
      <svg width="0" height="0" className="defs" aria-hidden="true">
        <symbol id="fogo" viewBox="0 0 100 100">
          {Array.from({ length: 16 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 22.5} 50 50)`}>
              <path d={i % 2 ? 'M50 38V26' : 'M50 36V15'} />
              <circle cx="50" cy={i % 2 ? 21 : 9} r={i % 2 ? 1.6 : 2.4} />
            </g>
          ))}
        </symbol>
      </svg>

      {fim && (
        <Modal label="Fim de jogo" onClose={() => setFim(null)} className="center">
          <h3>{fim.recorde ? 'Novo recorde, meu amor!' : 'Você achou todos!'}</h3>
          <p>
            {pares} pares em {fim.jogadas} jogadas e {tempo(fim.seg)}.
          </p>
          <div className="row">
            <button className="btn" onClick={recomecar}>
              Jogar de novo
            </button>
            <button className="btn ghost" onClick={() => setFim(null)}>
              Ver as fotos
            </button>
          </div>
        </Modal>
      )}
    </Section>
  );
}

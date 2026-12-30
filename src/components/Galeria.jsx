import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Section, Photo, Icon, useDialog } from './ui.jsx';
import { fotos } from '../fotos.js';
import { reducedMotion } from '../lib.js';

function Lightbox({ start, onClose }) {
  const [idx, setIdx] = useState(start);
  const [zoom, setZoom] = useState(false);
  const ref = useRef(null);
  const touch = useRef(null);
  const cur = fotos[idx];
  useDialog(ref, onClose);

  const go = (d) => {
    setZoom(false);
    setIdx((i) => (i + d + fotos.length) % fotos.length);
  };
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return createPortal(
    <div
      ref={ref}
      tabIndex={-1}
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`Foto ${idx + 1} de ${fotos.length}`}
      onTouchStart={(e) => (touch.current = e.touches.length === 1 && !zoom ? e.touches[0].clientX : null)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        touch.current = null;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className={'lb-stage' + (zoom ? ' zoom' : '')} onClick={() => setZoom((z) => !z)}>
        <Photo key={cur.src} src={cur.src} alt={cur.legenda} className="lb-img" />
      </div>
      <button className="lb-close" onClick={onClose} aria-label="Fechar">
        <Icon name="fechar" />
      </button>
      <div className="lb-bar">
        <button onClick={() => go(-1)} aria-label="Foto anterior">
          <Icon name="esq" />
        </button>
        <span>
          {idx + 1} de {fotos.length}
        </span>
        <button onClick={() => go(1)} aria-label="Próxima foto">
          <Icon name="dir" />
        </button>
      </div>
    </div>,
    document.body
  );
}

export default function Galeria({ tone }) {
  const [idx, setIdx] = useState(null);
  const [atual, setAtual] = useState(0);
  const film = useRef(null);
  const raf = useRef(0);

  // a foto mais perto do centro da tela é a "atual"
  const onScroll = () => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const el = film.current;
      if (!el) return;
      const meio = el.scrollLeft + el.clientWidth / 2;
      let melhor = 0;
      let menor = Infinity;
      [...el.children].forEach((t, i) => {
        const d = Math.abs(t.offsetLeft + t.offsetWidth / 2 - meio);
        if (d < menor) [menor, melhor] = [d, i];
      });
      // nas pontas várias fotos cabem na tela: vale a primeira ou a última
      if (el.scrollLeft < 2) melhor = 0;
      if (el.scrollWidth - el.clientWidth - el.scrollLeft < 2) melhor = el.children.length - 1;
      setAtual(melhor);
    });
  };
  const ir = (i) => {
    const el = film.current;
    const t = el.children[i];
    if (!t) return;
    setAtual(i);
    el.scrollTo({ left: t.offsetLeft + t.offsetWidth / 2 - el.clientWidth / 2, behavior: reducedMotion() ? 'auto' : 'smooth' });
  };

  return (
    <Section id="album" tone={tone} title="Um pouco de nós">
      <div className="film" ref={film} onScroll={onScroll}>
        {fotos.map((f, i) => (
          <button key={f.src} className="tile" style={{ '--r': f.w / f.h }} onClick={() => setIdx(i)} aria-label={`Abrir foto ${i + 1}: ${f.legenda}`}>
            <Photo src={f.src} alt="" width={f.w} height={f.h} />
          </button>
        ))}
      </div>
      <div className="film-bar">
        <button className="icon-btn" onClick={() => ir(atual - 1)} disabled={atual === 0} aria-label="Foto anterior">
          <Icon name="esq" />
        </button>
        <span>
          {atual + 1} de {fotos.length}
        </span>
        <button className="icon-btn" onClick={() => ir(atual + 1)} disabled={atual === fotos.length - 1} aria-label="Próxima foto">
          <Icon name="dir" />
        </button>
      </div>
      {idx !== null && <Lightbox start={idx} onClose={() => setIdx(null)} />}
    </Section>
  );
}

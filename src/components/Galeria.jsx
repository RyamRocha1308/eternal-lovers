import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Section, Photo, Icon, useDialog } from './ui.jsx';
import { fotos } from '../fotos.js';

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

const PRIMEIRAS = 16;

export default function Galeria({ tone }) {
  const [idx, setIdx] = useState(null);
  const [todas, setTodas] = useState(fotos.length <= PRIMEIRAS + 4);
  return (
    <Section id="album" tone={tone} title="Um pouco de nós">
      <div className="masonry">
        {(todas ? fotos : fotos.slice(0, PRIMEIRAS)).map((f, i) => (
          <button key={f.src} className="tile" onClick={() => setIdx(i)} aria-label={`Abrir foto ${i + 1}: ${f.legenda}`}>
            <Photo src={f.src} alt="" width={f.w} height={f.h} />
          </button>
        ))}
      </div>
      {!todas && (
        <button className="btn ver-todas" onClick={() => setTodas(true)}>
          Ver todas as {fotos.length} fotos
        </button>
      )}
      {idx !== null && <Lightbox start={idx} onClose={() => setIdx(null)} />}
    </Section>
  );
}

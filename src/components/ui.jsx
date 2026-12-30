import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export function Section({ id, title, intro, tone, children, className = '' }) {
  return (
    <section id={id} data-tone={tone} className={'section ' + className} aria-labelledby={id + '-t'}>
      <div className="wrap">
        <h2 id={id + '-t'}>{title}</h2>
        {intro && <p className="intro">{intro}</p>}
        {children}
      </div>
    </section>
  );
}

// Foto com fallback bonito quando o arquivo ainda não existe
export function Photo({ src, alt, emoji = '🐚', className = '', ...rest }) {
  const [failed, setFailed] = useState(!src);
  if (failed)
    return (
      <div className={'photo-fallback ' + className} role="img" aria-label={alt}>
        <span>{emoji}</span>
      </div>
    );
  return <img className={className} src={src} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(true)} {...rest} />;
}

// Comportamento comum de janelas: Esc fecha, Tab não escapa, a página atrás não rola e o foco volta.
let travas = 0;
export function useDialog(ref, onClose) {
  const close = useRef(onClose);
  close.current = onClose;
  // lido antes de a janela montar, senão um autoFocus dela já teria tomado o foco
  const [antes] = useState(() => document.activeElement);
  useEffect(() => {
    const el = ref.current;
    if (!el.contains(document.activeElement)) el.focus();
    if (++travas === 1) {
      // compensa a barra de rolagem que some, para a página não pular
      document.body.style.paddingRight = innerWidth - document.documentElement.clientWidth + 'px';
      document.documentElement.classList.add('locked');
    }
    const onKey = (e) => {
      if (e.key === 'Escape') close.current();
      if (e.key !== 'Tab') return;
      const f = [...el.querySelectorAll('button:not(:disabled), a[href], input, audio, iframe')];
      if (!f.length) return e.preventDefault();
      const [a, z] = [f[0], f[f.length - 1]];
      if (e.shiftKey && (document.activeElement === a || document.activeElement === el)) {
        e.preventDefault();
        z.focus();
      } else if (!e.shiftKey && document.activeElement === z) {
        e.preventDefault();
        a.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (--travas === 0) {
        document.documentElement.classList.remove('locked');
        document.body.style.paddingRight = '';
      }
      antes?.focus?.({ preventScroll: true });
    };
  }, [ref, antes]);
}

export function Modal({ label, onClose, className = '', tone = 'day', children }) {
  const ref = useRef(null);
  useDialog(ref, onClose);
  return createPortal(
    <div className="modal" data-tone={tone} onClick={onClose}>
      <article ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={label} className={'modal-card ' + className} onClick={(e) => e.stopPropagation()}>
        {children}
      </article>
    </div>,
    document.body
  );
}

const PATHS = {
  menu: 'M4 7h16M4 12h16M4 17h10',
  auto: 'M3 17h18M6.5 17a5.5 5.5 0 0 1 11 0M12 4v4M4.5 9.5l2 1.6M19.5 9.5l-2 1.6M8 21h8',
  dia: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4',
  'por-do-sol': 'M3 18h18M7 18a5 5 0 0 1 10 0M12 3v6M9.5 5.5 12 3l2.5 2.5',
  noite: 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.500 10.500Z',
  ondas: 'M2 8c2.500-2.500 4.500-2.500 7 0s4.500 2.500 7 0 4-2 6-.5M2 13c2.500-2.500 4.500-2.500 7 0s4.500 2.500 7 0 4-2 6-.5M2 18c2.500-2.500 4.500-2.500 7 0s4.500 2.500 7 0 4-2 6-.5',
  musica: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  fechar: 'M5 5l14 14M19 5 5 19',
  esq: 'M15 4l-8 8 8 8',
  dir: 'M9 4l8 8-8 8',
  editar: 'M4 20h4L19 9l-4-4L4 16v4Z',
  lixo: 'M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13',
  ok: 'M4 12.500l5.500 5.500L20 6.500'
};
export const Icon = ({ name }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d={PATHS[name]} />
  </svg>
);

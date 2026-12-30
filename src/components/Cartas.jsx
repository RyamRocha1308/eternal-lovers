import { useState } from 'react';
import { Section, Modal } from './ui.jsx';
import { useLocalStorage, toast, beep, fmtData } from '../lib.js';

export default function Cartas({ content, tone }) {
  const [open, setOpen] = useState(null);
  const [read, setRead] = useLocalStorage('cartas', []);
  const now = new Date();

  const pick = (c) => {
    if (c.liberaEm && new Date(c.liberaEm) > now) {
      beep('fail');
      toast(`🔒 Essa carta só abre em ${fmtData(c.liberaEm)}`);
      return;
    }
    beep('hit');
    setOpen(c);
    setRead((r) => (r.includes(c.id) ? r : [...r, c.id]));
  };

  return (
    <Section id="cartas" tone={tone} title="Cartas" intro="Mensagens à sereia. Abra a que você precisar.">
      <div className="bottles">
        {content.cartas.map((c) => {
          const locked = c.liberaEm && new Date(c.liberaEm) > now;
          return (
            <button key={c.id} className={'bottle' + (read.includes(c.id) ? ' read' : '')} onClick={() => pick(c)}>
              <span className="bottle-ico">{locked ? '🔒' : '💌'}</span>
              <span>
                {c.titulo}
                {locked && <small>Abre em {fmtData(c.liberaEm)}</small>}
              </span>
            </button>
          );
        })}
      </div>

      {open && (
        <Modal label={open.titulo} onClose={() => setOpen(null)} className="letter">
            <h3>{open.titulo}</h3>
            <p className="handwritten">{open.texto}</p>
            {open.audio && <audio controls src={open.audio} />}
            <button className="btn" onClick={() => setOpen(null)}>
              Guardar a carta
            </button>
        </Modal>
      )}
    </Section>
  );
}

import { useState } from 'react';
import { Section, Photo, Modal } from './ui.jsx';
import { fmtData } from '../lib.js';

// textos de exemplo do content.json não aparecem para ela
const pronto = (t) => t && !/^(escreva aqui|conte a história)/i.test(t);

export default function Timeline({ content, tone }) {
  const [open, setOpen] = useState(null);
  const sets = content.timeline.reduce((acc, m) => {
    (acc[m.set] ??= []).push(m);
    return acc;
  }, {});

  return (
    <Section id="temporada" tone={tone} title="Nossa história">
      {Object.entries(sets).map(([set, marcos]) => (
        <div key={set} className="set">
          <h3>{content.sets[set - 1] ?? `Capítulo ${set}`}</h3>
          <ol className="timeline">
            {marcos.map((m) => (
              <li key={m.data + m.titulo} className={m.ace ? 'ace' : ''}>
                <button onClick={() => setOpen(m)} className="tl-card">
                  <Photo src={m.foto} alt="" emoji={m.icone} className="tl-foto" />
                  <span className="tl-txt">
                    <span className="tl-date">{fmtData(m.data)}</span>
                    <strong>{m.titulo}</strong>
                    <span>{m.texto}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      ))}

      {open && (
        <Modal label={open.titulo} onClose={() => setOpen(null)}>
          <Photo src={open.foto} alt={open.titulo} emoji={open.icone} className="modal-photo" />
          <p className="tl-date">{fmtData(open.data)}</p>
          <h3>{open.titulo}</h3>
          <p>{pronto(open.detalhe) ? open.detalhe : open.texto}</p>
          <button className="btn" onClick={() => setOpen(null)}>
            Fechar
          </button>
        </Modal>
      )}
    </Section>
  );
}

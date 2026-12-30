import { useState } from 'react';
import { Section, Modal } from './ui.jsx';
import { fx, beep } from '../lib.js';

export default function MatchPoint({ content, tone }) {
  const { matchPoint } = content;
  const [yes, setYes] = useState(false);
  const [no, setNo] = useState(false);
  const [yesModal, setYesModal] = useState(false);

  const refuse = () => {
    beep('whistle');
    fx('rain', '💛');
    setNo(true);
  };
  const accept = () => {
    setYes(true);
    setYesModal(true);
    beep('win');
    fx('confetti');
    setTimeout(() => fx('confetti'), 1200);
  };

  return (
    <Section id="match" tone={tone} title="A última página" className="final">
      <article className="final-letter">
        {matchPoint.carta.split('\n\n').map((p, i) => (
          <p key={i} className="handwritten">
            {p}
          </p>
        ))}
      </article>

      <h3 className="question">{matchPoint.pergunta}</h3>
      {yes ? (
        <p className="feedback">É isso. O mar sabia. 💛🌊</p>
      ) : (
        <div className="answers">
          <button className="btn" onClick={() => accept()}>
            Sim
          </button>
          <button className="btn" onClick={() => accept()}>
            Com certeza
          </button>
          <button
            className="btn ghost"
            onClick={refuse}
          >
            Não
          </button>
        </div>
      )}
      {yesModal && (
        <Modal label="Uhuuuuu" onClose={() => setYesModal(false)} className="center">
            <span className="no-ico" aria-hidden="true">
              🎉
            </span>
            <h3>Uhuuuuu</h3>
            <button className="btn" autoFocus onClick={() => setYesModal(false)}>
              💛
            </button>
          </Modal>
      )}
      {no && (
        <Modal label="Resposta" onClose={() => setNo(false)} className="center">
            <span className="no-ico" aria-hidden="true">
              💛
            </span>
            <h3>Foda-se, vai continuar sim</h3>
            <button className="btn" autoFocus onClick={() => setNo(false)}>
              Tá bom, eu continuo 😌
            </button>
          </Modal>
      )}
    </Section>
  );
}

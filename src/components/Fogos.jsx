import { useEffect, useRef } from 'react';
import { reducedMotion } from '../lib.js';

const CORES = ['#ffd98a', '#ff7a6b', '#fff6e6', '#5fd6d8', '#ff9fc0'];
const HORIZONTE = 0.84; // onde o mar começa

// Fogos em canvas, refletidos no mar. Tocar no céu solta um.
export default function Fogos({ onTap }) {
  const ref = useRef(null);

  useEffect(() => {
    const cv = ref.current;
    const g = cv.getContext('2d');
    const calmo = reducedMotion();
    let W = 0, H = 0, raf = 0, last = 0, prox = 0.3, visivel = true;
    let foguetes = [];
    let faiscas = [];
    const rnd = (a, b) => a + Math.random() * (b - a);
    const cor = () => CORES[Math.floor(Math.random() * CORES.length)];

    const estouro = (x, y, c = cor()) => {
      if (faiscas.length > 900) return;
      const forca = Math.min(W, H) * rnd(0.34, 0.62);
      const n = W < 600 ? 46 : 76;
      const c2 = Math.random() < 0.4 ? cor() : c;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const v = forca * (i % 3 === 0 ? rnd(0.4, 0.65) : rnd(0.88, 1));
        faiscas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, vida: rnd(1.4, 2.4), c: i % 3 ? c : c2 });
      }
    };
    const lancar = (x = rnd(0.1, 0.9) * W, y = rnd(0.1, 0.42) * H) => foguetes.push({ x, y: H * HORIZONTE, x0: x, alvo: y, c: cor() });

    const ponto = (x, y, r, c, a) => {
      const mar = H * HORIZONTE;
      g.fillStyle = c;
      if (y < mar) {
        g.globalAlpha = a;
        g.beginPath();
        g.arc(x, y, r, 0, 7);
        g.fill();
      }
      // reflexo achatado e tremido
      const ry = mar + (mar - y) * ((1 - HORIZONTE) / HORIZONTE);
      if (ry > mar) {
        g.globalAlpha = a * 0.3;
        g.fillRect(x + Math.sin(ry * 0.6 + last * 3) * 4 - r * 2, ry, r * 4, 1);
      }
    };

    const quadro = (ms) => {
      raf = requestAnimationFrame(quadro);
      const t = ms / 1000;
      const dt = Math.min(0.04, t - last || 0.016);
      last = t;
      g.globalCompositeOperation = 'destination-out';
      g.globalAlpha = 1 - Math.pow(0.0008, dt);
      g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'lighter';

      prox -= dt;
      if (prox < 0) {
        lancar();
        if (Math.random() < 0.35) lancar();
        prox = rnd(0.7, 1.5);
      }
      foguetes = foguetes.filter((f) => {
        f.y -= Math.max(90, (f.y - f.alvo) * 2.4) * dt;
        ponto(f.x + Math.sin(f.y * 0.05) * 1.5, f.y, 1.6, '#ffe9bd', 0.9);
        if (f.y > f.alvo) return true;
        estouro(f.x, f.y, f.c);
        return false;
      });
      const freio = Math.pow(0.16, dt);
      faiscas = faiscas.filter((p) => {
        p.t += dt;
        p.vx *= freio;
        p.vy = p.vy * freio + 46 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const resta = 1 - p.t / p.vida;
        if (resta <= 0) return false;
        ponto(p.x, p.y, 1.1 + resta, p.c, Math.min(1, resta * 1.5));
        return true;
      });
      g.globalAlpha = 1;
    };

    // movimento reduzido: um céu parado, já aceso
    const parado = () => {
      g.clearRect(0, 0, W, H);
      [[0.16, 0.2, 0], [0.84, 0.16, 1], [0.7, 0.4, 3], [0.3, 0.44, 4]].forEach(([x, y, c]) => {
        const R = Math.min(W, H) * 0.17;
        for (let i = 0; i < 40; i++)
          for (let k = 3; k < 10; k++) {
            const a = (i / 40) * Math.PI * 2;
            ponto(x * W + (Math.cos(a) * R * k) / 10, y * H + (Math.sin(a) * R * k) / 10, 1.2, CORES[c], k / 11);
          }
      });
    };

    const ligar = () => {
      cancelAnimationFrame(raf);
      if (calmo) parado();
      else if (visivel && !document.hidden) raf = requestAnimationFrame(quadro);
    };
    const medir = () => {
      const r = cv.getBoundingClientRect();
      if (Math.round(r.width) === W && Math.round(r.height) === H) return;
      W = Math.round(r.width);
      H = Math.round(r.height);
      const d = Math.min(devicePixelRatio || 1, 2);
      cv.width = W * d;
      cv.height = H * d;
      g.setTransform(d, 0, 0, d, 0, 0);
      if (calmo) parado();
    };
    const ro = new ResizeObserver(medir);
    ro.observe(cv);
    medir();
    const io = new IntersectionObserver(([e]) => {
      visivel = e.isIntersecting;
      ligar();
    });
    io.observe(cv);
    document.addEventListener('visibilitychange', ligar);

    const toque = (e) => {
      const r = cv.getBoundingClientRect();
      const y = e.clientY - r.top;
      if (!calmo && y < H * HORIZONTE) estouro(e.clientX - r.left, y);
    };
    cv.addEventListener('click', toque);
    const timers = [];
    const show = (e) => {
      if (e.detail.type !== 'fogos' || calmo) return;
      for (let i = 0; i < 14; i++) timers.push(setTimeout(() => lancar(), i * 220));
    };
    window.addEventListener('el-fx', show);
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', ligar);
      cv.removeEventListener('click', toque);
      window.removeEventListener('el-fx', show);
    };
  }, []);

  return <canvas ref={ref} className="fogos" aria-hidden="true" onClick={onTap} />;
}

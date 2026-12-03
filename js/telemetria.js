/**
 * Painel de telemetria do topo da página (ilustrativo).
 *
 * Simula uma volta de 5,3 km com física simples (aceleração limitada pelo arrasto e frenagem
 * de 4 G antes de cada curva) e desenha os canais de uma tela de engenharia de corrida:
 * velocidade da volta atual contra a melhor volta, acelerador, freio e marcha.
 * Um cursor percorre a volta no tempo da própria simulação (mais lento nas curvas) e
 * atualiza as leituras ao vivo, como no muro dos boxes.
 *
 * Fica dentro de uma IIFE para não colidir com os nomes globais de app.js.
 * Não depende dos cadastros: os números reais da equipe ficam nos KPIs abaixo do gráfico.
 */
(() => {
  const svg = document.querySelector('#trace');
  if (!svg) return;

  /* ---------------- Simulação ---------------- */
  const VOLTA_M = 5300;
  const N = 420;
  const DS = VOLTA_M / N;
  const VMAX = 340 / 3.6;
  const SETORES = [0, 0.34, 0.69, 1];
  // Curvas: posição na volta (0–1) e velocidade mínima (km/h)
  const CURVAS = [
    { d: 0.095, v: 92 }, { d: 0.175, v: 168 }, { d: 0.295, v: 118 },
    { d: 0.405, v: 206 }, { d: 0.47, v: 148 }, { d: 0.6, v: 78 },
    { d: 0.715, v: 182 }, { d: 0.80, v: 126 }, { d: 0.905, v: 98 },
  ];
  // A melhor volta é um pouco diferente em cada curva (ganha em umas, perde em outras)
  const AJUSTE_MELHOR = [7, -5, 8, -6, 6, -7, 5, -4, 6];

  function simular(curvas) {
    const limite = Array.from({ length: N }, (_, i) => {
      const d = i / N;
      return curvas.reduce((min, c) => {
        const dist = Math.min(Math.abs(d - c.d), 1 - Math.abs(d - c.d));
        return dist < 0.011 ? Math.min(min, c.v / 3.6) : min;
      }, VMAX);
    });
    const v = new Array(N).fill(VMAX);
    let atual = 280 / 3.6;
    // passada de aceleração (duas voltas, para a volta ficar contínua)
    for (let k = 0; k < 2 * N; k++) {
      const i = k % N;
      const a = 14 * (1 - (atual / 95) ** 2);
      atual = Math.min(limite[i], Math.sqrt(atual * atual + 2 * Math.max(a, 0) * DS));
      v[i] = atual;
    }
    // passada de frenagem, de trás para a frente
    const freando = new Array(N).fill(false);
    for (let k = 2 * N - 1; k >= 0; k--) {
      const i = k % N;
      const prox = v[(i + 1) % N];
      const maxFreando = Math.sqrt(prox * prox + 2 * 40 * DS);
      if (v[i] > maxFreando) { v[i] = maxFreando; freando[i] = true; }
    }
    const kmh = v.map((x) => x * 3.6);
    const emCurva = limite.map((l, i) => l < VMAX && Math.abs(v[i] - l) < 0.5);
    const bruto = kmh.map((_, i) => (freando[i] ? 0 : emCurva[i] ? 38 : 100));
    const acel = bruto.map((_, i) => (bruto[(i - 1 + N) % N] + 2 * bruto[i] + bruto[(i + 1) % N]) / 4);
    const MARCHAS = [0, 70, 110, 145, 182, 220, 258, 296];
    const marcha = kmh.map((x) => MARCHAS.filter((t) => x >= t).length);
    // tempo acumulado até cada ponto
    const t = [0];
    for (let i = 1; i <= N; i++) t[i] = t[i - 1] + DS / v[(i - 1) % N];
    return { kmh, acel, freando, marcha, t, total: t[N] };
  }

  const atual = simular(CURVAS);
  const melhor = simular(CURVAS.map((c, i) => ({ ...c, v: c.v + AJUSTE_MELHOR[i] })));
  const tempoSetor = (volta, s) => volta.t[Math.round(SETORES[s + 1] * N)] - volta.t[Math.round(SETORES[s] * N)];

  /* ---------------- Desenho ---------------- */
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}, texto) => {
    const e = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, val]) => e.setAttribute(k, val));
    if (texto != null) e.textContent = texto;
    svg.append(e);
    return e;
  };
  const X0 = 44;
  const X1 = 514;
  const x = (i) => X0 + (i / N) * (X1 - X0);
  const FAIXA = {
    vel: [26, 122], delta: [134, 160], acel: [170, 194], freio: [202, 212], marcha: [222, 254],
  };
  const yVel = (kmh) => FAIXA.vel[1] - ((kmh - 50) / 300) * (FAIXA.vel[1] - FAIXA.vel[0]);
  const yAcel = (p) => FAIXA.acel[1] - (p / 100) * (FAIXA.acel[1] - FAIXA.acel[0]);
  const yMarcha = (g) => FAIXA.marcha[1] - ((g - 1) / 7) * (FAIXA.marcha[1] - FAIXA.marcha[0]);
  const linha = (valores, y, fecha = valores[0]) => valores.map((val, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(val).toFixed(1)}`).join(' ') + ` L${X1} ${y(fecha).toFixed(1)}`;
  const degraus = (valores, y) => {
    let d = `M${x(0).toFixed(1)} ${y(valores[0])}`;
    for (let i = 1; i < N; i++) if (valores[i] !== valores[i - 1]) d += ` H${x(i).toFixed(1)} V${y(valores[i])}`;
    return d + ` H${X1}`;
  };

  // grade de velocidade e rótulos das faixas
  [100, 200, 300].forEach((k) => {
    el('path', { class: 'trace__grid', d: `M${X0} ${yVel(k)} H${X1}` });
    el('text', { class: 'trace__axis', x: X0 - 6, y: yVel(k) + 3.5, 'text-anchor': 'end' }, k);
  });
  el('text', { class: 'trace__lane', x: X0 - 6, y: FAIXA.vel[0] - 4, 'text-anchor': 'end' }, 'km/h');
  [['delta', 'DELTA'], ['acel', 'ACEL.'], ['freio', 'FREIO'], ['marcha', 'MARCHA']].forEach(([faixa, rotulo]) => {
    const [y0, y1] = FAIXA[faixa];
    el('path', { class: 'trace__grid', d: `M${X0} ${y1} H${X1}` });
    el('text', { class: 'trace__lane', x: X0 - 6, y: (y0 + y1) / 2 + 3.5, 'text-anchor': 'end' }, rotulo);
  });
  [2, 4, 6, 8].forEach((g) => el('path', { class: 'trace__grid trace__grid--fino', d: `M${X0} ${yMarcha(g)} H${X1}` }));

  // eixo de distância
  for (let km = 0; km <= 5; km++) {
    const xi = X0 + ((km * 1000) / VOLTA_M) * (X1 - X0);
    el('path', { class: 'trace__tick', d: `M${xi} 258 V262` });
    el('text', { class: 'trace__axis', x: xi, y: 273, 'text-anchor': 'middle' }, `${km} km`);
  }

  // setores: divisões, barra colorida e tempo (roxo = mais rápido que a melhor volta, amarelo = mais lento)
  for (let s = 0; s < 3; s++) {
    const xa = x(SETORES[s] * N);
    const xb = x(SETORES[s + 1] * N);
    if (s > 0) el('path', { class: 'trace__sector', d: `M${xa} 6 V256` });
    const mais = tempoSetor(atual, s) <= tempoSetor(melhor, s);
    el('rect', { class: `trace__sbar ${mais ? 'is-best' : 'is-slow'}`, x: xa + 2, y: 4, width: xb - xa - 4, height: 3 });
    el('text', { class: 'trace__stext', x: xa + 4, y: 19 }, `S${s + 1}  ${tempoSetor(atual, s).toFixed(3)}`);
  }

  // traços
  // a melhor volta fica por baixo e aparece onde as voltas diferem (frenagens e curvas)
  el('path', { class: 'trace__ref', d: linha(melhor.kmh, yVel) });
  el('path', { class: 'trace__speed', d: linha(atual.kmh, yVel), pathLength: 1 });
  // delta acumulado (volta atual − melhor volta) na mesma distância; acima do zero = perdendo tempo
  const deltas = Array.from({ length: N }, (_, i) => atual.t[i] - melhor.t[i]);
  const escala = Math.max(...deltas.map(Math.abs), 0.05);
  const yZero = (FAIXA.delta[0] + FAIXA.delta[1]) / 2;
  const yDelta = (dt) => yZero - (dt / escala) * ((FAIXA.delta[1] - FAIXA.delta[0]) / 2);
  el('path', { class: 'trace__zero', d: `M${X0} ${yZero} H${X1}` });
  el('path', { class: 'trace__delta', d: linha(deltas, yDelta, atual.total - melhor.total) });
  el('path', { class: 'trace__throttle', d: linha(atual.acel, yAcel) + ` V${FAIXA.acel[1]} H${X0} Z` });
  let freio = '';
  for (let i = 0; i < N; i++) {
    if (atual.freando[i] && !atual.freando[(i - 1 + N) % N]) {
      let j = i;
      while (atual.freando[(j + 1) % N] && j < N - 1) j++;
      freio += `M${x(i).toFixed(1)} ${FAIXA.freio[0]} H${x(j + 1).toFixed(1)} V${FAIXA.freio[1]} H${x(i).toFixed(1)} Z `;
    }
  }
  el('path', { class: 'trace__brake', d: freio });
  el('path', { class: 'trace__gear', d: degraus(atual.marcha, yMarcha) });

  // número das curvas no ponto mais lento de cada uma
  CURVAS.forEach((c, n) => {
    const centro = Math.round(c.d * N);
    let iMin = centro;
    for (let i = centro - 6; i <= centro + 6; i++) if (atual.kmh[(i + N) % N] < atual.kmh[iMin]) iMin = (i + N) % N;
    el('text', { class: 'trace__corner', x: x(iMin), y: yVel(atual.kmh[iMin]) + 13, 'text-anchor': 'middle' }, `T${n + 1}`);
  });

  // cursor
  const cursor = el('g', { class: 'trace__cursor' });
  const linhaCursor = document.createElementNS(NS, 'path');
  linhaCursor.setAttribute('d', 'M0 22 V258');
  const pontoVel = document.createElementNS(NS, 'circle');
  pontoVel.setAttribute('r', 4.5);
  pontoVel.setAttribute('class', 'trace__dot');
  cursor.append(linhaCursor, pontoVel);

  /* ---------------- Leituras ao vivo ---------------- */
  const leitura = (nome) => document.querySelector(`[data-tele="${nome}"]`);
  const ui = {
    vel: leitura('vel'), marcha: leitura('marcha'), acel: leitura('acel'), freio: leitura('freio'),
    delta: leitura('delta'), volta: leitura('volta'), melhor: leitura('melhor'),
  };
  const fmtTempo = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(3).padStart(6, '0')}`;
  if (ui.melhor) ui.melhor.textContent = fmtTempo(melhor.total);

  // tempo da melhor volta na mesma distância (para o delta)
  const tempoNaDistancia = (volta, pos) => {
    const i = Math.floor(pos);
    const f = pos - i;
    return volta.t[i] + (volta.t[Math.min(i + 1, N)] - volta.t[i]) * f;
  };

  let ultimo = {};
  const mostrar = (pos, numVolta) => {
    const i = Math.min(N - 1, Math.floor(pos));
    const xi = X0 + (pos / N) * (X1 - X0);
    cursor.setAttribute('transform', `translate(${xi.toFixed(2)} 0)`);
    pontoVel.setAttribute('cy', yVel(atual.kmh[i]).toFixed(1));
    const setor = SETORES.findIndex((s, k) => k > 0 && i / N < s);
    const valores = {
      vel: Math.round(atual.kmh[i]),
      marcha: atual.marcha[i],
      acel: Math.round(atual.acel[i]),
      freio: atual.freando[i] ? 100 : 0,
      delta: tempoNaDistancia(atual, pos) - tempoNaDistancia(melhor, pos),
      volta: `Volta ${String(numVolta).padStart(2, '0')} · S${setor}`,
    };
    if (ui.vel && valores.vel !== ultimo.vel) ui.vel.textContent = valores.vel;
    if (ui.marcha && valores.marcha !== ultimo.marcha) ui.marcha.textContent = valores.marcha;
    if (ui.acel && valores.acel !== ultimo.acel) ui.acel.style.height = `${valores.acel}%`;
    if (ui.freio && valores.freio !== ultimo.freio) ui.freio.style.height = `${valores.freio}%`;
    if (ui.delta) {
      const d = valores.delta;
      const texto = `${d <= 0 ? '−' : '+'}${Math.abs(d).toFixed(3)}`;
      if (texto !== ultimo.deltaTexto) {
        ui.delta.textContent = texto;
        ui.delta.classList.toggle('is-ganho', d <= 0);
        ui.delta.classList.toggle('is-perda', d > 0);
      }
      valores.deltaTexto = texto;
    }
    if (ui.volta && valores.volta !== ultimo.volta) ui.volta.textContent = valores.volta;
    ultimo = valores;
  };

  // posição (em amostras) a partir do tempo decorrido na volta
  const posicaoNoTempo = (seg) => {
    let lo = 0;
    let hi = N;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (atual.t[mid] <= seg) lo = mid; else hi = mid;
    }
    return lo + (seg - atual.t[lo]) / (atual.t[hi] - atual.t[lo]);
  };

  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduz) {
    mostrar(Math.round(0.215 * N), 1);
    return;
  }

  const DURACAO_MS = 13000; // uma volta na tela
  let inicio = null;
  let visivel = true;
  let pausadoEm = 0;
  const quadro = (agora) => {
    if (!visivel) return;
    if (inicio === null) inicio = agora - pausadoEm;
    const decorrido = agora - inicio;
    const numVolta = Math.floor(decorrido / DURACAO_MS) + 1;
    const fracao = (decorrido % DURACAO_MS) / DURACAO_MS;
    mostrar(posicaoNoTempo(fracao * atual.total), numVolta);
    pausadoEm = decorrido;
    requestAnimationFrame(quadro);
  };
  // pausa quando o painel sai da tela
  new IntersectionObserver(([entrada]) => {
    const estava = visivel;
    visivel = entrada.isIntersecting;
    if (visivel && !estava) { inicio = null; requestAnimationFrame(quadro); }
  }).observe(svg);
  requestAnimationFrame(quadro);
})();

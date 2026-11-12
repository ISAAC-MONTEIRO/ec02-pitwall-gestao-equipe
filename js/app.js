/**
 * Pit Wall · Escuderia Vértice — EC02 Gestão de Funcionários
 *
 * Ex. 1  Formulário (em pop-up), classe Funcionario, cadastro e listagem em <table>
 * Ex. 2  Botões Excluir e Editar em cada linha; edição carrega o formulário e
 *        atualiza pelos métodos da classe; eventos onclick com funções anônimas
 * Ex. 3  Funções anônimas nos cliques e arrow functions (lambdas) na busca,
 *        remoção e atualização do array, com o comparativo tradicional × arrow
 * Ex. 4  Relatórios com filter, map, reduce e new Set() (js/relatorios.js)
 */
document.documentElement.classList.add('js');

/* Dados em memória: array de objetos da classe Funcionario */
let funcionarios = [];
let emEdicao = null;
let paraExcluir = null;
let ultimoAlterado = null;

/* ==================================================================
 * Ex. 3 — Manipulação do array com arrow functions
 * ------------------------------------------------------------------
 * Comparativo: a mesma busca escrita como função anônima tradicional
 * e depois como arrow function.
 *
 *   // ANTES: função anônima tradicional
 *   const buscarPorId = function (id) {
 *     return funcionarios.find(function (f) {
 *       return f.id === id;
 *     });
 *   };
 *
 *   // DEPOIS: arrow function (retorno implícito, sem "function" e sem "return")
 *   const buscarPorId = (id) => funcionarios.find((f) => f.id === id);
 *
 * A versão tradicional continua disponível abaixo (buscarPorIdTradicional)
 * para conferência no console: as duas devolvem o mesmo objeto.
 * ================================================================== */
const buscarPorIdTradicional = function (id) {
  return funcionarios.find(function (f) {
    return f.id === id;
  });
};

const buscarPorId = (id) => funcionarios.find((f) => f.id === id);

const normalizar = (texto) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const buscarPorNome = (termo) => funcionarios.filter((f) => normalizar(f.nome).includes(normalizar(termo)));

/** Busca combinada: "3" ou "#3" procura pelo ID; texto procura pelo nome. */
const buscar = (termo) => {
  const limpo = termo.trim().replace(/^#/, '');
  if (!limpo) return funcionarios;
  if (/^\d+$/.test(limpo)) {
    const achado = buscarPorId(Number(limpo));
    return achado ? [achado] : [];
  }
  return buscarPorNome(limpo);
};

const adicionar = (dados) => {
  const f = new Funcionario(dados.nome, dados.idade, dados.cargo, dados.salario);
  funcionarios.push(f);
  return f;
};

/** Remoção: filter devolve um novo array sem o funcionário. */
const remover = (id) => {
  const removido = buscarPorId(id);
  funcionarios = funcionarios.filter((f) => f.id !== id);
  return removido;
};

/** Atualização: localiza e altera pelos setters da classe (método atualizar). */
const atualizar = (id, dados) => buscarPorId(id)?.atualizar(dados);

/* ==================================================================
 * Utilidades
 * ================================================================== */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const reduzMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const brl = (n, casas = 2) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: casas, maximumFractionDigits: casas });
const id2 = (n) => String(n).padStart(2, '0');

const h = (tag, props = {}, ...filhos) => {
  const el = document.createElement(tag);
  Object.entries(props).forEach(([k, v]) => {
    if (v == null || v === false) return;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else el.setAttribute(k, v === true ? '' : v);
  });
  filhos.flat().forEach((c) => c != null && el.append(c));
  return el;
};

const animarValor = (el, destino, formatar) => {
  const inicio = parseFloat(el.dataset.valor || '0');
  el.dataset.valor = destino;
  if (reduzMovimento() || inicio === destino) { el.textContent = formatar(destino); return; }
  const t0 = performance.now();
  const passo = (t) => {
    const p = Math.min(1, (t - t0) / 700);
    el.textContent = formatar(inicio + (destino - inicio) * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
};

/* ==================================================================
 * Avisos
 * ================================================================== */
const avisar = (titulo, texto = '', tipo = 'ok') => {
  const toast = h('div', { class: `toast toast--${tipo}` },
    h('span', { class: 'toast__bar', 'aria-hidden': 'true' }),
    h('div', {}, h('strong', { text: titulo }), texto ? h('p', { text: texto }) : null));
  $('#toasts').append(toast);
  setTimeout(() => {
    toast.classList.add('is-leaving');
    setTimeout(() => toast.remove(), 400);
  }, 3400);
};

/* ==================================================================
 * Pop-ups
 * ================================================================== */
const abrirModal = (dialog) => {
  dialog.classList.remove('is-closing');
  dialog.showModal();
  document.body.classList.add('modal-open');
};

const fecharModal = (dialog) => {
  if (!dialog.open || dialog.classList.contains('is-closing')) return;
  const concluir = () => {
    dialog.classList.remove('is-closing');
    dialog.close();
    if (!$$('dialog[open]').length) document.body.classList.remove('modal-open');
  };
  if (reduzMovimento()) return concluir();
  dialog.classList.add('is-closing');
  setTimeout(concluir, 220);
};

$$('dialog.modal').forEach((dialog) => {
  dialog.oncancel = function (event) { event.preventDefault(); fecharModal(dialog); };
  dialog.onclick = function (event) { if (event.target === dialog) fecharModal(dialog); };
  $$('[data-close]', dialog).forEach((b) => { b.onclick = function () { fecharModal(dialog); }; });
});

/* ==================================================================
 * Formulário
 * ================================================================== */
const modal = $('#modal-funcionario');
const form = $('#form-funcionario');
const campos = { nome: $('#nome'), idade: $('#idade'), cargo: $('#cargo'), salario: $('#salario') };
const btnSalvar = $('#btn-salvar');
const preview = $('#preview');

const limparErros = () => Object.keys(campos).forEach((k) => {
  campos[k].removeAttribute('aria-invalid');
  campos[k].removeAttribute('aria-describedby');
  $(`#${k}-erro`).textContent = '';
});

const validar = () => {
  limparErros();
  const nome = campos.nome.value.trim().replace(/\s+/g, ' ');
  const cargo = campos.cargo.value.trim().replace(/\s+/g, ' ');
  const idadeTxt = campos.idade.value.trim();
  const salTxt = campos.salario.value.trim().replace(',', '.');
  const idade = Number(idadeTxt);
  const salario = Number(salTxt);
  const erros = [];

  if (nome.length < 3) erros.push(['nome', 'Informe o nome com pelo menos 3 letras.']);
  else if (!/^[\p{L}][\p{L}' .-]*$/u.test(nome)) erros.push(['nome', 'Use apenas letras, espaços, apóstrofo ou hífen.']);
  if (idadeTxt === '') erros.push(['idade', 'Informe a idade.']);
  else if (!Number.isInteger(idade) || idade < 16 || idade > 80) erros.push(['idade', 'Idade inteira entre 16 e 80.']);
  if (salTxt === '') erros.push(['salario', 'Informe o salário.']);
  else if (!Number.isFinite(salario) || salario <= 0) erros.push(['salario', 'O salário deve ser maior que zero.']);
  else if (salario > 10000000) erros.push(['salario', 'Valor acima do limite aceito.']);
  if (cargo.length < 3) erros.push(['cargo', 'Informe o cargo com pelo menos 3 letras.']);

  if (erros.length) {
    erros.forEach(([k, msg]) => {
      campos[k].setAttribute('aria-invalid', 'true');
      campos[k].setAttribute('aria-describedby', `${k}-erro`);
      $(`#${k}-erro`).textContent = msg;
    });
    campos[erros[0][0]].focus();
    const caixa = $('.modal__box', modal);
    caixa.classList.remove('shake');
    void caixa.offsetWidth;
    caixa.classList.add('shake');
    return null;
  }
  return { nome, idade, cargo, salario };
};

const atualizarPreview = () => {
  const v = Number(campos.salario.value.trim().replace(',', '.'));
  if (!campos.salario.value.trim() || !Number.isFinite(v) || v <= 0) { preview.textContent = ''; preview.className = 'modal__hint'; return; }
  const acima = v > LIMITE_SALARIO;
  preview.className = `modal__hint ${acima ? 'is-up' : ''}`;
  preview.textContent = acima
    ? `${brl(v)}: entra no relatório de salários acima de R$ 5.000.`
    : `${brl(v)}: fica fora do relatório de salários acima de R$ 5.000.`;
};
campos.salario.oninput = function () { atualizarPreview(); };
Object.entries(campos).forEach(([k, campo]) => {
  campo.addEventListener('input', function () {
    if (campo.getAttribute('aria-invalid')) { campo.removeAttribute('aria-invalid'); $(`#${k}-erro`).textContent = ''; }
  });
});

const abrirFormulario = (f = null) => {
  form.reset();
  limparErros();
  emEdicao = f;
  $('#modal-title').textContent = f ? `Editar ${f.nome}` : 'Novo membro da equipe';
  $('#modal-kicker').innerHTML = f ? `<b>Ajuste</b> · ID ${id2(f.id)}_` : '<b>Novo</b> cadastro_';
  $('.btn__label', btnSalvar).textContent = f ? 'Salvar alterações' : 'Cadastrar';
  if (f) {
    campos.nome.value = f.nome;   // leitura pelos getters
    campos.idade.value = f.idade;
    campos.cargo.value = f.cargo;
    campos.salario.value = f.salario;
  }
  atualizarPreview();
  abrirModal(modal);
  campos.nome.focus();
};

form.onsubmit = function (event) {
  event.preventDefault();
  if (btnSalvar.classList.contains('is-loading')) return;
  const dados = validar();
  if (!dados) { avisar('Confira os campos', 'Há dados inválidos no formulário.', 'erro'); return; }

  btnSalvar.classList.add('is-loading');
  btnSalvar.disabled = true;
  setTimeout(function () {
    try {
      if (emEdicao) {
        const f = atualizar(emEdicao.id, dados);
        ultimoAlterado = f.id;
        console.log('[Pit Wall] Funcionário atualizado:', f.toString());
        avisar('Cadastro atualizado', f.toString());
      } else {
        const f = adicionar(dados);
        ultimoAlterado = f.id;
        console.log('[Pit Wall] Funcionário cadastrado:', f.toString());
        avisar('Membro cadastrado', f.toString());
      }
      emEdicao = null;
      fecharModal(modal);
      $('#busca').value = '';
      atualizarTudo();
    } catch (erro) {
      avisar('Não foi possível salvar', erro.message, 'erro');
    } finally {
      btnSalvar.classList.remove('is-loading');
      btnSalvar.disabled = false;
    }
  }, 450);
};

$$('[data-action="novo"]').forEach((b) => { b.onclick = function () { abrirFormulario(); }; });

/* ==================================================================
 * Exclusão
 * ================================================================== */
const modalConfirmar = $('#modal-confirmar');

$('#btn-confirmar').onclick = function () {
  const f = paraExcluir;
  if (!f) return;
  fecharModal(modalConfirmar);
  const linha = $(`tr[data-id="${f.id}"]`);
  const concluir = () => {
    remover(f.id);
    console.log('[Pit Wall] Funcionário excluído:', f.toString());
    avisar('Membro removido', f.nome, 'info');
    paraExcluir = null;
    atualizarTudo();
  };
  if (linha && !reduzMovimento()) { linha.classList.add('is-leaving'); setTimeout(concluir, 380); }
  else concluir();
};

/* ==================================================================
 * Tabela
 * ================================================================== */
const tbody = $('#tabela-funcionarios');

const botaoLinha = (rotulo, classe, nome) =>
  h('button', { type: 'button', class: `row-btn ${classe}`, 'aria-label': `${rotulo} ${nome}` }, rotulo);

const renderTabela = () => {
  const termo = $('#busca').value;
  const lista = buscar(termo);
  const maior = Math.max(...funcionarios.map((f) => f.salario), 1);

  tbody.replaceChildren();
  const vazio = lista.length === 0;
  $('#empty').hidden = !vazio;
  $('#monitor').classList.toggle('is-empty', vazio);
  if (vazio && funcionarios.length) {
    $('#empty-title').textContent = 'Nada encontrado.';
    $('#empty-text').textContent = `Nenhum membro corresponde a "${termo.trim()}". Tente outro nome ou ID.`;
  } else if (vazio) {
    $('#empty-title').textContent = 'Box vazio.';
    $('#empty-text').textContent = 'Nenhum membro cadastrado. Cadastre o primeiro ou carregue os dados ilustrativos.';
  }
  $('#busca-total').textContent = termo.trim() ? `${lista.length} de ${funcionarios.length}` : '';

  lista.forEach((f, i) => {
    const btnEditar = botaoLinha('Editar', 'row-btn--edit', f.nome);
    const btnExcluir = botaoLinha('Excluir', 'row-btn--del', f.nome);

    // Ex. 2 e 3: eventos onclick com funções anônimas
    btnEditar.onclick = function () {
      console.log('[Pit Wall] Editando:', f.toString());
      abrirFormulario(buscarPorId(f.id));
    };
    btnExcluir.onclick = function () {
      paraExcluir = buscarPorId(f.id);
      $('#confirmar-texto').textContent = `${f.nome} (${f.cargo}) sai da equipe. Esta ação não pode ser desfeita.`;
      abrirModal(modalConfirmar);
      $('#btn-confirmar').focus();
    };

    const acima = f.salario > LIMITE_SALARIO;
    tbody.append(h('tr', { class: `row${f.id === ultimoAlterado ? ' is-new' : ''}`, 'data-id': f.id, style: `--i: ${i}` },
      h('td', { class: 'row__id', 'data-label': 'ID' }, h('span', { text: id2(f.id) })),
      h('th', { class: 'row__name', scope: 'row', 'data-label': 'Nome' }, f.nome),
      h('td', { class: 'row__age', 'data-label': 'Idade' }, `${f.idade} anos`),
      h('td', { class: 'row__role', 'data-label': 'Cargo' }, f.cargo),
      h('td', { class: 'row__pay', 'data-label': 'Salário' },
        h('span', { class: `pay${acima ? ' pay--up' : ''}` },
          h('b', { text: brl(f.salario) }),
          h('span', { class: 'pay__bar', 'aria-hidden': 'true' }, h('i', { style: `width: ${(f.salario / maior) * 100}%` })))),
      h('td', { class: 'row__actions' }, btnEditar, btnExcluir)));
  });
  ultimoAlterado = null;
};

$('#busca').oninput = function () { renderTabela(); };

/* ==================================================================
 * Painel (KPIs do hero)
 * ================================================================== */
const renderPainel = () => {
  animarValor($('[data-kpi="total"]'), funcionarios.length, (v) => Math.round(v));
  animarValor($('[data-kpi="folha"]'), Relatorios.folhaTotal(funcionarios), (v) => brl(v, 0));
  const media = $('[data-kpi="media"]');
  if (funcionarios.length) animarValor(media, Relatorios.mediaSalarial(funcionarios), (v) => brl(v, 0));
  else { media.textContent = '–'; media.dataset.valor = 0; }
};

/* ==================================================================
 * Ex. 4 — Relatórios
 * ================================================================== */
const rel = (n) => $(`[data-rel="${n}"]`);
const itemVazio = (t) => h('li', { class: 'list__empty', text: t });

const renderRelatorios = () => {
  const n = funcionarios.length;

  // 1. Salário > R$ 5.000 (filter)
  const acima = Relatorios.salarioAcimaDe(funcionarios);
  rel('acima-total').textContent = `${acima.length}`;
  const lista = rel('acima');
  lista.replaceChildren();
  if (!acima.length) lista.append(itemVazio(n ? 'Ninguém acima de R$ 5.000.' : 'Sem membros cadastrados.'));
  acima.forEach((f) => lista.append(h('li', {}, h('span', { text: f.nome }), h('b', { text: brl(f.salario, 0) }))));

  // 2. Média salarial (reduce)
  const media = Relatorios.mediaSalarial(funcionarios);
  rel('media').textContent = n ? brl(media) : '–';
  if (n) {
    const sal = funcionarios.map((f) => f.salario);
    const min = Math.min(...sal);
    const max = Math.max(...sal);
    rel('min').textContent = `mín. ${brl(min, 0)}`;
    rel('max').textContent = `máx. ${brl(max, 0)}`;
    rel('media-mark').style.left = `${max === min ? 50 : ((media - min) / (max - min)) * 100}%`;
    rel('media-foot').textContent = `Calculada sobre ${n} ${n === 1 ? 'membro' : 'membros'}.`;
  } else {
    rel('min').textContent = 'mín.';
    rel('max').textContent = 'máx.';
    rel('media-mark').style.left = '50%';
    rel('media-foot').textContent = 'Sem membros cadastrados.';
  }

  // 3. Cargos únicos (new Set)
  const cargos = Relatorios.cargosUnicos(funcionarios);
  rel('cargos-total').textContent = `${cargos.length}`;
  const chips = rel('cargos');
  chips.replaceChildren();
  if (!cargos.length) chips.append(itemVazio('Sem cargos cadastrados.'));
  cargos.forEach((c) => chips.append(h('li', { class: 'chip', text: c })));

  // 4. Nomes em maiúsculo (map)
  const nomes = Relatorios.nomesMaiusculo(funcionarios);
  rel('nomes-total').textContent = `${nomes.length}`;
  const caps = rel('nomes');
  caps.replaceChildren();
  if (!nomes.length) caps.append(itemVazio('Sem membros cadastrados.'));
  nomes.forEach((nome) => caps.append(h('li', { text: nome })));
};

/* Abas: destacam um relatório e registram o resultado no console */
const tabs = $$('.tab');
const ativarAba = (tab) => {
  tabs.forEach((t) => {
    const ativo = t === tab;
    t.classList.toggle('is-active', ativo);
    t.setAttribute('aria-selected', String(ativo));
    t.tabIndex = ativo ? 0 : -1;
  });
  $$('.col').forEach((c) => c.classList.toggle('is-active', c.dataset.panel === tab.dataset.tab));
  const saida = {
    acima: () => Relatorios.salarioAcimaDe(funcionarios).map((f) => f.toString()),
    media: () => brl(Relatorios.mediaSalarial(funcionarios)),
    cargos: () => Relatorios.cargosUnicos(funcionarios),
    nomes: () => Relatorios.nomesMaiusculo(funcionarios),
  };
  console.log(`[Pit Wall] Relatório "${tab.textContent.trim()}":`, saida[tab.dataset.tab]());
};
tabs.forEach((tab, i) => {
  tab.onclick = function () { ativarAba(tab); };
  tab.onkeydown = function (e) {
    const mov = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!mov) return;
    const prox = tabs[(i + mov + tabs.length) % tabs.length];
    prox.focus();
    ativarAba(prox);
  };
});

const atualizarTudo = () => {
  renderTabela();
  renderPainel();
  renderRelatorios();
  const demo = $('#btn-demo');
  if (!funcionarios.length) { demo.disabled = false; $('span', demo).textContent = 'Carregar dados ilustrativos'; }
};

/* ==================================================================
 * Dados ilustrativos (fictícios)
 * ================================================================== */
const DADOS_ILUSTRATIVOS = [
  { nome: 'Renata Albuquerque', idade: 46, cargo: 'Chefe de equipe',          salario: 28500 },
  { nome: 'Tiago Monteverde',   idade: 34, cargo: 'Engenheiro de corrida',    salario: 14200 },
  { nome: 'Juliana Paiva',      idade: 29, cargo: 'Estrategista',             salario: 11800 },
  { nome: 'Bruno Kessler',      idade: 38, cargo: 'Mecânico de box',          salario: 4800 },
  { nome: 'Camila Ventura',     idade: 31, cargo: 'Engenheiro de desempenho', salario: 9600 },
  { nome: 'Léo Sampaio',        idade: 25, cargo: 'Mecânico de box',          salario: 4300 },
  { nome: 'Patrícia Okada',     idade: 41, cargo: 'Aerodinamicista',          salario: 16900 },
  { nome: 'Igor Fontana',       idade: 27, cargo: 'Coordenador de logística', salario: 5000 },
];

$('#btn-demo').onclick = function () {
  const botao = this;
  botao.disabled = true;
  botao.classList.add('is-loading');
  setTimeout(function () {
    DADOS_ILUSTRATIVOS.forEach((d) => adicionar(d));
    console.log('[Pit Wall] Dados ilustrativos carregados:', funcionarios.map((f) => f.toString()));
    botao.classList.remove('is-loading');
    $('span', botao).textContent = 'Dados ilustrativos carregados';
    avisar('Equipe carregada', `${DADOS_ILUSTRATIVOS.length} membros fictícios entraram no box.`, 'info');
    atualizarTudo();
  }, 500);
};

/* ==================================================================
 * Movimento e detalhes
 * ================================================================== */
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  e.target.classList.add('is-in');
  io.unobserve(e.target);
}), { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
$$('.bracket-head, .controls, .monitor, .split-head, .tabs, .cols').forEach((el) => { el.classList.add('reveal'); io.observe(el); });
$$('[data-stagger]').forEach((g) => [...g.children].forEach((c, i) => { c.classList.add('reveal'); c.style.setProperty('--i', i); io.observe(c); }));

const nav = $('#nav');
const aoRolar = () => nav.classList.toggle('is-scrolled', window.scrollY > 40);
window.addEventListener('scroll', aoRolar, { passive: true });
aoRolar();

const linksNav = $$('.nav__links a');
const obsSecao = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) linksNav.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === `#${e.target.id}`));
}), { rootMargin: '-45% 0px -50% 0px' });
['equipe', 'relatorios', 'box'].forEach((id) => obsSecao.observe($(`#${id}`)));

// Relógio do monitor (hora local)
const relogio = $('#clock');
const tique = () => { relogio.textContent = new Date().toLocaleTimeString('pt-BR'); };
tique();
setInterval(tique, 1000);

if (reduzMovimento()) $$('animateMotion').forEach((a) => a.remove());

$$('[data-foto]').forEach((slot) => {
  const caminho = typeof FOTOS !== 'undefined' ? FOTOS[slot.dataset.foto] : null;
  if (!caminho) return;
  slot.style.backgroundImage = `url("${caminho}")`;
  slot.classList.add('has-foto');
});

atualizarTudo();
console.log('[Pit Wall] Sistema pronto.');

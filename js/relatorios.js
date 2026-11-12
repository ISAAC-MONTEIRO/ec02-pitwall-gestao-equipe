/**
 * Exercício 4 — Relatórios com métodos de array (streams JS).
 * Funções puras com arrow functions: recebem o array e devolvem o resultado.
 */
const LIMITE_SALARIO = 5000;

const Relatorios = {
  /** Funcionários com salário maior que R$ 5.000 — filter */
  salarioAcimaDe: (funcionarios, limite = LIMITE_SALARIO) =>
    funcionarios.filter((f) => f.salario > limite),

  /** Média salarial — reduce */
  mediaSalarial: (funcionarios) =>
    funcionarios.length === 0
      ? 0
      : funcionarios.reduce((soma, f) => soma + f.salario, 0) / funcionarios.length,

  /** Cargos únicos, sem repetição — map + new Set() */
  cargosUnicos: (funcionarios) => [...new Set(funcionarios.map((f) => f.cargo))],

  /** Lista de nomes em maiúsculo — map */
  nomesMaiusculo: (funcionarios) => funcionarios.map((f) => f.nome.toUpperCase()),

  /** Folha mensal (apoio ao painel) — reduce */
  folhaTotal: (funcionarios) => funcionarios.reduce((soma, f) => soma + f.salario, 0),
};

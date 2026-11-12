/**
 * Exercício 1 — Classe Funcionario
 * Atributos privados, construtor, métodos de acesso (get/set) e toString().
 * Exercício 2 — atualizar() usa os setters da própria classe para alterar os dados.
 */
class Funcionario {
  static #proximoId = 1;

  #id;
  #nome;
  #idade;
  #cargo;
  #salario;

  constructor(nome, idade, cargo, salario) {
    this.#id = Funcionario.#proximoId++;
    // Os setters validam cada valor já na construção
    this.nome = nome;
    this.idade = idade;
    this.cargo = cargo;
    this.salario = salario;
  }

  /* ---------- get ---------- */
  get id() { return this.#id; }
  get nome() { return this.#nome; }
  get idade() { return this.#idade; }
  get cargo() { return this.#cargo; }
  get salario() { return this.#salario; }

  /* ---------- set ---------- */
  set nome(valor) {
    const nome = String(valor ?? '').trim().replace(/\s+/g, ' ');
    if (nome.length < 3) throw new Error('Nome deve ter ao menos 3 caracteres.');
    this.#nome = nome;
  }

  set idade(valor) {
    const idade = Number(valor);
    if (!Number.isInteger(idade) || idade < 16 || idade > 80) throw new Error('Idade deve ser um inteiro entre 16 e 80.');
    this.#idade = idade;
  }

  set cargo(valor) {
    const cargo = String(valor ?? '').trim().replace(/\s+/g, ' ');
    if (cargo.length < 3) throw new Error('Cargo deve ter ao menos 3 caracteres.');
    this.#cargo = cargo;
  }

  set salario(valor) {
    const salario = Number(valor);
    if (!Number.isFinite(salario) || salario <= 0) throw new Error('Salário deve ser maior que zero.');
    this.#salario = Math.round(salario * 100) / 100;
  }

  /** Atualiza os atributos usando os setters (Ex. 2). */
  atualizar({ nome, idade, cargo, salario }) {
    this.nome = nome;
    this.idade = idade;
    this.cargo = cargo;
    this.salario = salario;
    return this;
  }

  toString() {
    const salario = this.#salario.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    return `#${String(this.#id).padStart(2, '0')} ${this.#nome}, ${this.#idade} anos | ${this.#cargo} | ${salario}`;
  }
}

# Pit Wall · Escuderia Vértice (EC02)

Sistema de gestão de funcionários com temática de Fórmula 1. Desenvolvido para o estudo de
caso **EC02 – Sistema de Gestão de Funcionários**. A "startup" do enunciado foi interpretada
como uma escuderia estreante, a Escuderia Vértice, que é fictícia.

HTML, CSS e JavaScript puros, sem frameworks e sem etapa de build.

## Como executar

**Com Docker (desenvolvimento, recarrega ao salvar):**

```bash
docker compose up
# abra http://localhost:8082
```

**Imagem de produção:**

```bash
docker build -t pitwall-ec02 .
docker run --rm -p 8082:80 pitwall-ec02
```

**Dev Container (VS Code):** abra a pasta e escolha *Reopen in Container*. O servidor sobe na porta 8082.

**Sem Docker:** abra o `index.html` direto no navegador.

## Estrutura

```
EC_02/
├── index.html              página, pop-ups e tabela
├── css/style.css           identidade visual, responsividade e animações
├── js/
│   ├── Funcionario.js      Ex. 1 e 2: classe com get/set, toString e atualizar()
│   ├── relatorios.js       Ex. 4: filter, map, reduce e new Set()
│   ├── app.js              Ex. 1, 2 e 3: CRUD, eventos onclick, arrow functions
│   ├── telemetria.js       painel ilustrativo do topo (volta simulada, não usa os cadastros)
│   └── fotos.js            slots opcionais de fotografia
├── assets/img/             fotos (opcionais), ver README da pasta
├── Dockerfile · nginx.conf · docker-compose.yml · .devcontainer/
```

## Requisitos do enunciado e onde estão

| Exercício | Requisito | Implementação |
|---|---|---|
| 1 | Formulário com Nome (text), Idade (number), Cargo (text), Salário (number) | `#modal-funcionario` (pop-up) |
| 1 | Array de objetos da classe `Funcionario` | `let funcionarios = []` em `app.js` |
| 1 | "Cadastrar" adiciona à lista e exibe em `<table>` | `form.onsubmit` e `renderTabela()` |
| 1 | Classe com construtor, get/set e `toString()` | `js/Funcionario.js` (campos privados `#`) |
| 2 | Botão "Excluir" ao lado de cada funcionário | `renderTabela()`, com pop-up de confirmação |
| 2 | "Editar" carrega os dados no formulário e atualiza | `abrirFormulario(f)` lê pelos getters; `atualizar()` grava pelos setters |
| 2 | Eventos `onclick` com funções anônimas | `btnEditar.onclick = function () { … }` etc. |
| 3 | Funções anônimas nos cliques | todos os `onclick` de `app.js` |
| 3 | Arrow functions para busca, remoção e atualização | `buscarPorId`, `buscarPorNome`, `buscar`, `remover`, `atualizar` |
| 3 | Mostrar a troca de função anônima tradicional por arrow | comentário e `buscarPorIdTradicional` em `app.js` (abaixo) |
| 4 | Funcionários com salário > R$ 5.000 | `Relatorios.salarioAcimaDe` (filter) |
| 4 | Média salarial | `Relatorios.mediaSalarial` (reduce) |
| 4 | Cargos únicos | `Relatorios.cargosUnicos` (map + `new Set()`) |
| 4 | Nomes em maiúsculo | `Relatorios.nomesMaiusculo` (map) |
| — | Versionado no GitHub e container Docker | repositório Git, `Dockerfile`, `docker-compose.yml`, `.devcontainer/` |

### Ex. 3: de função anônima tradicional para arrow function

```js
// ANTES: função anônima tradicional
const buscarPorId = function (id) {
  return funcionarios.find(function (f) {
    return f.id === id;
  });
};

// DEPOIS: arrow function (sem "function", retorno implícito)
const buscarPorId = (id) => funcionarios.find((f) => f.id === id);
```

As duas versões existem em `app.js` (`buscarPorIdTradicional` e `buscarPorId`). No console
do navegador, `buscarPorIdTradicional(2) === buscarPorId(2)` retorna `true`.

A busca da tela aceita nome (sem diferenciar acentos e maiúsculas) ou ID (`3` ou `#3`).

## Validações

Feitas no formulário e repetidas nos setters da classe:

- Nome: mínimo de 3 letras; só letras, espaço, apóstrofo ou hífen.
- Idade: inteiro entre 16 e 80.
- Cargo: mínimo de 3 caracteres (há sugestões, mas o campo é texto livre, como pede o enunciado).
- Salário: maior que zero, duas casas decimais.

O critério do relatório é **maior que** R$ 5.000; um salário de exatamente R$ 5.000 fica de fora.

## Dados ilustrativos

O botão **Carregar dados ilustrativos** insere 8 membros fictícios. Nomes, cargos e salários
são inventados. Os tempos "0,8s · 1,4s · 2,0s" da seção Box e o traçado de telemetria do topo
são elementos gráficos, não dados.

## Manutenção

- **Cores e tipografia:** tokens no topo de `css/style.css` (`--accent`, `--up`…).
- **Limite do relatório:** `LIMITE_SALARIO` em `js/relatorios.js`.
- **Sugestões de cargo:** `<datalist id="cargos-sugeridos">` em `index.html`.
- **Fotos:** veja `assets/img/README.md`.

## Créditos visuais

Fotografias do Unsplash (Licença Unsplash); autores e links em `assets/img/README.md`.
Ilustrações e texturas (telemetria, fibra de carbono, ícones) feitas em SVG/CSS para este
projeto. Fontes Barlow Condensed e Hanken Grotesk (Google Fonts, licença OFL). Nenhum logotipo da FIA, da Fórmula 1 ou de equipes faz parte da identidade visual;
as fotos de pista podem mostrar carros e patrocinadores reais, apenas como ambientação.

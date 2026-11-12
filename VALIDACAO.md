# Relatório de validação · EC02 (12/11/2026)

Testes automatizados em Chrome (headless, puppeteer-core) sobre a página real, mais build Docker.

## Requisitos acadêmicos

| # | Requisito | Resultado | Evidência |
|---|---|---|---|
| 1 | Formulário com Nome, Idade, Cargo (text) e Salário (number) | Passa | Pop-up `#modal-funcionario` |
| 1 | Array de objetos da classe Funcionario | Passa | `funcionarios[]` |
| 1 | Cadastrar adiciona e exibe em `<table>` | Passa | 0 → 1 linha |
| 1 | Classe com construtor, get/set e toString() | Passa | Campos privados; setters validam |
| 2 | Excluir em cada linha | Passa | 9 → 8 linhas após confirmar |
| 2 | Editar carrega o formulário e atualiza pelos métodos da classe | Passa | Nome carregado; salário 6.200 → 4.000 |
| 2 | onclick com funções anônimas | Passa | Todos os botões |
| 3 | Arrow functions em busca, remoção e atualização | Passa | `buscar`, `remover`, `atualizar` |
| 3 | Comparativo tradicional × arrow | Passa | `buscarPorIdTradicional(2) === buscarPorId(2)` → true |
| 3 | Busca por nome ou ID | Passa | "bruno" → Bruno Kessler; "#3" → Tiago Monteverde |
| 4 | Salário > R$ 5.000 | Passa | 4 nomes; R$ 5.000 exato excluído |
| 4 | Média salarial | Passa | R$ 8.825,00 (conferido à mão) |
| 4 | Cargos únicos (Set) | Passa | 6 cargos, sem repetição |
| 4 | Nomes em maiúsculo | Passa | 8 nomes |
| — | Docker | Passa | `docker build` ok; nginx responde 200 |
| — | GitHub | Passa | Repositório publicado na conta pessoal |

## Interface e experiência

| Item | Resultado |
|---|---|
| Validação com mensagens por campo | Passa |
| Pop-up fecha por Esc, ×, Cancelar e clique fora | Passa |
| Exclusão com confirmação | Passa |
| Estados de carregamento e avisos de sucesso/erro | Passa |
| Busca sem resultado mostra estado vazio próprio | Passa |
| Abas dos relatórios navegáveis por setas | Passa |
| Sem rolagem horizontal em 1440, 768 e 390 px | Passa (0 px) |
| Console sem erros | Passa |

## Pendências

- Nenhuma. Fotos do Unsplash ativas, com créditos em `assets/img/README.md`.

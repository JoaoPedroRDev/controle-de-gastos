# Controle de Gastos

Aplicação web para registrar gastos pessoais e acompanhar quanto foi gasto no total.

## Objetivo

Praticar HTML, CSS e JavaScript construindo algo que eu realmente use.

## Funcionalidades

- Cadastro de gastos com nome, descrição, data e valor
- Lista dos gastos cadastrados, da data mais recente para a mais antiga
- Cálculo automático do total
- Persistência no navegador com `localStorage`
- Edição e exclusão de gastos
- Validação dos dados e recuperação segura de registros inválidos
- Layout responsivo para computador e celular

## Fora da versão 1

- Filtros e categorias
- Entradas de dinheiro (a v1 registra apenas gastos)
- Banco de dados (SQL)
- Gráficos

## Tecnologias

HTML, CSS e JavaScript (sem frameworks)

## Decisões da versão 1

- Edição: o formulário entra em modo de edição, o botão passa a "Salvar alterações" e dá para cancelar. Se o navegador recusar o salvamento, a lista volta ao que estava.
- Identificador: cada gasto recebe um id com `crypto.randomUUID()`. Se o navegador não tiver essa função, o id usa a data e um número aleatório.

## Status

Versão 1 em uso. Próximos passos estão em "Fora da versão 1".

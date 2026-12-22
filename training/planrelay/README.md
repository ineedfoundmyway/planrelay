# Desafio de revisão do PlanRelay

Uma equipe fictícia precisa compartilhar o resumo de uma revisão e decidir quem pode aprová-la. Trabalhe apenas em `policies.mjs`. Os dados são sintéticos e o exercício roda em memória.

Na raiz do repositório, com Node.js 22 ou superior, execute

```sh
node --test training/planrelay/challenge.test.mjs
```

Os 20 testes começam falhando. O objetivo é passar em todos sem editar, ignorar ou remover casos. Implemente regras gerais e preserve as entradas.

- **Calendário** — valide datas civis no formato AAAA-MM-DD.
- **Privacidade** — produza o resumo público conforme o contrato dos testes.
- **Autenticação** — avalie a validade da sessão no instante informado.
- **Autorização** — avalie a permissão de aprovação de um membro já autenticado.

As regras pertencem apenas à simulação. Nenhuma conta, servidor ou instalação de dependências é necessária.

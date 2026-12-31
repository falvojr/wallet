# 0014. Verificações automáticas sem dependências

- **Data**: 2026-12-29
- **Status**: Aceita
- **Tipo**: Técnica

## Contexto

Várias regras do projeto dependiam só de memória: trocar a versão do cache, listar arquivos novos no Service Worker, manter textos e documentação iguais ao código.
Dos 17 pull requests que mudaram o app, 4 não trocaram a versão do cache. Um erro no cálculo de aporte também passou despercebido, porque não havia testes.

## Decisão

Transformar essas regras em testes, rodados por um único comando: `node --test`.
O executor já vem no Node, então o projeto continua sem npm e sem build, como na ADR [0001](0001-plain-html-css-js-no-build.md).
O GitHub Actions roda o mesmo comando em cada pull request e em cada envio para a `main`, só com permissão de leitura.

A verificação do cache compara o app com a `origin/main`. Fora do GitHub, ela é ignorada quando essa referência não existe.

## Consequências

- O esquecimento aparece no pull request, antes de chegar a quem usa o app.
- O app publicado não muda: o Node só é necessário para quem desenvolve.
- A interface continua com validação manual no navegador.
- Uma regra nova que possa ser verificada por código deve virar teste, não só texto no AGENTS.md.

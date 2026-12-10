---
title: Configurações de exibição e redefinições
summary: Esmaecimento do código inativo, histórico recente, redefinir configurações e dados, depuração
section: analysis
order: 20
updated: 2026-12-09
aliases: [intellisense-general-tab, intellisense-cache-and-reset]
---

Abra com o botão **Configurações de exibição** (controles deslizantes) na barra à esquerda.

[![Painel de configurações de exibição](/images/ide-help/display.webp)](/images/ide-help/display.webp)

## Esmaecer código inativo

Ativado por padrão. Esmaece os blocos `#if` que as palavras-chave atuais não compilam e deixa em cinza os símbolos dentro deles. Desative para ver todos os blocos nas mesmas cores. Quais blocos compilam depende das configurações em [Analisador e palavras-chave](?doc=analyzer-keywords). O mesmo botão fica no topo do painel Analisador.

## Histórico recente

Salva as abas que você tinha abertas e o estado das páginas Espaços de trabalho, Grafo, Documentos e Índice, e as abre de novo na próxima vez. Um histórico salvo que não corresponde mais aos dados do site (depois de uma publicação que mudou arquivos, por exemplo) é descartado sozinho. **Limpar histórico** limpa só esse histórico.

## Redefinir configurações

Restaura os padrões por grupo. O **Redefinir** de cada linha afeta só aquele grupo; **Redefinir tudo**, no topo, restaura os quatro de uma vez. Não mexe nos arquivos dos espaços de trabalho, no histórico recente nem na depuração.

- **Exibição**: volta a esmaecer o código inativo.
- **Palavras-chave**: a predefinição de shader, o ambiente de renderização (incluindo a plataforma) e as palavras-chave que você adicionou.
- **Pontes do analisador**: o contexto do analisador (host e passe) salvo para cada arquivo. Para redefinir só o arquivo atual, use **Redefinir shader e passe** no painel do analisador.
- **Layout**: o zoom do código (telas largas e estreitas, cada uma) e a largura do painel lateral.

## Dados dos espaços de trabalho

**Redefinir dados** exclui todos os arquivos dos espaços de trabalho, os vínculos do analisador, as abas dos espaços de trabalho e as sessões de edição. Não dá para desfazer, então exporte antes como ZIP os arquivos de que precisa.

## Depuração — Rastreamento em tempo de execução

Para desenvolvedores. Ativado, registra no console do navegador o que a página e o worker de análise fazem. Vale na hora, sem recarregar, e Redefinir configurações não mexe nele. Ao relatar um problema, um log do console facilita muito achar a causa.

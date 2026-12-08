---
title: Grafo — relações de include
summary: Expanda as relações de include em torno de um arquivo
section: reading
order: 40
updated: 2026-12-08
---

O **Grafo** desenha as relações `#include` em torno de um arquivo (a raiz) como nós e linhas. Use-o para ver quais cabeçalhos um shader inclui ou, ao contrário, quem usa um cabeçalho.

[![Grafo com Lit.shader como raiz e os controles do grafo](/images/ide-help/graph.webp)](/images/ide-help/graph.webp)

## Escolher a raiz

- Clique em um arquivo no painel de arquivos à esquerda e ele vira a raiz. Os arquivos do espaço de trabalho ficam no topo, em `Assets`.
- Ou procure um caminho com **Pesquisa de arquivos** no canto superior esquerdo (abas Todos, Shader, HLSL e Compute).
- Clique duas vezes em um nó para torná-lo a nova raiz; o botão de alvo do nó faz o mesmo. Os botões `‹` `›` no canto superior direito percorrem as raízes visitadas.

## Mover a visão

- Arraste um espaço vazio para mover a visão; dê zoom com a roda do mouse ou o trackpad.
- Botões no canto inferior direito: `−` `+` afastam e aproximam, a porcentagem do meio volta a 100%, o botão de ajustar mostra o grafo inteiro e o alvo centraliza a raiz. Um clique duplo em um espaço vazio também ajusta o grafo inteiro.
- Ao trocar a raiz ou a direção, o grafo inteiro aparece se couber em um tamanho legível; senão, a raiz fica no centro.
- Muito afastado, um nó mostra só o nome do arquivo, grande.
- A faixa no canto inferior esquerdo diz o que você está vendo: a raiz, a direção a profundidade e o número de arquivos.

## Nós

- Um nó mostra o tipo (SHADER, HLSL…), o nome do arquivo e o caminho do pacote. Um clique em um nó o mantém destacado com suas linhas; um clique em um espaço vazio solta.
- O botão de seta abre o arquivo na página Shaders. O botão de lixeira tira o nó do grafo por enquanto (a raiz não pode ser removida).
- Os arquivos do espaço de trabalho (`Assets/…`) também aparecem no grafo: nós com borda verde tracejada, cujos includes são resolvidos pelas mesmas regras da análise do editor. O botão de seta desses nós abre o arquivo na página Workspaces.
- `x2` ou `x6` sobre uma linha significa que o mesmo include aparece várias vezes.

## Controles do grafo

Abra o painel com o botão **Controles do grafo** no canto superior direito; `Esc` fecha.

- **Inclui**: expande na direção dos arquivos que a raiz inclui. **Incluído por**: expande na direção dos arquivos que incluem a raiz.
- **Todas as arestas de inclusão**: desenha também, em laranja, os include fora da árvore (linhas para um arquivo incluído de vários lugares).
- **Profundidade**: quantos níveis expandir. Se o grafo ficar grande demais, baixe para 1 ou 2. Grafos com mais de 1000 nós são cortados.
- **Legenda**: o que significam a raiz, os tipos de arquivo e as cores das linhas.
- **Avançado: layout e movimento** (recolhido no início): Centro, Repulsão, Ligação, Radial e Distância da ligação da simulação, e FPS. O botão de atualizar restaura o layout e as configurações.

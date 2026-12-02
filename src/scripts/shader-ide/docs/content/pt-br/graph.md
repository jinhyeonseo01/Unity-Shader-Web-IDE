---
title: Grafo — relações de include
summary: Expanda as relações de include em torno de um arquivo
section: reading
order: 40
updated: 2026-12-03
---

O **Grafo** desenha as relações `#include` em torno de um arquivo (a raiz) como nós e linhas. Use-o para ver quais cabeçalhos um shader inclui ou, ao contrário, quem usa um cabeçalho.

[![Grafo com Lit.shader como raiz e os controles do grafo](/images/ide-help/graph.webp)](/images/ide-help/graph.webp)

## Escolher a raiz

- Clique em um arquivo no painel Arquivos à esquerda e ele vira a raiz.
- Ou pesquise um caminho com **Pesquisa de arquivos** no canto superior esquerdo (abas Todos, Shader, HLSL e Compute).
- O botão de alvo de um nó faz dele a nova raiz. Os botões `‹` `›` no canto superior direito percorrem as raízes visitadas.

## Nós

- Um nó mostra o tipo (SHADER, HLSL…), o nome do arquivo e o caminho no pacote. O nó raiz tem cor própria.
- O botão de seta abre o arquivo na página Shaders. O botão de lixeira tira o nó do grafo por enquanto (a raiz não pode ser removida).
- `x2` ou `x6` em uma linha significa que o mesmo include aparece várias vezes.

## Controles do grafo

Abra o painel com o botão **Controles do grafo** no canto superior direito.

- **Downstream**: expandir em direção aos arquivos que a raiz inclui. **Upstream**: expandir em direção aos arquivos que incluem a raiz.
- **Referências**: desenhar também as outras linhas de include entre os nós expandidos.
- **Profundidade**: quantos níveis expandir. Se o grafo ficar grande demais, baixe para 1 ou 2. Grafos com mais de 1000 nós são cortados.
- **Layout** (Centro, Repulsão, Ligação, Radial, Dist. ligação) e **FPS** ajustam a simulação do layout. O botão de atualizar redefine o layout e as configurações.

Use a roda do mouse para dar zoom e arraste uma área vazia para mover a visualização.

---
title: Espaços de trabalho
summary: Escreva e altere shaders em uma pasta Assets virtual dentro do navegador
section: workspace
order: 10
updated: 2026-12-03
aliases: [workspace-files]
---

Os **Espaços de trabalho** dão a você uma pasta `Assets/` virtual no navegador para escrever shaders. Inclua os shaders dos pacotes e ir para a definição, as informações ao passar o ponteiro, o autocompletar e a análise de palavras-chave funcionam como na página Shaders. Nenhum projeto real da Unity é tocado.

[![Editando um shader em um espaço de trabalho](/images/ide-help/workspaces.webp)](/images/ide-help/workspaces.webp)

## Para começar

1. Abra **Espaços de trabalho** no menu superior.
2. Use **Novo arquivo** e **Nova pasta** no cabeçalho do painel Arquivos, ou clique com o botão direito em uma pasta. Digite o nome na árvore e pressione `Enter`; `Esc` cancela.
3. Com o modo da barra de ferramentas em **Edição**, você pode alterar o arquivo na hora. **Leitura** o deixa somente leitura.
4. As alterações são salvas no navegador enquanto você digita. `Ctrl(Cmd)+S` salva o estado atual imediatamente.

## Vários espaços de trabalho

O nome do espaço de trabalho, à direita da linha `Assets`, abre o menu de espaços de trabalho: escolha um para trocar para ele (o aberto fica marcado), ou crie, renomeie ou exclua um. Sempre sobra pelo menos um espaço de trabalho.

## Modelos de arquivo

| Modelo | Começa com |
|---|---|
| `.shader` (URP Unlit) | O padrão para `.shader`. Um shader sem iluminação no formato do URP Unlit.shader: textura, cor, alpha clip, neblina e passes DepthOnly e DepthNormalsOnly |
| `.shader` (URP Simple Lit, Blinn-Phong) | Um shader iluminado com sombras, luzes adicionais e GI de probes, mais os passes ShadowCaster, DepthOnly, DepthNormalsOnly e Meta |
| `.shader` (uGUI Image / Canvas UI) | Um shader de UI que trata o stencil de Mask, `UNITY_UI_CLIP_RECT` e `UNITY_UI_ALPHACLIP` |
| `.shader` (URP Fullscreen Blit / PostFX) | Um efeito de tela cheia sobre o `Blit.hlsl` do Core (`Vert`, `_BlitTexture`) |
| `.shader` (URP Particles Unlit) | Um shader de partículas escrito por inteiro no arquivo: cor de vértice, modo de mistura, neblina e partículas suaves |
| `.urtshader` (Unified RT wrapper) | Um ponto de entrada de Unified Ray Tracing e um `.hlsl` incluído ao lado |
| `.hlsl` (URP helper include) | Um auxiliar de luz principal usando `Core.hlsl` e `Lighting.hlsl` |
| `.hlsl` (Shader Graph Custom Function) | Uma função personalizada do Shader Graph no modo File (`_float` e `_half`) |
| `.hlsli` / `.cginc` | Um auxiliar compartilhado com include guard |
| `.compute` (RWTexture kernel) | Um exemplo de kernel `CSMain` |
| `.txt` | Um arquivo vazio |

Você pode salvar arquivos `.shader`, `.urtshader`, `.hlsl`, `.hlsli`, `.cginc`, `.compute` e `.txt`; um nome sem uma dessas extensões recebe `.hlsl`. **Novo arquivo** começa com o modelo padrão da extensão digitada. **Novo a partir de modelo**, no menu de contexto, começa de qualquer modelo acima, com o nome do arquivo selecionado para você mudar.

## Trabalhar com a árvore de arquivos

Com o foco no painel Arquivos:

- `F2` renomeia no lugar (o nome sem a extensão fica selecionado), `Delete` ou `Backspace` exclui (após uma confirmação).
- `Ctrl(Cmd)+C` / `X` / `V` copiam, recortam e colam; `Ctrl(Cmd)+D` duplica.
- `Ctrl(Cmd)+Shift+C` copia o caminho relativo (`Assets/...`).
- Arraste e solte para mover. O menu de contexto tem Novo arquivo, Novo a partir de modelo, Nova pasta, Recortar, Copiar, Colar, Duplicar, Copiar caminho relativo, Renomear, Excluir, Recolher tudo e Expandir tudo.
- `Ctrl(Cmd)` e `Shift` selecionam vários itens. Atalhos e comandos de menu valem para o último selecionado.

A raiz `Assets` não pode ser renomeada nem excluída.

## Alterar um arquivo de pacote — Copiar para o espaço de trabalho

Os arquivos da página Shaders são somente leitura. Clique com o botão direito em uma aba ou em um arquivo da lista → **Copiar para o espaço de trabalho** copia o arquivo para `Assets/Localized/...` e muda para os espaços de trabalho. `<URP>/Shaders/Lit.shader`, por exemplo, vira `Assets/Localized/URP/Shaders/Lit.shader`. O original fica como está, e você experimenta na cópia.

## Caminhos de include

- Inclua arquivos de pacote com o mesmo caminho da Unity: `#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"`.
- Entre arquivos do espaço de trabalho, use um caminho relativo (`#include "ToonLighting.hlsl"`, `"../Common.hlsl"`) ou um caminho `Assets/...`. **Copiar caminho relativo** na árvore dá o caminho exato.

## Exportar e carregar um ZIP

- **Exportar ZIP** (menu **⋯** do explorador): baixa o espaço de trabalho inteiro como ZIP. Os caminhos no ZIP omitem `Assets/`.
- **Carregar ZIP** (menu **⋯** do explorador): escolha um ZIP e depois os tipos de arquivo a importar. Arquivos no mesmo caminho são sobrescritos.

## Compartilhar com link ou incorporação

Nos espaços de trabalho, **Copiar link** e **Copiar incorporação** compactam os arquivos do espaço de trabalho no endereço, então quem abrir recebe os mesmos arquivos. Uma incorporação é somente leitura por padrão; adicione `embedMode=editable` ao endereço para tornar editável a incorporação de um espaço de trabalho. Um espaço de trabalho grande gera um endereço longo que apps de chat podem cortar, então envie um ZIP no lugar.

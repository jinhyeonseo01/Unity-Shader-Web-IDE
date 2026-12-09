---
title: Analisador e palavras-chave
summary: Shader host e passe, ambiente de renderização, predefinições e palavras-chave individuais, e código esmaecido
section: analysis
order: 10
updated: 2026-12-09
aliases: [intellisense-analyzer-host-pass, intellisense-direct-links-and-macros, intellisense-detailed-settings]
---

Um shader da Unity compila de um jeito diferente para cada combinação de palavras-chave. Se uma palavra-chave declarada como `#pragma multi_compile _ _MAIN_LIGHT_SHADOWS_CASCADE` está ativa decide quais blocos `#if` entram e quais ficam de fora. O IDE avalia os `#if` com as palavras-chave que você escolheu e **esmaece os blocos que não compilam**. Ir para a definição e as informações ao passar o ponteiro também seguem o ramo ativo.

[![Blocos #if que não compilam com as palavras-chave atuais ficam esmaecidos](/images/ide-help/inactive-code.webp)](/images/ide-help/inactive-code.webp)

O **Analisador** é onde você escolhe essas palavras-chave.

## Abrir o analisador

- O botão **Analisador** (uma lupa) na barra à esquerda. Ele abre no painel lateral; clique de novo para recolher. Em telas estreitas o botão fica na ponta esquerda da barra de ferramentas do editor, e o analisador abre como uma gaveta sobre o editor.
- O botão **Esmaecer código inativo** no topo do painel é a mesma configuração de [Configurações de exibição](?doc=display-settings), então você pode ligá-lo e desligá-lo enquanto troca as palavras-chave.

[![Painel do analisador](/images/ide-help/analyzer.webp)](/images/ide-help/analyzer.webp)

## .shader host e passe

Um cabeçalho `.hlsl` não conhece suas palavras-chave sozinho: quem as declara é o passe do shader que o inclui.

- **.shader host**: o shader que usa este cabeçalho. No início, é aquele em que o índice analisa o cabeçalho. `LitForwardPass.hlsl`, por exemplo, recebe `Lit.shader`.
- **Passe**: os passes desse shader que incluem este arquivo, com nome e tag LightMode. **Automático** é o passe que o índice usa: primeiro um passe Forward; se não houver, o que tem menos arquivos (`Automático: ForwardLit (UniversalForward)`). Escolha outro passe para analisar o arquivo nele.
- A caixa azul abaixo resume o contexto em que o arquivo está sendo analisado agora.
- Um arquivo `.shader` tem seus próprios passes, então não precisa de host.
- Um cabeçalho que nenhum passe de shader inclui, e um arquivo do espaço de trabalho, são analisados sozinhos e não têm host.

## Ambiente de renderização

Em **Ambiente de renderização**, na aba **Predefinições · Ambiente de renderização** da caixa **Conexão de macros**, você escolhe as configurações como no inspetor do URP Asset na Unity. O IDE analisa com as palavras-chave da URP e os defines de plataforma que essas configurações ativam.

- **Plataforma**: a API gráfica para a qual você compila (D3D11, Vulkan Android, Metal iOS…). Cada plataforma muda os defines que a Unity adiciona (`SHADER_API_*`, `UNITY_NO_DXT5nm` etc.). Plataformas que não puderam ser medidas diretamente aparecem marcadas como **inferida**.
- **Predefinição de ambiente**: **PC Forward+** (o PC_RPAsset do modelo da URP), o mesmo asset com outro caminho de renderização (**PC Forward**, **PC Deferred**, **PC Deferred+**), **Mobile Forward** (Mobile_RPAsset) e **Desativada** (sem palavras-chave da URP). Mude qualquer valor abaixo e ela vira **Personalizada**. As suposições sobre a cena, a plataforma e as configurações de Player · Graphics continuam como estão.
- **Rendering / Lighting / Shadows / Renderer Features / Other**: configurações do URP Asset e do renderer: caminho de renderização (Forward, Forward+, Deferred, Deferred+), luzes adicionais, cascatas de sombra, SSAO, decalques e mais.
- **Player · Graphics**: configurações do motor que não são palavras-chave, como espaço de cor e codificação de normal map.
- **Suposições sobre a cena**: o que as configurações sozinhas não decidem: se a luz principal projeta sombras, se uma luz tem cookie, o modo de iluminação das luzes Mixed, neblina e assim por diante.

O resumo abaixo lista as palavras-chave que este ambiente ativa no passe Forward. Passe o ponteiro sobre uma palavra-chave para ver quais configurações a ativaram. Outros passes, como GBuffer e DepthNormals, são analisados com as palavras-chave adequadas a eles (Deferred ativa `_RENDER_PASS_ENABLED` só no passe GBuffer, por exemplo).

Ative ou desative na aba **Macros individuais** uma palavra-chave que o ambiente decide e ela fica como **substituição**; o resumo lista as palavras-chave substituídas. **Limpar substituições** volta aos valores do ambiente. O ambiente de renderização é salvo neste navegador e faz parte da exportação das configurações de macros.

## Predefinições de material e shader

A predefinição **Material e shader**, no topo da mesma aba, escolhe as palavras-chave que o material e o objeto ativam. Ela não mexe no ambiente de renderização, então qualquer predefinição combina com qualquer predefinição de ambiente.

| Predefinição | Passe | O que ativa |
|---|---|---|
| None | — | Nenhuma palavra-chave de material |
| Lit | Lit ForwardLit | GPU instancing, mapas normal, metallic, occlusion e emission |
| ComplexLit | ComplexLit ForwardLit | Lit mais clear coat (`_CLEARCOAT`) |
| Terrain Lit | TerrainLit ForwardLit | Lightmaps, normal maps e mask maps, mistura por altura, normais de terreno por pixel |
| Lit + Lightmaps | Lit ForwardLit | Lit em um objeto com lightmap (`LIGHTMAP_ON`, lightmaps direcionais). Para Shadowmask, ajuste **Modo de iluminação das luzes Mixed** nas suposições sobre a cena |
| Lit + DOTS Instancing | Lit ForwardLit | DOTS instancing (Entities Graphics) em vez de GPU instancing |
| Lit + Motion Vectors | Lit MotionVectors | GPU instancing, LOD cross-fade, velocidade pré-calculada |
| Lit + XR Single Pass | Lit ForwardLit | Lit mais XR Single Pass Instanced (`STEREO_INSTANCING_ON`) |
| Unlit | Unlit Unlit | GPU instancing |
| SimpleLit | SimpleLit ForwardLit | GPU instancing, mapas normal, specular e emission |
| BakedLit | BakedLit BakedLit | GPU instancing, normal map, lightmaps (`LIGHTMAP_ON`, lightmaps direcionais) |
| Particles Unlit | ParticlesUnlit ForwardLit | Superfície transparente, partículas suaves |
| Particles Lit | ParticlesLit ForwardLit | Superfície transparente, normal map, partículas suaves |
| SpeedTree8 | SpeedTree8 ForwardLit | GPU instancing, melhor qualidade de vento, normal map, variação de matiz |

Outras configurações são uma predefinição de ambiente mais um ajuste: Deferred e Deferred+ são predefinições de ambiente, decalques ficam em **Renderer Features**, a rotação de reflection probes em **Other**, os Adaptive Probe Volumes em **Lighting**, e uma luz com cookie é uma suposição sobre a cena.

Mude uma palavra-chave depois de escolher uma predefinição e o nome dela vira **Personalizada**. **Exportar configurações de macros** e **Importar configurações de macros** (no topo da caixa **Conexão de macros**) salvam em um arquivo a combinação atual de palavras-chave e o ambiente de renderização (plataforma, configurações, suposições sobre a cena, substituições) e os carregam de volta. Importar um arquivo antigo sem ambiente mantém o ambiente atual; as palavras-chave que diferem dele viram substituições.

## Palavras-chave individuais

[![Lista de macros individuais](/images/ide-help/keywords.webp)](/images/ide-help/keywords.webp)

A aba **Macros individuais** ativa e desativa palavras-chave uma a uma. Clique em uma linha para alterná-la; passe o ponteiro sobre ela para ver a descrição. A caixa de pesquisa no topo fica no lugar enquanto você rola a lista.

- Clique no título de uma seção para recolhê-la ou expandi-la; o número ao lado conta os itens da seção. No início só **Contexto do shader atual** fica expandida, e uma pesquisa expande as seções que têm correspondências.
- **Contexto do shader atual** lista as palavras-chave por linha `#pragma` (grupo de palavras-chave). Um grupo com uma palavra-chave (`multi_compile _ _FOG`) é um interruptor; um grupo com várias é uma lista para escolher uma (**Desativada** ou **Nenhuma** desativa o grupo inteiro). Passe o ponteiro sobre um grupo para ver onde ele é declarado. Uma palavra-chave que o ambiente de renderização ativou mostra **Ativada por** abaixo dela (as configurações, suposições sobre a cena ou a plataforma que a ativaram).

| Seção | O que contém |
|---|---|
| Contexto do shader atual | Todas as palavras-chave que os passes que analisam este arquivo declaram com `#pragma`. As que também estão em uma seção abaixo indicam qual |
| URP Asset / Renderer | Luz principal e luzes adicionais, sombras e sombras suaves, light layers e cookies, o caminho de renderização (cluster light loop, native render pass, normais do G-buffer), rendering layers, LOD cross-fade, saída alfa |
| GI / Probes | Probe volumes, avaliação SH, mistura, box projection e atlas de reflection probes, amostragem bicúbica de lightmaps, mistura Shadowmask e Subtractive |
| Renderer Features | Palavras-chave que uma Renderer Feature ativa: oclusão ambiente e irradiância em espaço de tela, sombras em espaço de tela, decalques DBuffer, reflexos em espaço de tela |
| Estado do objeto / motor | Palavras-chave que o motor define a cada draw: lightmaps no objeto, instancing, modo de neblina, estéreo XR, o passe de sombra de luzes pontuais, visualizações de depuração |
| Material | Palavras-chave que o inspetor do material define (Lit, SimpleLit, ComplexLit, Terrain, Particles), como `_NORMALMAP` e `_EMISSION` |
| Shader Graph | Defines que o Shader Graph escreve nos shaders que gera: `SHADERGRAPH_PREVIEW` (todas as prévias no editor de grafos) e `SHADERGRAPH_PREVIEW_MAIN` (a prévia principal). Ative-os para ler um arquivo Custom Function do jeito que uma prévia o compila. Como as configurações da Unity, eles são definidos mesmo sem declaração |
| Player settings da Unity | Defines que a Unity define a partir das Player settings, não palavras-chave (espaço de cor, codificação de lightmap e normal map, precisão de shader, texturização virtual, pre-transform do Vulkan). Ativados, são definidos como 1 mesmo sem declaração |
| Pós-processamento | Palavras-chave dos passes de pós-processamento, final blit, saída HDR, upscaling e lens flare |
| 2D / Natureza / Utilitários | Palavras-chave de luzes e sprites 2D, SpeedTree, iluminação deferred, SSAO, reflexos em espaço de tela, passes de cópia e blit |
| Personalizadas salvas | Nomes que não estão nas listas, adicionados por você (**Adicionar macro**). Salvas neste navegador |

> Só uma palavra-chave de um grupo (`multi_compile _ A B C`) fica ativa por vez. A lista Contexto do shader atual segue essa regra. Ativar várias palavras-chave do mesmo grupo nas seções abaixo gera uma combinação que a Unity nunca compila.

## Voltar atrás

- **Redefinir ponte** no analisador: volta o host e o passe do arquivo atual para o automático.
- Só as palavras-chave substituídas, para os valores do ambiente: **Limpar substituições** em **Ambiente de renderização**, na aba **Predefinições · Ambiente de renderização**.
- Tudo, incluindo palavras-chave, predefinições e ambiente de renderização, para o estado inicial: **Redefinir tudo** em [Configurações de exibição](?doc=display-settings).

---
title: "Shader Reference Graph Viewer"
description: "Unity urp-17.3.0 include 기반 셰이더 참조 그래프 뷰."
---

# Shader Reference Graph Viewer

## Graph Viewer

<div data-shader-refgraph-root data-viewer-version="urp-17.3.0" class="shader-refgraph-root"></div>

> 조작
> - 휠 스크롤: 확대/축소
> - 휠 클릭 드래그: 화면 이동
> - 좌클릭 드래그(빈 영역): 화면 이동
> - 좌클릭(노드): 포커스
> - 우클릭: 포커스 취소, 시뮬레이션 정지

> TIP
> 선 의미: 실선과 점선은 모두 참조 관계를 의미합니다. 실선은 대표(직접) 참조, 점선은 보조(간접) 참조입니다. 파란색은 include를 호출하는 파일, 노란색은 include되는 파일을 나타냅니다.
> 클릭 시 노드가 이동하여 좌클릭 포커스가 잘 안된다면 빈 공간에 1회 우클릭 후 좌클릭을 해보세요.

> include 관계만을 사용해 하향/역방향 참조를 탐색합니다.

- 생성일: 2026-02-21
- 기본 대상 버전: `urp-17.3.0`
- Code Viewer Index: [../urp-17.3.0/code/index.md](../urp-17.3.0/code/index.md)

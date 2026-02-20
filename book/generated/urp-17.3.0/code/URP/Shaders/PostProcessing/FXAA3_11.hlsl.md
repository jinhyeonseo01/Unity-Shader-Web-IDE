---
title: "Shader Viewer - <URP>/Shaders/PostProcessing/FXAA3_11.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/PostProcessing/FXAA3_11.hlsl`

- 생성일: 2026-02-21
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 2127
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- include 인덱스: [symbols/includes.md](../../../../symbols/includes.md)
- compute 파일 인덱스: [symbols/compute-files.md](../../../../symbols/compute-files.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Index

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `FXAA_PC` | 61 | [go](#mc-fxaa-pc-l61) |
| Macro | `FXAA_HLSL_5` | 62 | [go](#mc-fxaa-hlsl-5-l62) |
| Macro | `FXAA_QUALITY__PRESET` | 63 | [go](#mc-fxaa-quality-preset-l63) |
| Macro | `FXAA_360` | 67 | [go](#mc-fxaa-360-l67) |
| Macro | `FXAA_PS3` | 71 | [go](#mc-fxaa-ps3-l71) |
| Include | `Fxaa3_11.h` | 78 | [go](#in-fxaa3-11-h-l78) |
| Macro | `FXAA_GREEN_AS_LUMA` | 92 | [go](#mc-fxaa-green-as-luma-l92) |
| Macro | `FXAA_GREEN_AS_LUMA` | 133 | [go](#mc-fxaa-green-as-luma-l133) |
| Macro | `FXAA_PS3` | 218 | [go](#mc-fxaa-ps3-l218) |
| Macro | `FXAA_360` | 222 | [go](#mc-fxaa-360-l222) |
| Macro | `FXAA_360_OPT` | 226 | [go](#mc-fxaa-360-opt-l226) |
| Macro | `FXAA_PC` | 234 | [go](#mc-fxaa-pc-l234) |
| Macro | `FXAA_PC_CONSOLE` | 243 | [go](#mc-fxaa-pc-console-l243) |
| Macro | `FXAA_GLSL_120` | 247 | [go](#mc-fxaa-glsl-120-l247) |
| Macro | `FXAA_GLSL_130` | 251 | [go](#mc-fxaa-glsl-130-l251) |
| Macro | `FXAA_HLSL_3` | 255 | [go](#mc-fxaa-hlsl-3-l255) |
| Macro | `FXAA_HLSL_4` | 259 | [go](#mc-fxaa-hlsl-4-l259) |
| Macro | `FXAA_HLSL_5` | 263 | [go](#mc-fxaa-hlsl-5-l263) |
| Macro | `FXAA_GREEN_AS_LUMA` | 285 | [go](#mc-fxaa-green-as-luma-l285) |
| Macro | `FXAA_EARLY_EXIT` | 299 | [go](#mc-fxaa-early-exit-l299) |
| Macro | `FXAA_DISCARD` | 311 | [go](#mc-fxaa-discard-l311) |
| Macro | `FXAA_FAST_PIXEL_OFFSET` | 322 | [go](#mc-fxaa-fast-pixel-offset-l322) |
| Macro | `FXAA_FAST_PIXEL_OFFSET` | 325 | [go](#mc-fxaa-fast-pixel-offset-l325) |
| Macro | `FXAA_FAST_PIXEL_OFFSET` | 328 | [go](#mc-fxaa-fast-pixel-offset-l328) |
| Macro | `FXAA_FAST_PIXEL_OFFSET` | 331 | [go](#mc-fxaa-fast-pixel-offset-l331) |
| Macro | `FXAA_GATHER4_ALPHA` | 341 | [go](#mc-fxaa-gather4-alpha-l341) |
| Macro | `FXAA_GATHER4_ALPHA` | 344 | [go](#mc-fxaa-gather4-alpha-l344) |
| Macro | `FXAA_GATHER4_ALPHA` | 347 | [go](#mc-fxaa-gather4-alpha-l347) |
| Macro | `FXAA_GATHER4_ALPHA` | 350 | [go](#mc-fxaa-gather4-alpha-l350) |
| Macro | `FXAA_CONSOLE__PS3_EDGE_SHARPNESS` | 371 | [go](#mc-fxaa-console-ps3-edge-sharpness-l371) |
| Macro | `FXAA_CONSOLE__PS3_EDGE_SHARPNESS` | 374 | [go](#mc-fxaa-console-ps3-edge-sharpness-l374) |
| Macro | `FXAA_CONSOLE__PS3_EDGE_SHARPNESS` | 377 | [go](#mc-fxaa-console-ps3-edge-sharpness-l377) |
| Macro | `FXAA_CONSOLE__PS3_EDGE_THRESHOLD` | 399 | [go](#mc-fxaa-console-ps3-edge-threshold-l399) |
| Macro | `FXAA_CONSOLE__PS3_EDGE_THRESHOLD` | 401 | [go](#mc-fxaa-console-ps3-edge-threshold-l401) |
| Macro | `FXAA_QUALITY__PRESET` | 431 | [go](#mc-fxaa-quality-preset-l431) |
| Macro | `FXAA_QUALITY__PS` | 445 | [go](#mc-fxaa-quality-ps-l445) |
| Macro | `FXAA_QUALITY__P0` | 446 | [go](#mc-fxaa-quality-p0-l446) |
| Macro | `FXAA_QUALITY__P1` | 447 | [go](#mc-fxaa-quality-p1-l447) |
| Macro | `FXAA_QUALITY__P2` | 448 | [go](#mc-fxaa-quality-p2-l448) |
| Macro | `FXAA_QUALITY__PS` | 452 | [go](#mc-fxaa-quality-ps-l452) |
| Macro | `FXAA_QUALITY__P0` | 453 | [go](#mc-fxaa-quality-p0-l453) |
| Macro | `FXAA_QUALITY__P1` | 454 | [go](#mc-fxaa-quality-p1-l454) |
| Macro | `FXAA_QUALITY__P2` | 455 | [go](#mc-fxaa-quality-p2-l455) |
| Macro | `FXAA_QUALITY__P3` | 456 | [go](#mc-fxaa-quality-p3-l456) |
| Macro | `FXAA_QUALITY__PS` | 460 | [go](#mc-fxaa-quality-ps-l460) |
| Macro | `FXAA_QUALITY__P0` | 461 | [go](#mc-fxaa-quality-p0-l461) |
| Macro | `FXAA_QUALITY__P1` | 462 | [go](#mc-fxaa-quality-p1-l462) |
| Macro | `FXAA_QUALITY__P2` | 463 | [go](#mc-fxaa-quality-p2-l463) |
| Macro | `FXAA_QUALITY__P3` | 464 | [go](#mc-fxaa-quality-p3-l464) |
| Macro | `FXAA_QUALITY__P4` | 465 | [go](#mc-fxaa-quality-p4-l465) |
| Macro | `FXAA_QUALITY__PS` | 469 | [go](#mc-fxaa-quality-ps-l469) |
| Macro | `FXAA_QUALITY__P0` | 470 | [go](#mc-fxaa-quality-p0-l470) |
| Macro | `FXAA_QUALITY__P1` | 471 | [go](#mc-fxaa-quality-p1-l471) |
| Macro | `FXAA_QUALITY__P2` | 472 | [go](#mc-fxaa-quality-p2-l472) |
| Macro | `FXAA_QUALITY__P3` | 473 | [go](#mc-fxaa-quality-p3-l473) |
| Macro | `FXAA_QUALITY__P4` | 474 | [go](#mc-fxaa-quality-p4-l474) |
| Macro | `FXAA_QUALITY__P5` | 475 | [go](#mc-fxaa-quality-p5-l475) |
| Macro | `FXAA_QUALITY__PS` | 479 | [go](#mc-fxaa-quality-ps-l479) |
| Macro | `FXAA_QUALITY__P0` | 480 | [go](#mc-fxaa-quality-p0-l480) |
| Macro | `FXAA_QUALITY__P1` | 481 | [go](#mc-fxaa-quality-p1-l481) |
| Macro | `FXAA_QUALITY__P2` | 482 | [go](#mc-fxaa-quality-p2-l482) |
| Macro | `FXAA_QUALITY__P3` | 483 | [go](#mc-fxaa-quality-p3-l483) |
| Macro | `FXAA_QUALITY__P4` | 484 | [go](#mc-fxaa-quality-p4-l484) |
| Macro | `FXAA_QUALITY__P5` | 485 | [go](#mc-fxaa-quality-p5-l485) |
| Macro | `FXAA_QUALITY__P6` | 486 | [go](#mc-fxaa-quality-p6-l486) |
| Macro | `FXAA_QUALITY__PS` | 490 | [go](#mc-fxaa-quality-ps-l490) |
| Macro | `FXAA_QUALITY__P0` | 491 | [go](#mc-fxaa-quality-p0-l491) |
| Macro | `FXAA_QUALITY__P1` | 492 | [go](#mc-fxaa-quality-p1-l492) |
| Macro | `FXAA_QUALITY__P2` | 493 | [go](#mc-fxaa-quality-p2-l493) |
| Macro | `FXAA_QUALITY__P3` | 494 | [go](#mc-fxaa-quality-p3-l494) |
| Macro | `FXAA_QUALITY__P4` | 495 | [go](#mc-fxaa-quality-p4-l495) |
| Macro | `FXAA_QUALITY__P5` | 496 | [go](#mc-fxaa-quality-p5-l496) |
| Macro | `FXAA_QUALITY__P6` | 497 | [go](#mc-fxaa-quality-p6-l497) |
| Macro | `FXAA_QUALITY__P7` | 498 | [go](#mc-fxaa-quality-p7-l498) |
| Macro | `FXAA_QUALITY__PS` | 505 | [go](#mc-fxaa-quality-ps-l505) |
| Macro | `FXAA_QUALITY__P0` | 506 | [go](#mc-fxaa-quality-p0-l506) |
| Macro | `FXAA_QUALITY__P1` | 507 | [go](#mc-fxaa-quality-p1-l507) |
| Macro | `FXAA_QUALITY__P2` | 508 | [go](#mc-fxaa-quality-p2-l508) |
| Macro | `FXAA_QUALITY__PS` | 512 | [go](#mc-fxaa-quality-ps-l512) |
| Macro | `FXAA_QUALITY__P0` | 513 | [go](#mc-fxaa-quality-p0-l513) |
| Macro | `FXAA_QUALITY__P1` | 514 | [go](#mc-fxaa-quality-p1-l514) |
| Macro | `FXAA_QUALITY__P2` | 515 | [go](#mc-fxaa-quality-p2-l515) |
| Macro | `FXAA_QUALITY__P3` | 516 | [go](#mc-fxaa-quality-p3-l516) |
| Macro | `FXAA_QUALITY__PS` | 520 | [go](#mc-fxaa-quality-ps-l520) |
| Macro | `FXAA_QUALITY__P0` | 521 | [go](#mc-fxaa-quality-p0-l521) |
| Macro | `FXAA_QUALITY__P1` | 522 | [go](#mc-fxaa-quality-p1-l522) |
| Macro | `FXAA_QUALITY__P2` | 523 | [go](#mc-fxaa-quality-p2-l523) |
| Macro | `FXAA_QUALITY__P3` | 524 | [go](#mc-fxaa-quality-p3-l524) |
| Macro | `FXAA_QUALITY__P4` | 525 | [go](#mc-fxaa-quality-p4-l525) |
| Macro | `FXAA_QUALITY__PS` | 529 | [go](#mc-fxaa-quality-ps-l529) |
| Macro | `FXAA_QUALITY__P0` | 530 | [go](#mc-fxaa-quality-p0-l530) |
| Macro | `FXAA_QUALITY__P1` | 531 | [go](#mc-fxaa-quality-p1-l531) |
| Macro | `FXAA_QUALITY__P2` | 532 | [go](#mc-fxaa-quality-p2-l532) |
| Macro | `FXAA_QUALITY__P3` | 533 | [go](#mc-fxaa-quality-p3-l533) |
| Macro | `FXAA_QUALITY__P4` | 534 | [go](#mc-fxaa-quality-p4-l534) |
| Macro | `FXAA_QUALITY__P5` | 535 | [go](#mc-fxaa-quality-p5-l535) |
| Macro | `FXAA_QUALITY__PS` | 539 | [go](#mc-fxaa-quality-ps-l539) |
| Macro | `FXAA_QUALITY__P0` | 540 | [go](#mc-fxaa-quality-p0-l540) |
| Macro | `FXAA_QUALITY__P1` | 541 | [go](#mc-fxaa-quality-p1-l541) |
| Macro | `FXAA_QUALITY__P2` | 542 | [go](#mc-fxaa-quality-p2-l542) |
| Macro | `FXAA_QUALITY__P3` | 543 | [go](#mc-fxaa-quality-p3-l543) |
| Macro | `FXAA_QUALITY__P4` | 544 | [go](#mc-fxaa-quality-p4-l544) |
| Macro | `FXAA_QUALITY__P5` | 545 | [go](#mc-fxaa-quality-p5-l545) |
| Macro | `FXAA_QUALITY__P6` | 546 | [go](#mc-fxaa-quality-p6-l546) |
| Macro | `FXAA_QUALITY__PS` | 550 | [go](#mc-fxaa-quality-ps-l550) |
| Macro | `FXAA_QUALITY__P0` | 551 | [go](#mc-fxaa-quality-p0-l551) |
| Macro | `FXAA_QUALITY__P1` | 552 | [go](#mc-fxaa-quality-p1-l552) |
| Macro | `FXAA_QUALITY__P2` | 553 | [go](#mc-fxaa-quality-p2-l553) |
| Macro | `FXAA_QUALITY__P3` | 554 | [go](#mc-fxaa-quality-p3-l554) |
| Macro | `FXAA_QUALITY__P4` | 555 | [go](#mc-fxaa-quality-p4-l555) |
| Macro | `FXAA_QUALITY__P5` | 556 | [go](#mc-fxaa-quality-p5-l556) |
| Macro | `FXAA_QUALITY__P6` | 557 | [go](#mc-fxaa-quality-p6-l557) |
| Macro | `FXAA_QUALITY__P7` | 558 | [go](#mc-fxaa-quality-p7-l558) |
| Macro | `FXAA_QUALITY__PS` | 562 | [go](#mc-fxaa-quality-ps-l562) |
| Macro | `FXAA_QUALITY__P0` | 563 | [go](#mc-fxaa-quality-p0-l563) |
| Macro | `FXAA_QUALITY__P1` | 564 | [go](#mc-fxaa-quality-p1-l564) |
| Macro | `FXAA_QUALITY__P2` | 565 | [go](#mc-fxaa-quality-p2-l565) |
| Macro | `FXAA_QUALITY__P3` | 566 | [go](#mc-fxaa-quality-p3-l566) |
| Macro | `FXAA_QUALITY__P4` | 567 | [go](#mc-fxaa-quality-p4-l567) |
| Macro | `FXAA_QUALITY__P5` | 568 | [go](#mc-fxaa-quality-p5-l568) |
| Macro | `FXAA_QUALITY__P6` | 569 | [go](#mc-fxaa-quality-p6-l569) |
| Macro | `FXAA_QUALITY__P7` | 570 | [go](#mc-fxaa-quality-p7-l570) |
| Macro | `FXAA_QUALITY__P8` | 571 | [go](#mc-fxaa-quality-p8-l571) |
| Macro | `FXAA_QUALITY__PS` | 575 | [go](#mc-fxaa-quality-ps-l575) |
| Macro | `FXAA_QUALITY__P0` | 576 | [go](#mc-fxaa-quality-p0-l576) |
| Macro | `FXAA_QUALITY__P1` | 577 | [go](#mc-fxaa-quality-p1-l577) |
| Macro | `FXAA_QUALITY__P2` | 578 | [go](#mc-fxaa-quality-p2-l578) |
| Macro | `FXAA_QUALITY__P3` | 579 | [go](#mc-fxaa-quality-p3-l579) |
| Macro | `FXAA_QUALITY__P4` | 580 | [go](#mc-fxaa-quality-p4-l580) |
| Macro | `FXAA_QUALITY__P5` | 581 | [go](#mc-fxaa-quality-p5-l581) |
| Macro | `FXAA_QUALITY__P6` | 582 | [go](#mc-fxaa-quality-p6-l582) |
| Macro | `FXAA_QUALITY__P7` | 583 | [go](#mc-fxaa-quality-p7-l583) |
| Macro | `FXAA_QUALITY__P8` | 584 | [go](#mc-fxaa-quality-p8-l584) |
| Macro | `FXAA_QUALITY__P9` | 585 | [go](#mc-fxaa-quality-p9-l585) |
| Macro | `FXAA_QUALITY__PS` | 589 | [go](#mc-fxaa-quality-ps-l589) |
| Macro | `FXAA_QUALITY__P0` | 590 | [go](#mc-fxaa-quality-p0-l590) |
| Macro | `FXAA_QUALITY__P1` | 591 | [go](#mc-fxaa-quality-p1-l591) |
| Macro | `FXAA_QUALITY__P2` | 592 | [go](#mc-fxaa-quality-p2-l592) |
| Macro | `FXAA_QUALITY__P3` | 593 | [go](#mc-fxaa-quality-p3-l593) |
| Macro | `FXAA_QUALITY__P4` | 594 | [go](#mc-fxaa-quality-p4-l594) |
| Macro | `FXAA_QUALITY__P5` | 595 | [go](#mc-fxaa-quality-p5-l595) |
| Macro | `FXAA_QUALITY__P6` | 596 | [go](#mc-fxaa-quality-p6-l596) |
| Macro | `FXAA_QUALITY__P7` | 597 | [go](#mc-fxaa-quality-p7-l597) |
| Macro | `FXAA_QUALITY__P8` | 598 | [go](#mc-fxaa-quality-p8-l598) |
| Macro | `FXAA_QUALITY__P9` | 599 | [go](#mc-fxaa-quality-p9-l599) |
| Macro | `FXAA_QUALITY__P10` | 600 | [go](#mc-fxaa-quality-p10-l600) |
| Macro | `FXAA_QUALITY__PS` | 604 | [go](#mc-fxaa-quality-ps-l604) |
| Macro | `FXAA_QUALITY__P0` | 605 | [go](#mc-fxaa-quality-p0-l605) |
| Macro | `FXAA_QUALITY__P1` | 606 | [go](#mc-fxaa-quality-p1-l606) |
| Macro | `FXAA_QUALITY__P2` | 607 | [go](#mc-fxaa-quality-p2-l607) |
| Macro | `FXAA_QUALITY__P3` | 608 | [go](#mc-fxaa-quality-p3-l608) |
| Macro | `FXAA_QUALITY__P4` | 609 | [go](#mc-fxaa-quality-p4-l609) |
| Macro | `FXAA_QUALITY__P5` | 610 | [go](#mc-fxaa-quality-p5-l610) |
| Macro | `FXAA_QUALITY__P6` | 611 | [go](#mc-fxaa-quality-p6-l611) |
| Macro | `FXAA_QUALITY__P7` | 612 | [go](#mc-fxaa-quality-p7-l612) |
| Macro | `FXAA_QUALITY__P8` | 613 | [go](#mc-fxaa-quality-p8-l613) |
| Macro | `FXAA_QUALITY__P9` | 614 | [go](#mc-fxaa-quality-p9-l614) |
| Macro | `FXAA_QUALITY__P10` | 615 | [go](#mc-fxaa-quality-p10-l615) |
| Macro | `FXAA_QUALITY__P11` | 616 | [go](#mc-fxaa-quality-p11-l616) |
| Macro | `FXAA_QUALITY__PS` | 623 | [go](#mc-fxaa-quality-ps-l623) |
| Macro | `FXAA_QUALITY__P0` | 624 | [go](#mc-fxaa-quality-p0-l624) |
| Macro | `FXAA_QUALITY__P1` | 625 | [go](#mc-fxaa-quality-p1-l625) |
| Macro | `FXAA_QUALITY__P2` | 626 | [go](#mc-fxaa-quality-p2-l626) |
| Macro | `FXAA_QUALITY__P3` | 627 | [go](#mc-fxaa-quality-p3-l627) |
| Macro | `FXAA_QUALITY__P4` | 628 | [go](#mc-fxaa-quality-p4-l628) |
| Macro | `FXAA_QUALITY__P5` | 629 | [go](#mc-fxaa-quality-p5-l629) |
| Macro | `FXAA_QUALITY__P6` | 630 | [go](#mc-fxaa-quality-p6-l630) |
| Macro | `FXAA_QUALITY__P7` | 631 | [go](#mc-fxaa-quality-p7-l631) |
| Macro | `FXAA_QUALITY__P8` | 632 | [go](#mc-fxaa-quality-p8-l632) |
| Macro | `FXAA_QUALITY__P9` | 633 | [go](#mc-fxaa-quality-p9-l633) |
| Macro | `FXAA_QUALITY__P10` | 634 | [go](#mc-fxaa-quality-p10-l634) |
| Macro | `FXAA_QUALITY__P11` | 635 | [go](#mc-fxaa-quality-p11-l635) |
| Macro | `FxaaBool` | 646 | [go](#mc-fxaabool-l646) |
| Macro | `FxaaDiscard` | 647 | [go](#mc-fxaadiscard-l647) |
| Macro | `FxaaFloat` | 648 | [go](#mc-fxaafloat-l648) |
| Macro | `FxaaFloat2` | 649 | [go](#mc-fxaafloat2-l649) |
| Macro | `FxaaFloat3` | 650 | [go](#mc-fxaafloat3-l650) |
| Macro | `FxaaFloat4` | 651 | [go](#mc-fxaafloat4-l651) |
| Macro | `FxaaHalf` | 652 | [go](#mc-fxaahalf-l652) |
| Macro | `FxaaHalf2` | 653 | [go](#mc-fxaahalf2-l653) |
| Macro | `FxaaHalf3` | 654 | [go](#mc-fxaahalf3-l654) |
| Macro | `FxaaHalf4` | 655 | [go](#mc-fxaahalf4-l655) |
| Macro | `FxaaInt2` | 656 | [go](#mc-fxaaint2-l656) |
| Macro | `FxaaSat` | 657 | [go](#mc-fxaasat-l657) |
| Macro | `FxaaTex` | 658 | [go](#mc-fxaatex-l658) |
| Macro | `FxaaBool` | 660 | [go](#mc-fxaabool-l660) |
| Macro | `FxaaDiscard` | 661 | [go](#mc-fxaadiscard-l661) |
| Macro | `FxaaFloat` | 662 | [go](#mc-fxaafloat-l662) |
| Macro | `FxaaFloat2` | 663 | [go](#mc-fxaafloat2-l663) |
| Macro | `FxaaFloat3` | 664 | [go](#mc-fxaafloat3-l664) |
| Macro | `FxaaFloat4` | 665 | [go](#mc-fxaafloat4-l665) |
| Macro | `FxaaHalf` | 666 | [go](#mc-fxaahalf-l666) |
| Macro | `FxaaHalf2` | 667 | [go](#mc-fxaahalf2-l667) |
| Macro | `FxaaHalf3` | 668 | [go](#mc-fxaahalf3-l668) |
| Macro | `FxaaHalf4` | 669 | [go](#mc-fxaahalf4-l669) |
| Macro | `FxaaSat` | 670 | [go](#mc-fxaasat-l670) |
| Macro | `FxaaTexTop` | 679 | [go](#mc-fxaatextop-l679) |
| Macro | `FxaaTexOff` | 681 | [go](#mc-fxaatexoff-l681) |
| Macro | `FxaaTexOff` | 683 | [go](#mc-fxaatexoff-l683) |
| Macro | `FxaaTexAlpha4` | 687 | [go](#mc-fxaatexalpha4-l687) |
| Macro | `FxaaTexOffAlpha4` | 688 | [go](#mc-fxaatexoffalpha4-l688) |
| Macro | `FxaaTexGreen4` | 689 | [go](#mc-fxaatexgreen4-l689) |
| Macro | `FxaaTexOffGreen4` | 690 | [go](#mc-fxaatexoffgreen4-l690) |
| Macro | `FxaaTexTop` | 696 | [go](#mc-fxaatextop-l696) |
| Macro | `FxaaTexOff` | 697 | [go](#mc-fxaatexoff-l697) |
| Macro | `FxaaTexAlpha4` | 700 | [go](#mc-fxaatexalpha4-l700) |
| Macro | `FxaaTexOffAlpha4` | 701 | [go](#mc-fxaatexoffalpha4-l701) |
| Macro | `FxaaTexGreen4` | 702 | [go](#mc-fxaatexgreen4-l702) |
| Macro | `FxaaTexOffGreen4` | 703 | [go](#mc-fxaatexoffgreen4-l703) |
| Macro | `FxaaInt2` | 708 | [go](#mc-fxaaint2-l708) |
| Macro | `FxaaTex` | 709 | [go](#mc-fxaatex-l709) |
| Macro | `FxaaTexTop` | 710 | [go](#mc-fxaatextop-l710) |
| Macro | `FxaaTexOff` | 711 | [go](#mc-fxaatexoff-l711) |
| Macro | `FxaaInt2` | 715 | [go](#mc-fxaaint2-l715) |
| Struct | `FxaaTex` | 716 | [go](#st-fxaatex-l716) |
| Macro | `FxaaTexTop` | 717 | [go](#mc-fxaatextop-l717) |
| Macro | `FxaaTexOff` | 718 | [go](#mc-fxaatexoff-l718) |
| Macro | `FxaaInt2` | 722 | [go](#mc-fxaaint2-l722) |
| Struct | `FxaaTex` | 723 | [go](#st-fxaatex-l723) |
| Macro | `FxaaTexTop` | 724 | [go](#mc-fxaatextop-l724) |
| Macro | `FxaaTexOff` | 725 | [go](#mc-fxaatexoff-l725) |
| Function | `FxaaLuma` | 740 | [go](#fn-fxaaluma-l740) |
| Function | `FxaaLuma` | 754 | [go](#fn-fxaaluma-l754) |
| Function | `FxaaPixelShader` | 774 | [go](#fn-fxaapixelshader-l774) |
| Macro | `lumaE` | 960 | [go](#mc-lumae-l960) |
| Macro | `lumaS` | 961 | [go](#mc-lumas-l961) |
| Macro | `lumaSE` | 962 | [go](#mc-lumase-l962) |
| Macro | `lumaNW` | 963 | [go](#mc-lumanw-l963) |
| Macro | `lumaN` | 964 | [go](#mc-luman-l964) |
| Macro | `lumaW` | 965 | [go](#mc-lumaw-l965) |
| Macro | `FXAA_QUALITY__PRESET` | 1308 | [go](#mc-fxaa-quality-preset-l1308) |
| Macro | `FXAA_QUALITY__PRESET` | 1310 | [go](#mc-fxaa-quality-preset-l1310) |
| Function | `FxaaPixelShader` | 1315 | [go](#fn-fxaapixelshader-l1315) |
| Function | `FxaaPixelShader` | 1440 | [go](#fn-fxaapixelshader-l1440) |
| Function | `FxaaPixelShader` | 1680 | [go](#fn-fxaapixelshader-l1680) |
| Function | `FxaaPixelShader` | 1985 | [go](#fn-fxaapixelshader-l1985) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/PostProcessing/FXAA3_11.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/PostProcessing/FXAA3_11.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-fxaa-pc-l61"></a>
<a id="mc-fxaa-hlsl-5-l62"></a>
<a id="mc-fxaa-quality-preset-l63"></a>
<a id="mc-fxaa-360-l67"></a>
<a id="mc-fxaa-ps3-l71"></a>
<a id="in-fxaa3-11-h-l78"></a>
<a id="mc-fxaa-green-as-luma-l92"></a>
<a id="mc-fxaa-green-as-luma-l133"></a>
<a id="mc-fxaa-ps3-l218"></a>
<a id="mc-fxaa-360-l222"></a>
<a id="mc-fxaa-360-opt-l226"></a>
<a id="mc-fxaa-pc-l234"></a>
<a id="mc-fxaa-pc-console-l243"></a>
<a id="mc-fxaa-glsl-120-l247"></a>
<a id="mc-fxaa-glsl-130-l251"></a>
<a id="mc-fxaa-hlsl-3-l255"></a>
<a id="mc-fxaa-hlsl-4-l259"></a>
<a id="mc-fxaa-hlsl-5-l263"></a>
<a id="mc-fxaa-green-as-luma-l285"></a>
<a id="mc-fxaa-early-exit-l299"></a>
<a id="mc-fxaa-discard-l311"></a>
<a id="mc-fxaa-fast-pixel-offset-l322"></a>
<a id="mc-fxaa-fast-pixel-offset-l325"></a>
<a id="mc-fxaa-fast-pixel-offset-l328"></a>
<a id="mc-fxaa-fast-pixel-offset-l331"></a>
<a id="mc-fxaa-gather4-alpha-l341"></a>
<a id="mc-fxaa-gather4-alpha-l344"></a>
<a id="mc-fxaa-gather4-alpha-l347"></a>
<a id="mc-fxaa-gather4-alpha-l350"></a>
<a id="mc-fxaa-console-ps3-edge-sharpness-l371"></a>
<a id="mc-fxaa-console-ps3-edge-sharpness-l374"></a>
<a id="mc-fxaa-console-ps3-edge-sharpness-l377"></a>
<a id="mc-fxaa-console-ps3-edge-threshold-l399"></a>
<a id="mc-fxaa-console-ps3-edge-threshold-l401"></a>
<a id="mc-fxaa-quality-preset-l431"></a>
<a id="mc-fxaa-quality-ps-l445"></a>
<a id="mc-fxaa-quality-p0-l446"></a>
<a id="mc-fxaa-quality-p1-l447"></a>
<a id="mc-fxaa-quality-p2-l448"></a>
<a id="mc-fxaa-quality-ps-l452"></a>
<a id="mc-fxaa-quality-p0-l453"></a>
<a id="mc-fxaa-quality-p1-l454"></a>
<a id="mc-fxaa-quality-p2-l455"></a>
<a id="mc-fxaa-quality-p3-l456"></a>
<a id="mc-fxaa-quality-ps-l460"></a>
<a id="mc-fxaa-quality-p0-l461"></a>
<a id="mc-fxaa-quality-p1-l462"></a>
<a id="mc-fxaa-quality-p2-l463"></a>
<a id="mc-fxaa-quality-p3-l464"></a>
<a id="mc-fxaa-quality-p4-l465"></a>
<a id="mc-fxaa-quality-ps-l469"></a>
<a id="mc-fxaa-quality-p0-l470"></a>
<a id="mc-fxaa-quality-p1-l471"></a>
<a id="mc-fxaa-quality-p2-l472"></a>
<a id="mc-fxaa-quality-p3-l473"></a>
<a id="mc-fxaa-quality-p4-l474"></a>
<a id="mc-fxaa-quality-p5-l475"></a>
<a id="mc-fxaa-quality-ps-l479"></a>
<a id="mc-fxaa-quality-p0-l480"></a>
<a id="mc-fxaa-quality-p1-l481"></a>
<a id="mc-fxaa-quality-p2-l482"></a>
<a id="mc-fxaa-quality-p3-l483"></a>
<a id="mc-fxaa-quality-p4-l484"></a>
<a id="mc-fxaa-quality-p5-l485"></a>
<a id="mc-fxaa-quality-p6-l486"></a>
<a id="mc-fxaa-quality-ps-l490"></a>
<a id="mc-fxaa-quality-p0-l491"></a>
<a id="mc-fxaa-quality-p1-l492"></a>
<a id="mc-fxaa-quality-p2-l493"></a>
<a id="mc-fxaa-quality-p3-l494"></a>
<a id="mc-fxaa-quality-p4-l495"></a>
<a id="mc-fxaa-quality-p5-l496"></a>
<a id="mc-fxaa-quality-p6-l497"></a>
<a id="mc-fxaa-quality-p7-l498"></a>
<a id="mc-fxaa-quality-ps-l505"></a>
<a id="mc-fxaa-quality-p0-l506"></a>
<a id="mc-fxaa-quality-p1-l507"></a>
<a id="mc-fxaa-quality-p2-l508"></a>
<a id="mc-fxaa-quality-ps-l512"></a>
<a id="mc-fxaa-quality-p0-l513"></a>
<a id="mc-fxaa-quality-p1-l514"></a>
<a id="mc-fxaa-quality-p2-l515"></a>
<a id="mc-fxaa-quality-p3-l516"></a>
<a id="mc-fxaa-quality-ps-l520"></a>
<a id="mc-fxaa-quality-p0-l521"></a>
<a id="mc-fxaa-quality-p1-l522"></a>
<a id="mc-fxaa-quality-p2-l523"></a>
<a id="mc-fxaa-quality-p3-l524"></a>
<a id="mc-fxaa-quality-p4-l525"></a>
<a id="mc-fxaa-quality-ps-l529"></a>
<a id="mc-fxaa-quality-p0-l530"></a>
<a id="mc-fxaa-quality-p1-l531"></a>
<a id="mc-fxaa-quality-p2-l532"></a>
<a id="mc-fxaa-quality-p3-l533"></a>
<a id="mc-fxaa-quality-p4-l534"></a>
<a id="mc-fxaa-quality-p5-l535"></a>
<a id="mc-fxaa-quality-ps-l539"></a>
<a id="mc-fxaa-quality-p0-l540"></a>
<a id="mc-fxaa-quality-p1-l541"></a>
<a id="mc-fxaa-quality-p2-l542"></a>
<a id="mc-fxaa-quality-p3-l543"></a>
<a id="mc-fxaa-quality-p4-l544"></a>
<a id="mc-fxaa-quality-p5-l545"></a>
<a id="mc-fxaa-quality-p6-l546"></a>
<a id="mc-fxaa-quality-ps-l550"></a>
<a id="mc-fxaa-quality-p0-l551"></a>
<a id="mc-fxaa-quality-p1-l552"></a>
<a id="mc-fxaa-quality-p2-l553"></a>
<a id="mc-fxaa-quality-p3-l554"></a>
<a id="mc-fxaa-quality-p4-l555"></a>
<a id="mc-fxaa-quality-p5-l556"></a>
<a id="mc-fxaa-quality-p6-l557"></a>
<a id="mc-fxaa-quality-p7-l558"></a>
<a id="mc-fxaa-quality-ps-l562"></a>
<a id="mc-fxaa-quality-p0-l563"></a>
<a id="mc-fxaa-quality-p1-l564"></a>
<a id="mc-fxaa-quality-p2-l565"></a>
<a id="mc-fxaa-quality-p3-l566"></a>
<a id="mc-fxaa-quality-p4-l567"></a>
<a id="mc-fxaa-quality-p5-l568"></a>
<a id="mc-fxaa-quality-p6-l569"></a>
<a id="mc-fxaa-quality-p7-l570"></a>
<a id="mc-fxaa-quality-p8-l571"></a>
<a id="mc-fxaa-quality-ps-l575"></a>
<a id="mc-fxaa-quality-p0-l576"></a>
<a id="mc-fxaa-quality-p1-l577"></a>
<a id="mc-fxaa-quality-p2-l578"></a>
<a id="mc-fxaa-quality-p3-l579"></a>
<a id="mc-fxaa-quality-p4-l580"></a>
<a id="mc-fxaa-quality-p5-l581"></a>
<a id="mc-fxaa-quality-p6-l582"></a>
<a id="mc-fxaa-quality-p7-l583"></a>
<a id="mc-fxaa-quality-p8-l584"></a>
<a id="mc-fxaa-quality-p9-l585"></a>
<a id="mc-fxaa-quality-ps-l589"></a>
<a id="mc-fxaa-quality-p0-l590"></a>
<a id="mc-fxaa-quality-p1-l591"></a>
<a id="mc-fxaa-quality-p2-l592"></a>
<a id="mc-fxaa-quality-p3-l593"></a>
<a id="mc-fxaa-quality-p4-l594"></a>
<a id="mc-fxaa-quality-p5-l595"></a>
<a id="mc-fxaa-quality-p6-l596"></a>
<a id="mc-fxaa-quality-p7-l597"></a>
<a id="mc-fxaa-quality-p8-l598"></a>
<a id="mc-fxaa-quality-p9-l599"></a>
<a id="mc-fxaa-quality-p10-l600"></a>
<a id="mc-fxaa-quality-ps-l604"></a>
<a id="mc-fxaa-quality-p0-l605"></a>
<a id="mc-fxaa-quality-p1-l606"></a>
<a id="mc-fxaa-quality-p2-l607"></a>
<a id="mc-fxaa-quality-p3-l608"></a>
<a id="mc-fxaa-quality-p4-l609"></a>
<a id="mc-fxaa-quality-p5-l610"></a>
<a id="mc-fxaa-quality-p6-l611"></a>
<a id="mc-fxaa-quality-p7-l612"></a>
<a id="mc-fxaa-quality-p8-l613"></a>
<a id="mc-fxaa-quality-p9-l614"></a>
<a id="mc-fxaa-quality-p10-l615"></a>
<a id="mc-fxaa-quality-p11-l616"></a>
<a id="mc-fxaa-quality-ps-l623"></a>
<a id="mc-fxaa-quality-p0-l624"></a>
<a id="mc-fxaa-quality-p1-l625"></a>
<a id="mc-fxaa-quality-p2-l626"></a>
<a id="mc-fxaa-quality-p3-l627"></a>
<a id="mc-fxaa-quality-p4-l628"></a>
<a id="mc-fxaa-quality-p5-l629"></a>
<a id="mc-fxaa-quality-p6-l630"></a>
<a id="mc-fxaa-quality-p7-l631"></a>
<a id="mc-fxaa-quality-p8-l632"></a>
<a id="mc-fxaa-quality-p9-l633"></a>
<a id="mc-fxaa-quality-p10-l634"></a>
<a id="mc-fxaa-quality-p11-l635"></a>
<a id="mc-fxaabool-l646"></a>
<a id="mc-fxaadiscard-l647"></a>
<a id="mc-fxaafloat-l648"></a>
<a id="mc-fxaafloat2-l649"></a>
<a id="mc-fxaafloat3-l650"></a>
<a id="mc-fxaafloat4-l651"></a>
<a id="mc-fxaahalf-l652"></a>
<a id="mc-fxaahalf2-l653"></a>
<a id="mc-fxaahalf3-l654"></a>
<a id="mc-fxaahalf4-l655"></a>
<a id="mc-fxaaint2-l656"></a>
<a id="mc-fxaasat-l657"></a>
<a id="mc-fxaatex-l658"></a>
<a id="mc-fxaabool-l660"></a>
<a id="mc-fxaadiscard-l661"></a>
<a id="mc-fxaafloat-l662"></a>
<a id="mc-fxaafloat2-l663"></a>
<a id="mc-fxaafloat3-l664"></a>
<a id="mc-fxaafloat4-l665"></a>
<a id="mc-fxaahalf-l666"></a>
<a id="mc-fxaahalf2-l667"></a>
<a id="mc-fxaahalf3-l668"></a>
<a id="mc-fxaahalf4-l669"></a>
<a id="mc-fxaasat-l670"></a>
<a id="mc-fxaatextop-l679"></a>
<a id="mc-fxaatexoff-l681"></a>
<a id="mc-fxaatexoff-l683"></a>
<a id="mc-fxaatexalpha4-l687"></a>
<a id="mc-fxaatexoffalpha4-l688"></a>
<a id="mc-fxaatexgreen4-l689"></a>
<a id="mc-fxaatexoffgreen4-l690"></a>
<a id="mc-fxaatextop-l696"></a>
<a id="mc-fxaatexoff-l697"></a>
<a id="mc-fxaatexalpha4-l700"></a>
<a id="mc-fxaatexoffalpha4-l701"></a>
<a id="mc-fxaatexgreen4-l702"></a>
<a id="mc-fxaatexoffgreen4-l703"></a>
<a id="mc-fxaaint2-l708"></a>
<a id="mc-fxaatex-l709"></a>
<a id="mc-fxaatextop-l710"></a>
<a id="mc-fxaatexoff-l711"></a>
<a id="mc-fxaaint2-l715"></a>
<a id="st-fxaatex-l716"></a>
<a id="mc-fxaatextop-l717"></a>
<a id="mc-fxaatexoff-l718"></a>
<a id="mc-fxaaint2-l722"></a>
<a id="st-fxaatex-l723"></a>
<a id="mc-fxaatextop-l724"></a>
<a id="mc-fxaatexoff-l725"></a>
<a id="fn-fxaaluma-l740"></a>
<a id="fn-fxaaluma-l754"></a>
<a id="fn-fxaapixelshader-l774"></a>
<a id="mc-lumae-l960"></a>
<a id="mc-lumas-l961"></a>
<a id="mc-lumase-l962"></a>
<a id="mc-lumanw-l963"></a>
<a id="mc-luman-l964"></a>
<a id="mc-lumaw-l965"></a>
<a id="mc-fxaa-quality-preset-l1308"></a>
<a id="mc-fxaa-quality-preset-l1310"></a>
<a id="fn-fxaapixelshader-l1315"></a>
<a id="fn-fxaapixelshader-l1440"></a>
<a id="fn-fxaapixelshader-l1680"></a>
<a id="fn-fxaapixelshader-l1985"></a>
</div>

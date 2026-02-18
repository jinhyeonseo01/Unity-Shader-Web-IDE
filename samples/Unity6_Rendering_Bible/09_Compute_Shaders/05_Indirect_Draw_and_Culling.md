# GPU 프러스텀 컬링 + Indirect Draw 파이프라인 (맛보기)

GPU-Driven Rendering의 기본은 다음 3요소로 요약됩니다.

1. GPU가 “그릴 것”을 고른다(컬링)
2. GPU가 “그릴 목록”을 만든다(컴팩트/인덱스 리스트)
3. CPU는 `Draw*Indirect`로 “그대로 그린다”

---

## 1. Indirect Draw가 왜 중요한가?

CPU가 인스턴스 수천~수만 개를 매 프레임 드로우콜로 제출하면,

- CPU 제출 비용이 병목이 되기 쉽습니다.

Indirect는:

- 인스턴스 개수/인덱스/오프셋 같은 드로우 파라미터를
- GPU 버퍼(Args Buffer)에 담고,
- CPU는 “한 번” 호출로 그리게 합니다.

---

## 2. 프러스텀 컬링(기초) 설계

입력:

- 인스턴스별 AABB(또는 bounding sphere)
- 카메라 프러스텀 평면 6개

출력:

- 보이는 인스턴스만 남긴 인덱스 리스트(또는 인스턴스 데이터 배열)
- 보이는 개수(count)

핵심:

- 컬링 결과를 바로 렌더링으로 연결하려면 “쓰기 위치”가 필요합니다.
- 그래서 Scan/Compaction이 자주 등장합니다(관련: `02_PrefixSum_Scan.md`)

---

## 3. 파이프라인(개념)

1. Compute Pass A: `visibleMask[i]` 생성(0/1)
2. Compute Pass B: `prefix = scan(visibleMask)`
3. Compute Pass C: `compactedIndices[prefix[i]] = i`
4. Compute Pass D: Indirect Args의 instance count를 총 visible로 설정
5. Raster Pass: `DrawMeshInstancedIndirect`로 그리기

---

## 4. 오클루전 컬링(확장)

프러스텀 컬링은 “화면 밖”만 제거합니다.  
오클루전 컬링은 “가려진 것”까지 제거합니다.

- Hi-Z(계층적 뎁스)로 빠른 occlusion test
- 또는 GPU occlusion query 기반(플랫폼/파이프라인에 따라)

관련 심화: `10_Advanced_Graphics_Techniques/03_GPU_Occlusion_Culling.md`

---

## 5. 실습 미션

1. 프러스텀 컬링만으로 10만 인스턴스를 그리되, CPU 드로우콜은 1회로 유지
2. visible count를 화면에 디버그 출력(텍스트/UI)
3. 카메라 이동에 따라 visible count가 자연스럽게 변하는지 확인


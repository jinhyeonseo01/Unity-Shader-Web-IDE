# Prefix Sum(Scan)으로 시작하는 GPGPU 핵심 알고리즘

Prefix Sum(Scan)은 “GPU 알고리즘의 레고 블록”입니다.

Scan 하나만 제대로 이해하면, 다음을 설계할 수 있습니다.

- Stream Compaction(필터링/압축)
- Radix Sort(정렬)
- 히스토그램/빈 카운트
- 파티클 생존 리스트 만들기
- GPU 컬링 결과를 인스턴스 버퍼로 변환

---

## 1. Prefix Sum이란?

입력 배열 `a`가 있을 때,

- Exclusive scan:
  - `out[i] = a[0] + a[1] + ... + a[i-1]`
- Inclusive scan:
  - `out[i] = a[0] + a[1] + ... + a[i]`

예:

```
a   = [3, 1, 7, 0, 4]
exc = [0, 3, 4, 11, 11]
inc = [3, 4, 11, 11, 15]
```

---

## 2. 왜 GPU에서 중요한가?

GPU는 “병렬”에 강하지만,

- “어디에 써야 할지”(쓰기 위치) 결정은 종종 순차적 정보가 필요합니다.

Scan은 병렬로 “쓰기 위치”를 만들어 줍니다.

예: Stream Compaction

1. 조건을 만족하면 1, 아니면 0인 마스크 생성
2. 마스크를 scan해서 각 원소의 출력 인덱스를 계산
3. 조건 만족 원소만 그 위치에 복사

---

## 3. 구현 개요(워크그룹 기반)

GPU scan은 보통 다음을 조합합니다.

1. 워크그룹(예: 256 threads) 내부에서 shared memory로 scan
2. 각 워크그룹의 합(sum)을 별도 배열에 저장
3. 그 배열을 다시 scan(재귀적으로)
4. 각 워크그룹 결과에 “오프셋”을 더해 최종 완성

이 구조는:

- 아주 큰 배열도 처리 가능하고
- 메모리 접근 패턴을 제어할 수 있습니다.

---

## 4. Unity에서의 실전 응용: 파티클 “살아남은 것만” 압축

목표:

- 1M 파티클 중 살아있는 것만 뽑아서
- 다음 단계(렌더링/충돌)에 넘기고 싶다

개념:

1. `aliveMask[i] = particle[i].lifetime > 0 ? 1 : 0`
2. `alivePrefix = scan(aliveMask)`
3. `if aliveMask[i] == 1: compacted[alivePrefix[i]] = particle[i]`
4. 마지막 값으로 “총 살아있는 수”를 얻고 Indirect Args로 사용

---

## 5. 실습 미션

1. 1024개 int 배열을 대상으로 exclusive scan을 구현(Compute)
2. 마스크 기반 compaction을 구현하고, CPU 결과와 일치 검증
3. compaction된 개수를 Indirect Draw의 instance count로 연결(다음 문서와 연계)


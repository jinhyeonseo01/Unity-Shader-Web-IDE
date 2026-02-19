# Cloudflare Pages + D1 방문 카운터 명세

## 1) 목적

정적 Astro 사이트에 Cloudflare Pages Functions + D1를 결합해 사이트 전체 방문 카운트를 집계한다.

- 집계 단위: 사이트 전체(`site_key` 1개)
- 카운트 기준: 같은 IP는 1시간에 1회만 증가(write)
- 조회 기준: 같은 IP는 10분에 1회만 DB 조회(read)
- 일일 기준: KST(`date('now', '+9 hours')`)

---

## 2) 적용 범위

- API: `GET /api/site-counter`
- 서버 구현: `functions/api/site-counter.js`
- DB 스키마: `tools/sql/cloudflare-d1-site-counter.sql`
- UI 노출: `src/layouts/DocsLayout.astro`
- 라벨(i18n): `src/lib/i18n-text.ts`

---

## 3) 고정 정책

- `site_key`는 고정값 `uslearn.clerindev.com`을 사용한다.
- preview/branch 도메인 요청도 동일 `site_key`로 누적한다.
- 봇/크롤러 필터링은 적용하지 않는다.
- 캐시는 Cloudflare `caches.default`(edge-local) 기반이다.
  - colo 간 전역 완전 일치 보장은 하지 않는다.

---

## 4) D1 데이터 모델

테이블/인덱스 정의는 `tools/sql/cloudflare-d1-site-counter.sql` 기준으로 유지한다.

- `site_table`: 사이트 키 마스터
- `site_counter_total`: 누적 방문수
- `site_counter_daily`: 일일 방문수(KST day, `YYYY-MM-DD`)
- `idx_site_counter_daily_day`: 일자 조회 인덱스

---

## 5) 서버 동작 명세 (`GET /api/site-counter`)

### 5.1 메서드/바인딩

- `GET`만 허용한다.
- 그 외 메서드는 `405` + `Allow: GET` 반환.
- D1 바인딩 우선순위:
  1. `CLERIN_SITE`
  2. `SITE_COUNTER`
  3. `DB`
  4. `site_counter`
  5. `site-counter`

### 5.2 site_id 확보

- `site_table(site_key)`에 upsert 후 `id` 조회.
- 추가 최적화:
  - 인메모리 캐시(`inMemorySiteId`)
  - Cache API 캐시 키: `https://sc.local/meta/site-id/{siteKey}`
  - TTL: 24시간(`SITE_ID_CACHE_TTL_SECONDS = 86400`)

### 5.3 IP 식별/익명화

- IP 추출 우선순위:
  1. `CF-Connecting-IP`
  2. `x-forwarded-for` 첫 번째 값
  3. fallback: `"unknown"`
- 원문 IP를 키로 직접 쓰지 않고 `SHA-256` 해시(hex)로 변환한다.

### 5.4 write 캐시 (1시간)

- 캐시 키: `https://sc.local/write/{siteKey}/{ipHash}`
- hit: 증가 스킵, `counted=false`
- miss: D1 증가 실행, `counted=true`
  - `site_counter_total.total_visits + 1`
  - `site_counter_daily(day=KST today).visits + 1`
- TTL: 3600초

### 5.5 read 캐시 (10분)

- 캐시 키: `https://sc.local/read/{siteKey}/{ipHash}`
- `counted=false`인 경우:
  - hit: DB 조회 생략
  - miss: DB 조회 후 캐시 저장
- `counted=true`인 경우:
  - 증가 직후 최신값 반영을 위해 read cache를 `bypass`
  - DB 강제 조회 후 캐시 저장
- TTL: 600초

### 5.6 응답 스키마

```json
{
  "siteKey": "uslearn.clerindev.com",
  "day": "YYYY-MM-DD",
  "dailyVisits": 123,
  "totalVisits": 4567,
  "counted": true,
  "cache": {
    "write": "hit|miss",
    "read": "hit|miss|bypass"
  },
  "updatedAt": "2026-02-19T12:34:56.789Z"
}
```

### 5.7 응답 헤더

- 공통: `Cache-Control: no-store`
- 성공 시 추가:
  - `X-SiteCounter-Write: hit|miss`
  - `X-SiteCounter-Read: hit|miss|bypass`

### 5.8 오류 응답

- 바인딩 누락: `500`
  - `error: "D1 binding not found"`
- 처리 실패: `500`
  - `error: "Failed to process site counter"`

---

## 6) UI 반영 명세

사이드바 상단(사이트 타이틀 위)에 카운트를 한 줄 텍스트로 표시한다.

- KO: `누적 : n / 오늘 : n`
- EN: `Total : n / Today : n`

초기값은 `-`로 렌더링하고, 클라이언트에서 `/api/site-counter` 호출 성공 시 숫자를 갱신한다.

---

## 7) Cloudflare Dashboard 설정 절차

1. D1 데이터베이스 생성
   - 이름: `site-counter`
   - DB 식별: `clerin-site`
2. Pages 프로젝트에 D1 바인딩 추가
   - 권장 바인딩: `CLERIN_SITE`
   - 대상 DB: `clerin-site`
3. SQL Editor에서 스키마 적용
   - 파일: `tools/sql/cloudflare-d1-site-counter.sql`
4. 배포 후 API/UI 확인
   - `/api/site-counter` 응답 확인
   - 사이드바 카운트 렌더링 확인

---

## 8) 운영 점검 시나리오

1. 동일 IP 최초 요청
   - `counted=true`, write=`miss`
2. 동일 IP 1시간 내 재요청
   - `counted=false`, write=`hit`
3. 동일 IP 10분 내 재조회
   - read=`hit` (DB 조회 생략)
4. 10분 경과 후 재조회(1시간 내)
   - read=`miss`, write=`hit`
5. 1시간 경과 후 요청
   - 다시 `counted=true`
6. KST 자정 전후 요청
   - `day`가 `YYYY-MM-DD` 기준으로 변경

---

## 9) 비고

- 이 명세는 현재 코드 기준 운영 문서다.
- 정책 변경 시 아래 파일을 함께 수정한다.
  - `functions/api/site-counter.js`
  - `tools/sql/cloudflare-d1-site-counter.sql`
  - `src/layouts/DocsLayout.astro`
  - `src/lib/i18n-text.ts`
  - `README.md`

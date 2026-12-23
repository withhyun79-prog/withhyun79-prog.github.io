# 아포피스 트레이딩 랩 — 홈페이지 (API·DMA 메인 · 2026-12-20 클릭퀀트 분리)

`https://withhyun79-prog.github.io/` — **ATL 개발 구축(전용 API 1,100만~ · 초고속 DMA 2,200만~)** 중심 홈페이지.
개인용 **클릭퀀트(ClickQuant)** 는 별도 시연장(`https://withhyun79-prog.github.io/clickquant-showroom/`)으로 분리하고, 이 페이지에서는 상단 내비 `클릭퀀트 ↗` 와 가격표 아래 배너 카드 1장으로만 연결합니다.

- 라이브: https://withhyun79-prog.github.io/
- 구성: `index.html` (외부 의존성 없는 단일 파일), `i18n-en.js` (KR|EN 토글 영문 문자열), `assets/` 화면 캡처·아키텍처 흐름도 · 내장 `수익분석` 로컬 CSV 위젯(`assets/pnl-sim-core.js` 계산 코어 + `assets/atl-pnl.js` 화면 스크립트, 외부 요청 0), `og-image.png`, `promo-shorts.mp4` (43초 ATL 홍보영상), `contract/` 온라인 계약 서류 3종
- 클릭퀀트(분리): https://withhyun79-prog.github.io/clickquant-showroom/ · 주문 데스크 시연 `.../clickquant-showroom/ui-demo/monitor.html`

## 페이지 순서 (2026-12-20 분리 복구, `#45379`)

1. **헤더** — 내비 9개 + **`클릭퀀트 ↗`** 외부 링크 1개(쇼룸 새 창) · KR|EN · 온라인 무료상담
2. **히어로** — `API 자동매매, 초고속 DMA까지.` / STRUCTURE FIRST 신뢰 카드 / API 단독·초고속 DMA 엔진 로그
3. **스탯 (2칸)** — 1단계 · API 단독 엔진(대표 주력) · 2단계 · 초고속 DMA 직결
4. **홍보영상(`#promo`)** — 43초 ATL 자동매매 구축 전체 구조
5. **WHY AUTOMATION(`.pain`)** — 손으로 누르는 순간 늦습니다
6. **작동 구조(`#arch`)** — 3단계 흐름(전략 신호 → 리스크·주문 검증 엔진 → 내 PC·서버의 증권사 API) + 아키텍처 흐름도 2장(`arch-api-overview.png` · `arch-dma-overview.png`)
7. **대표 전략 10종(`#models`)** — A1~A10 · 5대 자산군 · 4탭 통합 UI
8. **준비 링크(`#links`)** — 공식 사이트 6곳 + 4개 증권사 × 4대 시장 매트릭스
9. **서비스(`#service`)** — 1·2단계 (전용 API 자동매매 · 초고속 DMA) · 데모 캡처 4장 · 단계 선택 카드 2개
10. **가격표(`#pricing`)** — TIER 02 전용 API 풀스택 VAT 포함 1,100만 원~ · TIER 03 초고속 DMA VAT 포함 2,200만 원~ + 견적 산정 기준 + 온라인 계약 서류 3종(`#contract-docs`)
11. **진행 절차(`#process`)** · **설계 원칙(`#trust`)**
12. **FAQ(`#faq`)** — 7문항
13. **개인용 · 클릭퀀트 배너(`#clickquant-banner`, 문의폼 바로 위)** — `개인용 · 클릭퀀트(ClickQuant)` · 국내 증권사 7곳·코인 거래소 3곳 연결 현황 / 얼리버드 월 4.9 · 12.9 · 24.9만 (2줄 고정 `<br>`)
    - 버튼 2개: `클릭퀀트 자세히 보기 ↗`(쇼룸) · `주문 데스크 시연 ↗`(모니터 데모)
14. **온라인 무료상담(`#contact` / `#consultForm`)** — 계약 서류 3종·온라인 무료상담 버튼은 왼쪽 컬럼 하단(`.cta-main-actions`), 오른쪽은 상담 문구 복사·체크리스트 · 관심 단계 3개(1단계 · 2단계 · 아직 미정)
15. 자사 개인용 서비스(`#own-service`, 얇은 1줄 링크 카드 — `자사 개인용 서비스 · 클릭퀀트(ClickQuant) ↗`, 쇼룸 새 창) → 관계사(`#partner`) · 푸터

## 상담 접수 (기존 구글폼 그대로 사용)

모든 상담 버튼은 같은 페이지 안의 `#consultForm`으로 이동하며, 제출하면 아래 구글폼으로 백그라운드 전송(`formResponse`)됩니다.

- 응답 URL: https://docs.google.com/forms/d/e/1FAIpQLSdhk6FnPQh4rtJOGUDhvMO5zlarfizSM8ZGnVa8RiRZ6p7Igw/viewform
- entry: ①성함 `entry.752993406` ②연락처 `entry.415713254` ③관심 단계 `entry.454816183` ④희망 증권사·거래소 `entry.774566840` ⑤문의 `entry.813843962`
- ④ 선택지(구글폼 체크박스, 2026-12-21 갱신): 한국투자증권 · 키움증권 · DB증권 · 유안타증권 · **NH투자증권 · KB증권 · 토스증권** · 기타 국내 증권사 · 암호화폐(코인거래소) · 아직 미정 (10개). 폼 응답과 화면 체크박스 `value`가 글자까지 같아야 접수됩니다.
- 화면의 `관심 단계` 라디오는 표시가 `1단계 · 증권사 API 단독 구축` / `2단계 · 증권사 DMA 직결` / `아직 미정 · 상담 후 결정`이고, 실제 전송 값은 현재 구글폼 선택지와 1:1인 `ATL 맞춤 개발 · API 자동매매 (단건)` / `ATL 맞춤 개발 · 증권사 DMA (단건)` / `아직 미정 · 상담 후 결정`입니다(`CF_STAGE_VAL`).
- 구글폼 문항을 바꾸면 entry ID를 `viewform` 소스의 `FB_PUBLIC_LOAD_DATA_`에서 다시 확인해 `index.html`의 `CONSULT`와 라디오 `value`를 함께 고쳐야 합니다.

## 수정할 때 (빌드 스크립트)

- `index.html` 은 `.build/build_split_atl.py` 가 생성합니다 — 원본 `.build/backup-20261220-clickquant/index.html`(efe10cf, 클릭퀀트 이전 API·DMA 레이아웃)에서 뼈대를, `.build/qc-main-a1cf251.html`(7c350d4에서 정리된 ATL 섹션)에서 2·3단계 서비스·가격표·6곳 링크 등을 가져와 조립합니다. (이전 `.build/build_clickquant_home.py` 는 7c350d4 시점 산출물로, 지금 index.html과는 무관)
- `i18n-en.js` 는 `.build/build_split_atl_i18n.py` 가 `index.html`에 실제로 쓰인 키만 추려 생성합니다.
- 아키텍처 흐름도 원본은 `.build/arch_v5.html`(→ `assets/arch-api-overview.png`, 1920×1280) · `.build/arch_dma_v6.html`(→ `assets/arch-dma-overview.png`, 1920×1200, `shot_arch_dma_v6.py`로 캡처; 2026-12-21 패치 박스 없는 단일 도면 재제작, 소제목 `STAGE 02`, `?v=20261221fix`). 공유 이미지 `og-image.png`(1200×630) 원본은 `.build/og_v5.html`.
- 내장 `수익분석`(`#models` 섹션 `#atlPnl`): 옛 정적 예시 리포트(`assets/sim-report-sample.png`)를 삭제하고 실제 로컬 CSV 계산 위젯으로 교체했습니다. 계산 코어 `assets/pnl-sim-core.js`(원본 `atl-quant-lab/shared/pnl-sim/pnl-sim-core.js` 복사) + 화면 `assets/atl-pnl.js` + `index.html` `#atlPnl` 스코프 CSS. 모든 입력은 공란·미선택에서 시작(T-068)하며 `샘플(가상 예시)` 버튼을 눌렀을 때만 가상 데이터가 들어갑니다.
- 배포: `git add -A && git commit -m "..." && git push origin main` (GitHub Pages가 1~2분 내 반영)
- 검수: `.build/check_split_atl.py` (1280/390 · KR/EN 가로넘침·헤더 1줄·콘솔오류·TradingView/웹훅 노출 0건 점검)
- 금지: `TradingView` / `트레이딩뷰` / `웹훅` 문구를 페이지·영문 문자열·흐름도 이미지에 노출하지 않습니다.

### 남은 것 (이번 범위 밖)

- 2026-12-20 `1·2단계` 통일 반영: `contract/spec.html`·`contract/data.js`·`i18n-en.js`·`index.html`·아키텍처 흐름도 2장을 `1단계(API) · 2단계(DMA)`로 정렬했고, 전략기술서 구글폼 Q4 선택지도 `1단계 · 전용 API 자동매매` / `2단계 · 초고속 DMA 직결`로 갱신했습니다.
- ⚠️ `index.html`은 2026-12-20 1·2단계 통일 이후 직접 수정본이 기준입니다 — `.build/build_split_atl.py`를 다시 돌리면 이 변경이 덮어써지므로 재실행 전 `git diff`를 확인하세요.

본 페이지는 프로그램 개발·기술 컨설팅 안내이며, 투자일임·대리매매·수익률 보장을 제공하지 않습니다.

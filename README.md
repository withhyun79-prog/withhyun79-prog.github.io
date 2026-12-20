# 아포피스 트레이딩 랩 — 홈페이지 (클릭퀀트 직판 메인 · 2026-12-20)

`https://withhyun79-prog.github.io/` — **클릭퀀트(ClickQuant) 직판 런칭 메인** + 기존 **ATL 개발 구축(전용 API 1,100만~ · 초고속 DMA 2,200만~)** 안내.

- 라이브: https://withhyun79-prog.github.io/
- 구성: `index.html` (외부 의존성 없는 단일 파일), `i18n-en.js` (KR|EN 토글 영문 문자열), `assets/` 화면 캡처, `og-image.png`, `promo-shorts.mp4` (43초 ATL 홍보영상), `contract/` 온라인 계약 서류 3종
- 클릭퀀트 라이브 시연: https://withhyun79-prog.github.io/clickquant-showroom/ui-demo/monitor.html (전략 빌더 데모는 `.../click-strategy-builder-demo.html`)

## 페이지 순서 (2026-12-20 클릭퀀트 재배치)

1. **히어로** — `외부 툴·코딩 없이, 클릭만으로 국내 증권사 5곳·코인 3사 자동매매 & 프로 DOM`
   버튼: `라이브 시연 바로 열기`(모니터 데모 새 창) + `얼리버드 신청 / 문의하기`(`#consultForm`)
2. **스탯** — 지원 기관 8곳 · 프로 전략 축 6대 · 얼리버드 최대 50%
3. **WHY AUTOMATION(pain)** → **클릭퀀트 소개(`#clickquant`)** — 6대 프로 전략 옵션 · 지원 기관 8곳(증권사 5 · 코인 3) · 3겹 안전·책임 방어
4. **라이브 시연(`#live-demo`)** — Paper 시연 캡처 4장(`cq-desk-light.jpg` · `cq-desk-dark.jpg` · `cq-doubleclick.jpg` · `cq-audit.jpg`) + 데모 버튼 2개
5. **30초 시작 가이드(`#guide`)** — 4단계
6. **얼리버드 가격표(`#pricing`)** — 스타터 49,000원(정가 99,000) · 스탠다드 129,000원(정가 249,000) · 프로 249,000원(정가 490,000) / 월 · VAT 포함 · 선착순 50명 해지 전까지 영구 고정
   - 프로 = **2계좌 자유 조합**(증권사 간 주식 2계좌 · 주식+파생 · 주식+코인) · 2전략 결합 · 프로 DOM
   - 추가 옵션 5종: 추가 현물 160,000 · 추가 파생 240,000 · 2전략 결합 59,000 · 텔레그램 알림 29,000 · 감사로그 3년 보관 39,000 (기본 로그 무료 포함)
   - 결제: 상담폼 접수 → 전자세금계산서 → 계좌이체 안내 · 14일 무료 체험(카드 등록 없음)
7. **FAQ(`#faq`)** — 18문항 `<details>` 아코디언
8. **얼리버드 신청·온라인 문의 접수서(`#contact` / `#consultForm`)** — 기존 구글폼 `formResponse` 백그라운드 전송(아래 참고)
9. **ATL 개발 구축(`#atl-build`)** — 홍보영상(`#promo`) → 작동 구조(`#arch`, 12-17 아키텍처 흐름도 2장) → 대표 전략 10종(`#models`) → 준비 사이트 6곳(`#links`) → 2·3단계 서비스(`#service`) → ATL 가격표(`#atl-pricing`, TIER 02 1,100만·TIER 03 2,200만 + 계약 서류 3종) → 진행 절차(`#process`) → 설계 원칙(`#trust`)
10. **레거시 연동 안내(`#legacy`)** — 기존 1단계 차트 알림 웹훅 안내(히어로 원문·흐름도·서비스 화면·TIER 01 가격 카드·트레이딩뷰 링크 카드·기존 FAQ)를 **삭제하지 않고** 닫힌 `<details id="legacy-webhook">` 안에 원문 보존
11. 관계사(`#partner`) · 푸터

## 상담 접수 (기존 구글폼 그대로 사용)

모든 신청/문의 버튼은 같은 페이지 안의 `#consultForm`으로 이동하며, 제출하면 아래 구글폼으로 백그라운드 전송(`formResponse`)됩니다.

- 응답 URL: https://docs.google.com/forms/d/e/1FAIpQLSdhk6FnPQh4rtJOGUDhvMO5zlarfizSM8ZGnVa8RiRZ6p7Igw/viewform
- 편집 URL(소유자): https://docs.google.com/forms/d/1b_wWrrNqumW_b6JRzc-LP11mmgihlfn4PGfmN-nELjU/edit
- entry: ①성함 `entry.752993406` ②연락처 `entry.415713254` ③관심 단계 `entry.454816183` ④희망 증권사·거래소 `entry.774566840` ⑤문의 `entry.813843962`
- 화면의 "관심 상품" 라디오는 구글폼 `관심 단계`의 유효 선택값으로 매핑됩니다.
  - 클릭퀀트 스타터·스탠다드·프로 → `아직 미정 · 상담 후 결정` 으로 전송하고, 문의 내용 앞에 `[신청 상품] 클릭퀀트 얼리버드 · 스탠다드 (129,000원/월)` 형태의 머리말을 붙여 시트에서 플랜이 구분됩니다.
  - ATL 개발 구축(전용 API / DMA) → `2단계 · 증권사 API 단독 구축` / `3단계 · 증권사 DMA 직결` 로 전송
- 구글폼 문항을 바꾸면 entry ID를 `viewform` 소스의 `FB_PUBLIC_LOAD_DATA_`에서 다시 확인해 `index.html`의 `CONSULT`와 라디오 `value`를 함께 고쳐야 합니다.

## 수정할 때 (빌드 스크립트)

`index.html`은 `2026-12-20` 재배치부터 `.build/build_clickquant_home.py`가
`.build/backup-20261220-clickquant/index.html` 원본에 변형을 적용해 생성합니다.
`i18n-en.js`는 `.build/patch_i18n_en.py`가 갱신합니다. (직접 편집한 뒤에는 스크립트와 어긋날 수 있으니 주의)

- 배포: `git add -A && git commit -m "..." && git push origin main` (GitHub Pages가 1~2분 내 반영)
- 검수: `.build/check_clickquant_home.py` (1280/390 · KR/EN 겹침·가로넘침·콘솔오류·키워드 노출 점검)
- 금지: 히어로·클릭퀀트 소개·가격·FAQ에 `TradingView`/`트레이딩뷰` 문구를 노출하지 않습니다(레거시 아카이브 안에만 원문 보존).

본 페이지는 프로그램 개발·기술 컨설팅 및 자동매매 도구 안내이며, 투자일임·대리매매·수익률 보장을 제공하지 않습니다.

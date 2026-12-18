# 아포피스 트레이딩 랩 — 홍보 홈페이지

트레이딩뷰(TradingView) 알림 → JSON 웹훅 → 증권사 OpenAPI·거래소 API 주문까지 잇는
자동매매 프로그램 구축 및 기술 컨설팅 안내 페이지입니다. 서비스는 1·2·3단계로 나뉘고,
방문자가 카드를 눌러 단계를 고르면 그 단계의 온라인 무료상담 문구와 **그 단계가 미리 선택된 상담 신청서**가 자동으로 채워집니다.

- 라이브: https://withhyun79-prog.github.io/
- 구성: `index.html` (외부 의존성 없는 단일 파일), `i18n-en.js` (KR|EN 토글 영문 문자열), `assets/` 화면 캡처(1단계 2장 · 2단계 2장 · 3단계 2장 — `api-2tab-strategy-kyobo.png`, `api-3tab-orders-kiwoom.png`, `dma-p1-dashboard.jpg`, `dma-tune-verify.jpg` 등, 모두 데모·샘플), `og-image.png` (링크 공유 미리보기, 1200×630), `promo-shorts.mp4` (43초 홍보영상, 1080×1920, 나레이션 포함)
- 관계사 블록: `#partner` — 주식회사 암브로토스 (Ambrotos) · 인프라 파트너 (링크 `https://ambrotos.co.kr/`) — 상호·한 줄 설명·공식 링크만 표기
- 페이지 안 주요 섹션: 작동 구조 · 준비 링크(트레이딩뷰·교보증권·DB증권 OpenAPI·유안타증권) · 43초 홍보영상 · 서비스 3단계 선택 · 진행 절차 · 설계 원칙 · FAQ
- 운영: 랩쳐아포피스 (개인사업자)

본 페이지는 프로그램 개발·기술 컨설팅 안내이며, 투자일임·대리매매·수익률 보장을 제공하지 않습니다.

## 상담 접수 링크 (구글폼)

모든 상담 버튼(상단 `온라인 무료상담`, Hero `온라인 무료상담 →`, 단계별 `이 단계로 온라인 무료상담 →`, 가격표 `이 범위로 온라인 무료상담 →`, 하단 `온라인 무료상담 신청서 작성하기 →`)은
같은 페이지 안의 `#consultForm`(온라인 무료상담 신청서)으로 이동하며, 제출하면 아래 구글폼으로 백그라운드 전송(`formResponse`)됩니다. (2026-12-18 홈페이지 단일 접수 · 2026-12-19 `온라인 무료상담` 문구 통일)

- 응답 URL: https://docs.google.com/forms/d/e/1FAIpQLSdhk6FnPQh4rtJOGUDhvMO5zlarfizSM8ZGnVa8RiRZ6p7Igw/viewform
- 편집 URL(소유자): https://docs.google.com/forms/d/1b_wWrrNqumW_b6JRzc-LP11mmgihlfn4PGfmN-nELjU/edit
- 폼 구성: ①성함/닉네임(필수) ②회신 연락처(필수) ③관심 단계(객관식·필수) ④희망 증권사·거래소(체크박스) ⑤전략·문의(장문형)

### 단계 사전선택(prefill)

`관심 단계` 문항의 entry ID는 `entry.454816183` 입니다. 단계 카드를 누르면 아래처럼 링크가 바뀝니다.

```text
{응답 URL}?usp=pp_url&entry.454816183=1단계 · 트레이딩뷰 연동
{응답 URL}?usp=pp_url&entry.454816183=2단계 · 증권사 API 단독 구축
{응답 URL}?usp=pp_url&entry.454816183=3단계 · 증권사 DMA 직결
```

폼 문항을 바꾸면 entry ID가 달라지므로, `viewform` 페이지 소스의 `FB_PUBLIC_LOAD_DATA_`에서
문항별 entry 번호를 다시 확인해 `index.html`의 `STAGES` 객체 `form` 값과 링크를 함께 고쳐야 합니다.

## 수정할 때

- 링크는 모두 `target="_blank" rel="noopener"`로 새 창에서 엽니다.
- 하단 `상담 문구 복사하기` 버튼은 선택한 단계의 문구를 클립보드로 복사해 온라인 무료상담 신청서의 `전략·문의 내용` 칸에 붙여 넣게 합니다.
- 배포: `git add -A && git commit -m "..." && git push origin main` (GitHub Pages가 1~2분 내 반영)

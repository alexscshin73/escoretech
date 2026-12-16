# 새소식 개발 기준

확인 날짜: 2026-12-16 (America/Mexico_City).

[전체 현재 상태](current-state.md) · [메뉴별 문서 안내](development-index.md) · [관리자 운영 안내](insights-admin.md)

## 범위와 경로

| 경로 | 책임 |
| --- | --- |
| `/insights/` | 저장 언어 복원 완료 후 해당 언어 목록으로 이동 |
| `/insights/{ko\|es\|en}/` | 공개 게시물 목록, category 쿼리 필터 |
| `/insights/{locale}/{slug}/` | 공개 상세·메타데이터·공유 |
| `/admin/` | 인증·목록·작성·수정·미리보기 |
| `/admin/?write=1` | 인증 후 새 글 작성 진입 |
| `/admin/reset/` | 일회용 승인 링크를 통한 비밀번호 초기화 |
| 홈·회사소개 최신 소식 | 언어에 관계없이 공개 글 최대 3개 미리보기 |

URL의 명시적 언어를 우선한다. 분류 키는 `product-info`(스토리), `business`(비즈니스), `resources`(자료실)이며 기존 kiwi-stories/product-news는 product-info로 정규화한다.

## 파일별 관리 책임

경로는 저장소 루트 기준이다.

| 책임 | 파일·디렉터리 |
| --- | --- |
| 공개 경로·서버 조회 | `app/insights/` |
| 목록·카드·최신 소식 | `app/components/insights/InsightsList.tsx`, `PostCard.tsx`, `LatestInsights.tsx`, `LatestInsightsClient.tsx` |
| 공통 문구·분류·URL·날짜 | `app/components/insights/content.ts` |
| SEO·공유 | `app/components/insights/metadata.ts`, `InsightShare.tsx`, 상세 page.tsx |
| 미리보기/공개 공통 본문 | `app/components/insights/InsightArticleContent.tsx`, `RichBody.tsx`, `HtmlDocument.tsx`, `InsightGallery.tsx` |
| 스타일 | `app/components/insights/Insights.module.css`, `RichBody.module.css` |
| 관리자 상태·업로드·저장 | `app/admin/AdminConsole.tsx`, `Admin.module.css` |
| 일반·HTML 편집기 | `app/admin/RichEditor.tsx`, `RichEditor.css`, `public/editor/rich-editor.js`, `rich-content.js` |
| 문서 타입·서버 입력 검사 | `lib/insights/types.ts`, `validation.ts`, `rich-text.ts`, `html-document.ts` |
| 파일 저장·공개 판정·정렬·언어 대체 | `lib/insights/store.ts` |
| 인증·초기화·업로드·요청 제한 | `lib/insights/auth.ts`, `recovery.ts`, `uploads.ts`, `http.ts` |
| API | `app/api/insights/admin/`, `app/api/insights/media/[id]/route.ts` |

## 데이터와 공개 흐름

- Post는 id·slug·category·status·pinned·publishedAt·translations를 가진다. 언어별 Translation은 제목·요약·본문·대표 이미지·이미지·첨부·SEO·관련 솔루션을 가진다.
- 본문은 일반 텍스트 `body`, 구조화 서식 `bodyRich`, 전체 HTML 원문 `bodyHtml`을 구분한다. bodyHtml이 있으면 서버는 bodyRich를 저장하지 않으며 공개 표시도 HtmlDocument를 사용한다. body는 검색/설명용 텍스트다.
- 공개 상태이며 게시 시각이 현재 이하인 글만 노출한다. 최신 게시일 우선, 같은 날짜는 나중에 삽입한 글 우선이다. pinned는 표식이며 정렬 우선순위를 바꾸지 않는다.
- 모든 분류의 공개 글은 작성 언어와 관계없이 노출한다. 요청 언어의 작성본을 우선하고, 없으면 한국어→스페인어→영어 순으로 있는 원문을 표시한다. 목록·상세·홈 미리보기에 공통 적용하며 초안·비공개·미래 게시일은 계속 제외한다. 상세 본문의 lang과 canonical은 실제 표시한 작성 언어를 따른다. 저장된 원문을 복제하거나 덮어쓰지 않는다.
- 관리자 저장은 인증·Origin·입력 검증을 거쳐 파일 저장소의 transaction을 사용한다. 브라우저 UI 검증만 신뢰하지 않는다.
- PNG/JPEG/WebP/PDF 각 10MB, 언어별 이미지·첨부 각각 최대 20개. 등록된 media ID로 참조하며 임의 파일 경로를 저장하지 않는다.
- 공개 글이 참조한 파일만 비로그인 접근이 가능하다. 운영 데이터·업로드·인증은 소스와 별도 영구 경로에 두며 비밀값은 개발문서에 적지 않는다.

## 최종 편집·표시 기준

### 관리자 본문 편집·새소식 툴팁 — 운영 반영 완료

- `Admin.module.css`의 목록 대표 이미지는 `object-fit: cover; object-position: center top`으로 상단부터 표시한다. 고정 비율 카드이므로 하단은 잘릴 수 있다.
- 관리자 상단의 `게시물 목록`·`소식 보기` 버튼을 제거했다. 게시물 카드 관리 기능과 편집 화면의 `← 목록`은 유지한다.
- `RichEditor.tsx`/`RichEditor.css`와 `public/editor/rich-editor.js`에 일반·HTML 모드를 제공한다. HTML 모드는 현재 본문 마크업을 보여 주며 빈 본문의 기본 틀은 `<p><br></p>`이다.
- 본문 HTML 조각은 기존 구조화 문서로 변환한다. 전체 HTML(`doctype`/`html`) 또는 `style` 포함 문서는 별도 `bodyHtml`에 원문을 보존하며 일반 보기는 `HtmlDocumentEditor`로 직접 편집하고 미리보기·공개 페이지는 `HtmlDocument`로 표시한다. 두 컴포넌트는 동일한 HTML 정리·격리 표시 함수를 사용한다. 기존 글의 저장 형식과 서식 편집은 유지한다.
- 문서 내부 CSS·클래스·CSS 변수·표·CSS 차트를 지원한다. 첨부 원문의 준비 체크리스트(`input.prep-check`, `#check-count`, `#check-progress`)는 고정된 공통 코드로 완료 개수와 진행률을 갱신한다. 방문자가 체크한 상태는 저장하지 않는다.
- 작성된 script·이벤트·폼·중첩 iframe·외부 CSS·외부 이미지·외부 폰트는 실행/로드하지 않는다. 문서 내부 이미지에는 data URL의 PNG/JPEG/GIF/WebP만 허용한다. 일반 본문 조각의 이미지는 기존 업로드 방식이다. 일반적인 임의 JavaScript 기능은 지원하지 않는다.
- 원문은 inert template에서 정리한 후 동일 출처 권한 없는 sandbox iframe에 표시한다. nonce CSP로 고정 기능만 실행하고 외부 연결을 차단한다. HTTP(S) 참고 링크는 사용자 클릭 시 새 탭으로 열며 noopener/noreferrer를 적용한다. iframe 높이는 발신 프레임·origin을 검증하고 최대 40,000px로 제한한다. 원시 HTML은 부모 DOM에 삽입하지 않는다.
- HTML 원문 최대 200,000자, 편집기 본문 최대 100,000자다. 한도 초과 시 원문 수정은 가능하지만 저장·등록·미리보기를 차단한다. 서버는 원문 형식·200,000자와 별도 텍스트 필드를 검증한다. 직접 관리자 API로 보낸 원문과 텍스트의 일치까지 재추출 검증하지는 않는다.
- 이전 편집기로 이미 제거된 서식은 자동 복구되지 않는다. 원본 HTML을 다시 붙여넣고 저장해야 한다. 전체 문서 표시에는 브라우저 JavaScript가 필요하다.
- 홈페이지 최신 소식, 새소식 목록·상세 영역에는 기존 `data-no-tooltip`을 유지한다.
- 2026-12-15 검증: 인증/문서 테스트 22개, 기존 일반↔HTML 편집 회귀, 실제 첨부 HTML의 원문 저장·재열기·미리보기·공개 표시, PC/390px 모바일 차트·체크리스트·자동 높이, 작성 스크립트/이벤트/외부 요청/폼/부모 접근 차단 통과. 운영 게시물은 시험 저장하지 않았다.
- 재현: `scripts/admin-editor-browser-test.mjs <빌드된 릴리스>` 및 `scripts/html-document-browser-test.mjs <빌드된 릴리스> [원본 HTML 파일]`. 기존 브라우저 경로를 `PLAYWRIGHT_MODULE`, `FIREFOX_EXECUTABLE`로 지정한다. 임시 인증·게시물 저장소를 사용하며 사용자 원문은 저장소 테스트 파일에 포함하지 않는다.


## API 변경 시 확인

| API | 동작 |
| --- | --- |
| `/api/insights/admin/session` | 인증 상태 조회·로그인·로그아웃 |
| `/api/insights/admin/posts` | 관리자 목록·신규 저장 |
| `/api/insights/admin/posts/{id}` | 기존 글 수정·삭제 |
| `/api/insights/admin/upload` | 인증된 업로드 |
| `/api/insights/admin/recovery` | 초기화 요청·승인 |
| `/api/insights/media/{id}` | 권한 판정 후 파일 제공, download 쿼리 지원 |

초기화는 지정 관리자에게 요청한 뒤 일회용 링크에서 직접 승인해야 한다. 인증/초기화 구현을 바꾸면 기존 세션 폐기·재사용 차단·Origin 검증을 함께 검사한다. 상세 운용은 관리자 운영 안내를 따른다.

## 검증과 운영 제한

- `node scripts/insights-test.mjs`: 인증·저장·서식·전체 HTML·초기화 22개 테스트.
- `scripts/admin-editor-browser-test.mjs <빌드된 릴리스>`: 기존 일반↔HTML 편집 회귀.
- `scripts/html-document-browser-test.mjs <빌드된 릴리스> [HTML 파일]`: 원문·차트·체크리스트·격리·모바일.
- `scripts/admin-recovery-browser-test.mjs <빌드된 릴리스>`: 임시 저장소와 가짜 메일로 초기화 전체 흐름.
- `scripts/language-navigation-test.mjs`: 메뉴 전환·언어 URL 우선순위.
- 브라우저 검증에 기존 설치를 `PLAYWRIGHT_MODULE`, `FIREFOX_EXECUTABLE`로 지정한다. 실제 운영 게시물을 테스트로 작성하거나 메일을 발송하지 않는다.

위 통과 결과는 이전 배포 검증이며 이번 문서 정리에서는 코드를 대조했다. 파일 기반 저장은 단일 서버/영속 디스크 전제다. 일반 편집기는 document.execCommand를 사용하므로 브라우저 변경 시 재검증한다. 현재 실행 릴리스·복귀와 정적 백업 제한은 전체 현재 상태를 기준으로 한다.

## 본문 길이 검증

2026-12-15: 12,000자 제한과 붙여넣기 절단을 제거했다. 본문 100,000자·HTML 원문 200,000자 보호 상한은 유지한다. 15,000자 일반 붙여넣기, HTML 조각 및 전체 문서 저장을 임시 데이터 브라우저 검사로 확인했다.

## HTML 본문 사진 추가

- 글 수정 → 일반 보기 → 본문을 클릭해 커서 배치 → **기존 도구막대의 사진 아이콘**에서 PNG/JPEG/WebP 파일을 선택한다. 업로드한 사진은 본문 커서 위치에 반응형 이미지로 삽입한다. HTML에서 일반으로 전환하면 기존 일반 글쓰기와 같은 도구막대가 표시된다. 글꼴·크기·색상·정렬·목록·표·링크·사진·실행 취소/다시 실행 명령을 HTML 편집 영역에 전달한다. 별도 간이 도구막대는 사용하지 않는다. HTML 보기의 사진 추가도 유지한다. 클립보드에 복사한 PNG/JPEG/WebP 이미지는 일반 보기에서 Ctrl+V로 붙여넣으면 같은 업로드 경로를 거쳐 커서 위치에 삽입된다. 본문 위 **올린 사진** 목록에서 **대표 이미지로 선택**으로 지정하고 **대표 해제**로만 해제한다. 이미 선택된 사진을 다시 눌러도 대표 설정은 유지하며 다른 사진을 선택하면 바로 교체한다. HTML 본문 교체·모드 전환과 대표 설정은 독립적으로 유지한다. 목록의 **본문에 넣기**는 기존 업로드를 재사용하므로 다시 업로드할 필요가 없다. HTML 일반 보기에서는 커서 위치에 삽입하며 HTML 코드 보기에서도 삽입할 수 있다. 본문 이미지의 대표 선택 버튼도 같은 설정을 사용한다. 선택 버튼은 저장 HTML과 공개 본문에서 제외한다.
- HTML 보기에서 문서 마지막에 커서를 둔 경우 `</body>` 앞에 삽입한다. 기존 CSS·차트·체크리스트는 유지한다. HTML 보기의 긴 기능 안내 문단은 삭제했다.
- 해당 게시물에 연결된 업로드 이미지만 부모 화면에서 인증된 미디어 경로로 읽고 격리 문서에는 data 이미지로 전달한다. 임의 외부 이미지·스크립트 허용이나 iframe 권한 확대는 하지 않는다.
- 이미지 참조는 원문에 남으며 이미지 파일은 기존 미디어 저장소에서 관리한다. HTML에 삽입된 사진은 하단 갤러리에서 중복 표시하지 않는다.
- 검증: 임시 데이터에서 HTML 사진 업로드·본문 삽입·저장·일반 보기와 비로그인 공개 표시, 기존 편집기 및 HTML 격리 회귀 검사.

### HTML 일반 편집 동작

- `app/admin/HtmlDocumentEditor.tsx`는 동일 출처 권한 없는 편집 iframe과 토큰·발신 프레임 검증 메시지로 본문을 동기화한다. 연속 입력 시 iframe을 다시 만들지 않아 커서를 유지한다. 부모 화면은 편집 HTML을 직접 실행하지 않는다.
- 일반 보기에서 수정하면 표시 가능한 HTML을 직렬화해 저장한다. CSS·표·차트와 업로드 이미지 참조는 유지하며 실행이 차단된 작성 스크립트·이벤트 등은 저장 결과에서 제외된다. 수정 없이 보기만 하면 원문을 유지한다. 체크리스트 체크 상태는 저장하지 않는다.
- `scripts/html-visual-editor-browser-test.mjs <빌드된 릴리스>`: 기존 도구막대 동일성, 글꼴·크기·굵게·정렬·표·링크, 연속 입력/커서 유지, 일반 보기 이미지 붙여넣기·대표 선택/해제·저장 유지, HTML 동기화, 저장·재열기·공개 표시와 기존 CSS/차트/체크리스트·모바일·격리 검증. 임시 데이터만 사용한다.

- 사진 목록 검증: `scripts/html-photo-library-browser-test.mjs <빌드된 릴리스>`에서 일반 글쓰기 사진 업로드·대표 선택 → HTML 전체 교체 → 기존 사진 삽입 → 대표 유지·저장·재열기를 확인했다. 업로드 이미지 수가 늘지 않는 것도 검증했다.

## 상단 언어와 본문 자동 번역 — 운영 반영 완료 (2026-12-16)

- 작성된 원문은 기존 `translations`에 그대로 보관한다. 표시용 자동 번역으로 원문·이미지·첨부를 저장하거나 덮어쓰지 않는다.
- 상세에서 상단 국기를 바꾸면 같은 글의 해당 언어 URL로 이동하고 제목·요약·본문이 번역된다. 별도 번역 메뉴·버튼·언어 선택창·원문 병렬 표시는 없다. 해당 언어의 작성본이 이미 있으면 그것을 우선 표시하며 자동 번역 안내를 붙이지 않는다.
- 원문 언어로 돌아오면 저장된 원문을 즉시 표시한다. 번역 중에는 진행률과 원문을 보여 주며, 완료된 번역본을 한 번에 교체한다. 실패하면 오류 안내와 원문을 유지하고 잘못된 완료 안내를 표시하지 않는다.
- 번역된 본문·이미지 아래에 짙은 주황색 `#92400E`로 “이 문서는 원문을 자동 번역한 것으로, 번역 오류가 있을 수 있습니다.”를 해당 언어로 표시한다.
- `translation-document.ts`는 텍스트 위치별로 번역 계획을 만들고 결과를 원래 문서에 조합한다. 일반 본문의 줄바꿈, rich document의 글자 서식·이미지 위치·캡션, HTML 문서의 CSS·표·이미지·링크를 유지한다. HTML의 번역 결과는 텍스트로 이스케이프해 삽입한다.
- 이미지 파일·이미지 속 글자·HTML 태그/속성·CSS·스크립트·첨부파일은 번역하지 않는다. 기존 HTML sandbox와 보안 필터를 그대로 적용한다. 번역으로 HTML 길이가 표시 한도 200,000자를 넘으면 원문을 유지한다.
- CORA 공지사항이 사용하는 로컬 NLLB 엔진 `http://127.0.0.1:8000/translate`를 서버에서 사용한다. CORA 코드·인증·설정은 변경하지 않았다. 새 외부 API·의존성은 추가하지 않았다.
- `POST /api/insights/translate/`는 slug/source/target/index/revision만 받고 공개 게시글의 텍스트를 직접 조회한다. 임의 본문·엔진 URL을 받지 않는다. 초안·비공개 404, 잘못된 언어/인덱스 400, 변경된 원문 409, 교차 사이트 403을 적용한다.
- 서버/브라우저가 같은 텍스트 계획을 사용하며 원문 전체 revision으로 편집 도중 결과가 섞이는 것을 막는다. 언어 이동은 이전 요청을 취소한다. 서버 캐시는 원문 언어·대상 언어·텍스트 해시별 최대 1,000개다. `INSIGHTS_DATA_DIR/translation-cache-v1.json`에 임시 파일→rename으로 저장하여 재시작·릴리스 전환 후 재사용한다. 작성 원문 저장소는 변경하지 않는다. 캐시 손상·쓰기 실패는 번역 성공을 막지 않는다.
- 숫자·기호만 있는 조각은 원문 그대로 사용한다. API는 추론을 최대 한 번 수행한 후 연속된 캐시 결과를 최대 64개까지 함께 반환한다. 브라우저는 완성된 문서를 원문 revision·언어별 최대 20개 메모리에 보관해 재전환 시 요청 없이 표시한다. 원문 변경 시 해당 문서 캐시를 재사용하지 않는다.
- 400자 이하 단위 순차 번역, 동시 추론 1개, 동일 요청 공유, 요청당 60초 제한, 엔진 실패 시 30초 대기를 유지한다. 긴 HTML 문서는 텍스트 위치 수에 따라 오래 걸릴 수 있다. 자동 번역 품질에 대한 전문 감수는 하지 않았다.
- 변경 위치: `InsightTranslation.tsx`, `InsightArticleContent.tsx`, 상세 `page.tsx`, `translation-document.ts`, `translation.ts`, 번역 API.
- 검증: 32개 테스트·webpack 빌드·TypeScript·변경 파일 ESLint·diff 검사 통과. 실제 CORA를 이용해 일반/HTML/rich 문서에서 상단 한국어→스페인어→영어→한국어 전환, 이미지·표·CSS 보존, 원문 저장 불변, 하단 안내 색상, 390px 가로 넘침 없음, 번역 실패 시 원문 유지 확인.

- 속도 검증 (2026-12-16): 일반/HTML/rich 문서 재전환은 번역 요청 0회, 새로고침은 1회. 130개 슬롯의 캐시된 검증 문서는 64·64·2개 묶음으로 3회 응답, 약 365ms. 운영 두 도메인의 짧은 게시물 재전환은 약 129–130ms, 캐시 새로고침은 약 277–314ms였다. 이는 해당 검증 환경의 캐시된 결과이며 최초 번역 시간의 보장이 아니다. 최초 추론은 로컬 엔진 처리 시간이 필요하다.

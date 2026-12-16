# S.CoreTech 홈페이지 개발팀 인수인계

기준일: 2026-12-16. 현재 상태의 기준은 [current-state.md](current-state.md)이며, 메뉴별 상세 구현은 [development-index.md](development-index.md)에서 찾는다. 이 문서는 개발·운영을 이어받는 사람이 소스, 영구 데이터, 외부 서비스와 배포 경계를 이해하기 위한 안내서다. 비밀번호, API 키, 운영 게시물 데이터는 포함하지 않는다.

## 1. 인수 범위와 운영 상태

| 구분 | 기준 |
| --- | --- |
| 서비스 | S.CoreTech 회사 홈페이지, KIWI 솔루션, 구축사례, 새소식, 관리자, 문의 |
| 운영 주소 | `https://escoretech.com.mx/`, `https://www.escoretech.com.mx/` |
| 소스 저장소 | [alexscshin73/escoretech](https://github.com/alexscshin73/escoretech), 공개 저장소, 기본 브랜치 `main` |
| 개발 소스 | `/home/scshin/projects/Home/escoretech` |
| 현재 운영 릴리스 | `/home/scshin/projects/Home/releases/20261216-contact-origin` |
| 운영 프로세스 | `escoretech-production.service`, `127.0.0.1:3100` |
| 운영 데이터 | `/home/scshin/projects/Home/shared/insights` |
| 운영 비밀 설정 | `/home/scshin/projects/Home/shared/production.env`, Git 제외 |
| 인수인계 변경 | 소스 정리·검증 작업과 운영 릴리스는 별개다. 변경한 파일이 있다는 이유만으로 운영 반영 또는 GitHub 반영을 의미하지 않는다. |

인수인계 시작 시 소스 브랜치는 `feat/company-product-refresh`였으며 미커밋 작업이 있었다. 인수인계 소스는 `chore/developer-handover-20261216` 브랜치에 보관한다. 해당 브랜치의 Git 로그로 최종 커밋을 확인하며 `main` 병합과 운영 배포는 별도다. 운영 릴리스 이름으로 Git 커밋을 추정하지 않는다.

## 2. 구현된 기능과 코드 위치

| 영역 | 최종 동작 | 주요 파일·상세 문서 |
| --- | --- | --- |
| 공통 | 한국어·스페인어·영어, 상단 메뉴와 언어 유지, 사이트 아이콘·공유 메타데이터 | `app/layout.tsx`, `app/components/`, 언어 Context·번역 데이터 |
| 회사소개 | 소개, 미션·비전·가치, 5S 브랜드 가치, 모바일 글자와 여백 조정, 첫 화면 9개 솔루션 카드 | `Hero.tsx`, `About.tsx`, `Philosophy.tsx`, `BrandStory.tsx`, `TypographyScope*`, `app/data/hero.ts`; [회사소개](company-development.md), [타이포그래피](company-typography.md) |
| 솔루션 | KIWI 소개, 주문 채널·매장 운영·클라우드 구성, 도입 효과, 구독 요금, 기본·추가 장비 | `app/solutions/`, `KiwiDetail*`, `KiwiArchitecture*`, `KiwiBenefits*`, `KiwiHardware*`, `app/data/kiwi.ts`; [솔루션](solutions-development.md) |
| 구축사례 | 두 사례와 이미지 갤러리, 기존 카테고리 경로의 통합 페이지 연결 | `app/references/`, `References.tsx`, `CaseHeading*`, `CaseGallery*`, `app/data/caseStudies.ts`; [구축사례](references-development.md) |
| 새소식 | 공개 글은 선택 언어에 관계없이 목록에 표시, 원문 보존, 언어 변경 시 본문 자동 번역, 대표 이미지·첨부 | `app/insights/`, `app/components/insights/`, `lib/insights/`; [새소식](insights-development.md) |
| 관리자 | 로그인·복구, 작성·수정·공개, 일반/HTML 편집, 이미지 붙여넣기·대표 이미지 선택 | `app/admin/`, `public/editor/`; [관리자](insights-admin.md), [편집기](insights-rich-editor.md) |
| 문의 | 서버에서 기존 CORE-MAIL API로 문의 전달; 원문·번역 병기 운영 반영 완료 ([상태](contact-mail.md)) | `app/api/contact/route.ts`, `lib/contact/send.ts`; [메일](contact-mail.md) |
| 운영 | 영구 데이터 검사, 백업, 정적 스냅샷, 장애 시 읽기 전용 서비스 | `scripts/operations/`, `scripts/backup/`, `scripts/build-backup.mjs`; [운영](local-production.md) |

메뉴별 콘텐츠는 데이터 파일과 해당 컴포넌트에서 관리한다. 문구 변경은 세 언어를 함께 확인하고, 회사소개 전용 글꼴 규칙을 다른 메뉴의 전역 CSS에 확장하지 않는다. 이미지 원본은 `public/` 아래의 해당 메뉴 디렉터리에서 관리한다.

구독 가격과 장비 사양·가격은 편집된 정적 콘텐츠이며 외부 판매처와 실시간 연동되지 않는다. 구축사례의 카테고리 정의는 존재하지만 독립된 다섯 목록·검색·페이지네이션을 구현한 상태는 아니다.

## 3. 개발 환경 재현

Node.js 22 계열, npm, Git이 필요하다. 운영 백업 도구에는 Python 3가 필요하다. 패키지는 `package-lock.json`에 맞춰 설치하며 임의로 의존성을 추가하지 않는다.

```bash
git clone https://github.com/alexscshin73/escoretech.git
cd escoretech
# 인수받은 최종 커밋 또는 브랜치로 전환한 뒤 진행한다.
nvm use
npm ci
cp .env.example .env.local
node scripts/insights-setup.mjs
npm run dev -- --hostname 127.0.0.1 --port 3001
```

기본 예제의 Origin은 `http://localhost:3001`이다. 브라우저도 이 주소를 사용하거나, 다른 호스트·포트로 실행하면 `.env.local`의 두 Origin을 동일하게 변경한다. 기존 개발 서비스가 3001을 사용하는 서버에서는 별도 포트를 선택한다. 다른 팀원의 개발 프로세스를 중지하지 않는다.

초기화 도구는 개발용 인증·콘텐츠를 생성하고 초기 비밀번호를 접근 제한 파일에 기록한다. 비밀번호 파일은 저장소에 넣거나 로그·문서에 복사하지 않는다. 선택적인 기존 소개 PDF가 없어도 일반 개발과 업로드 초기화가 가능해야 한다. 운영 데이터 디렉터리를 지정한 채 초기화 도구를 실행하지 않는다.

| 설정 이름 | 역할·주의 |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | 공개 페이지의 기준 URL. 개발에서는 개발 Origin, 운영에서는 실제 HTTPS 주소 |
| `INSIGHTS_ADMIN_ORIGIN` | 관리자 요청 Origin 검증. 스킴·호스트·포트까지 정확히 지정하고 경로를 붙이지 않음 |
| `INSIGHTS_DATA_DIR` | 개발 기본값은 소스의 `.data/insights`. 운영에서는 소스 밖의 영구 절대 경로 필수 |
| `CONTACT_MAIL_API_URL` | 기존 메일 서비스 주소. 개발 예제는 `http://127.0.0.1:8111` |
| `CONTACT_MAIL_API_KEY` | 서버 전용 비밀값. `NEXT_PUBLIC_` 접두어 사용 금지 |
| `PLAYWRIGHT_MODULE`, `FIREFOX_EXECUTABLE` | 별도 브라우저 검증 스크립트 실행 시 설치 위치 지정 |

새소식 번역은 현재 `http://127.0.0.1:8000/translate`의 로컬 CORA 공유 bunny NLLB 엔진을 사용한다. 이 주소는 현재 구현에 고정되어 있다. 독립 개발 PC에서 번역·메일까지 확인하려면 해당 서비스 접근 구성이 별도로 필요하다. 홈페이지 소스만 복제했다고 이 서비스까지 설치되는 것은 아니다. 문의 번역은 별도로 `http://127.0.0.1:8001/v1/chat/completions`의 `Qwen/Qwen3.6-35B-A3B-FP8`을 재사용하며 원문 전체를 한 번 요청한다. 두 엔진은 홈페이지 밖의 공유 서비스다. [모델 교체 검토](translation-model-review.md)를 참고한다.

이 서버의 기존 개발 서비스는 `escoretech-dev.service`이며 인수 점검 당시 transient unit(`/run/user/1003/systemd/transient/`)이었다. 이번 인수 정리에서는 영구 user unit으로 변경하지 않았다. 재부팅 후 개발 서버 유지가 필요한 경우 영구 unit 구성이 별도로 필요하다. 개발 서비스와 운영 서비스는 소스 경로, 포트, 데이터 경로를 분리한다.

## 4. 콘텐츠·언어·편집 규칙

- 언어는 `escoretech.locale`에 저장한다. 내부 메뉴 이동은 현재 언어를 유지하고, 새소식의 명시적인 URL 언어는 우선한다. 직접 진입·새로고침은 서버 기본 언어와 저장된 브라우저 언어의 차이를 별도로 점검해야 한다.
- 새소식은 작성 언어 원문을 보관한다. 선택 언어의 작성본이 있으면 우선 사용하고, 없으면 공개 원문을 번역한다. 이미지의 글자를 OCR 번역하지 않는다.
- 번역 문서는 하단에 다른 색상의 번역 오류 가능 안내를 표시한다. 제목·본문은 번역하되 표·CSS·이미지 구조는 보존한다. 번역 결과는 검수된 법률·전문 번역을 의미하지 않는다.
- HTML 전체 문서와 스타일은 격리된 문서 보기에서 처리한다. 일반 편집에서 그림을 넣고 대표 이미지를 따로 유지할 수 있다. 일반 보기에서 실제 수정하면 허용된 표현으로 재직렬화되므로 실행 가능한 임의 HTML을 그대로 보장하지 않는다.
- 임의 스크립트·이벤트·외부 CSS·폼 등은 실행하지 않는다. 등록된 로컬 업로드 이미지를 사용한다. 체크리스트는 지원되는 구조에서만 동작하며 독자의 체크 상태를 서버에 저장하지 않는다.
- 본문 12,000자 제한은 제거되었지만 무제한 업로드 정책은 아니다. 현재 검증 한도는 HTML 200,000자, 본문 100,000자이며 수정 시 서버·편집기·문서를 함께 확인한다.
- PNG·JPEG·WebP·PDF 업로드는 파일당 10MB, 언어별 이미지·첨부 개수 제한이 있다. 공개 게시물에서 참조하는 파일만 비로그인 사용자에게 제공한다. 삭제된 글의 파일은 즉시 물리 삭제하지 않는다.

사이트 공유용 홈페이지 메타데이터는 회사 로고·주소와 한국어 소개 첫 문장으로 고정한다. 게시물 링크는 해당 글의 대표 이미지를 사용할 수 있다. 카카오톡 미리보기는 별도 캐시이므로 페이지 수정과 캐시 갱신을 구분한다.

## 5. 데이터와 인증의 운영 경계

`auth.json`, `content.json`, `uploads/`는 함께 관리하는 영구 데이터다. 파일 잠금과 임시 파일 교체로 쓰기를 보호하지만 관계형 DB가 아니므로 **공유 데이터를 쓰는 운영 Node 프로세스는 하나로 유지한다.** 여러 인스턴스 또는 일시적인 서버리스 파일시스템으로 이전하려면 저장 계층부터 변경해야 한다.

관리자 비밀번호는 salt와 scrypt hash로 저장하며 세션 토큰도 해시로 보관한다. 운영 쿠키에는 HttpOnly·SameSite·Secure 제약이 있다. 세션 유효기간은 8시간이다. 복구는 요청 메일의 승인 링크를 통해 처리하며 링크는 30분·1회 사용 제한이다. 초기화 시 기존 세션을 폐기한다. 복구용 비밀번호나 해시는 인수 문서에 기록하지 않는다.

콘솔에서 비밀번호를 재설정해야 한다면 서비스를 중지하고 백업한 뒤 `scripts/insights-reset-password.mjs`의 입력 절차를 따른다. 비밀번호를 셸 인자·히스토리에 넣지 않는다. 운영 인증 파일을 개발 환경으로 복제하지 않는다.

번역 캐시 `translation-cache-v1.json`은 재생성 가능한 데이터다. 원문·언어를 기준으로 해시하며 일부 요청은 메모리 캐시를 사용한다. 긴 최초 번역은 단일 엔진을 순차 사용하므로 느릴 수 있다. 캐시 성능 수치는 처리시간 보장값이 아니며, 동시 추론 개수만 늘리면 공유 엔진에 부담을 줄 수 있다.

## 6. 검증 명령과 완료 판정

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run build:backup
```

`build`는 webpack 기반 Next 프로덕션 빌드다. `typecheck`는 Next 타입 생성 후 TypeScript를 검사한다. 테스트 실행기는 새소식·복구·번역, 백업 스냅샷·Worker, 문의, 초기화 회귀 검증을 묶는다. 2026-12-16 인수 정리에서 `npm test` 47개(32+10+4+1)와 `npm run lint` 통과를 확인했다. 타입 검사·프로덕션 빌드·정적 백업 빌드도 통과했다. 격리 운영 빌드의 PC 1440px/모바일 390px × 세 언어 메뉴 검사와 정적 공개 글 13개 × 세 언어 상세 39개 검사를 통과했다. 정적 사이트에는 API 요청·런타임 오류가 없고 관리자 경로가 없다. 기존 백업 34개 파일의 해시도 검증했다. 이번 빌드는 기존 잠금 파일 기반 설치 의존성을 재사용했으며 새 머신에서 npm ci를 재실행한 검증은 아니다. 자동 검증 통과가 실제 기기·메일 배달 검증을 대신하지 않는다.

브라우저 회귀 검증은 `scripts/*browser-test.mjs`와 `scripts/language-navigation-test.mjs`를 사용한다. Playwright·Firefox는 별도 설치 경로를 받으며 일반 npm 의존성에 포함되지 않는다. 관리자 편집·복구 테스트는 격리 데이터와 테스트 서버를 사용해야 한다. 동일한 테스트 포트를 사용하는 스크립트는 순차 실행한다.

출시 전에는 세 언어의 메뉴 이동, 모바일 폭, 새소식 원문·번역·이미지·첨부, 일반/HTML 편집 왕복, 대표 이미지 유지, 관리자 비로그인 접근 차단을 확인한다. 실제 메일 발송은 운영 외부 효과가 있으므로 정해진 시험 수신자로 확인하고 API 접수 성공과 받은편지함 도착을 구분한다.

## 7. 배포 절차

운영 흐름은 `운영 도메인 → Cloudflare Worker → origin.escoretech.com.mx → Cloudflare Tunnel → 127.0.0.1:3100`이다. 세부 설정과 기존 복구 이력은 [local-production.md](local-production.md)를 따른다.

1. 인수 브랜치의 diff를 검토하고 비밀값·운영 데이터·생성 파일이 포함되지 않았는지 확인한다. 검증을 통과한 소스를 커밋하고 커밋 ID를 기록한다. 기본 `main`으로의 병합과 운영 배포는 별도 단계다.
2. 운영 데이터 백업을 실행하고 아카이브 검증을 통과시킨다. 현재 서비스 unit, 이전 릴리스 경로와 환경 파일 위치를 보관한다.
3. 새 릴리스 디렉터리를 만들고 확정 커밋의 소스만 준비한다. `npm ci` 후 `npm run build`를 실행한다. 개발 `.env.local`, `.data`, 로그·시험 산출물을 복사하지 않는다.
4. `INSIGHTS_DATA_DIR`는 기존 영구 데이터로 연결하고 비밀 설정은 외부 `production.env`에서 읽는다. 운영 데이터에 setup을 실행하지 않는다. 현재 운영 인스턴스와 동시에 게시물 쓰기를 수행하지 않는다.
5. `scripts/operations/systemd/escoretech-production.service`를 참고하여 설치된 unit의 새 `WorkingDirectory`, Node 경로, 환경 파일, 데이터 검사 경로를 확인한다. `systemctl --user daemon-reload` 후 운영 서비스를 재시작한다.
6. 내부 포트와 두 공개 도메인에서 200 응답, `X-Escoretech-Source: local`, 관리자 로그인 및 공개/비공개 파일 접근을 확인한다. 로그 오류·신규 콘텐츠를 확인한다.
7. 운영 릴리스·커밋·확인 시각·검증 범위를 `current-state.md`와 운영 문서에 갱신한다. 정적 백업 갱신 여부도 별도 기록한다.

```bash
systemctl --user status escoretech-production.service escoretech-cloudflared.service
journalctl --user -u escoretech-production.service -n 80
curl -I http://127.0.0.1:3100/
curl -I https://escoretech.com.mx/
curl -I https://www.escoretech.com.mx/
```

현재 서비스 템플릿의 `ExecStartPre`와 백업 서비스는 릴리스 디렉터리가 아니라 개발 소스 아래의 운영 스크립트를 참조한다. 따라서 해당 스크립트 변경은 다음 운영 재시작·백업에도 영향을 준다. 개발팀은 이 경계를 유지할지 릴리스에 고정할지 결정하고 양쪽 경로를 함께 검증해야 한다.

## 8. 정적 백업과 장애 대응

`npm run build:backup`은 읽기 전용 스냅샷을 만드는 작업이며 Cloudflare 업로드 명령이 아니다. 공개 데이터만 포함되었는지 확인한 후 Pages에 별도 배포하고 `scripts/operations/cloudflare/worker.mjs`의 `BACKUP` 주소 및 실제 Worker를 함께 갱신한다. 스냅샷의 원본 커밋 기록은 깨끗한 작업 트리에서 생성할 때에만 정확한 소스 추적 근거가 된다.

현재 문서상 백업 주소는 `https://d27e2598.escoretech.pages.dev`다. 새 글이나 이미지가 자동 동기화되지 않는다. 로컬 서버가 5xx 또는 15초 이내 응답하지 않으면 GET/HEAD 페이지를 백업으로 제공한다. 문의 POST만 번역과 두 메일 전송을 위해 90초를 허용하며 백업으로 재전송하지 않는다. 관리자·API·쓰기 요청은 503이며, 번역 엔진도 정적 사이트에서 실행되지 않는다. 404는 정상 원본의 응답을 유지한다.

장애 시 `X-Escoretech-Source`와 두 사용자 서비스의 상태·로그를 먼저 확인한다. 앱 회귀는 이전 릴리스로 `WorkingDirectory`를 되돌려 재시작하는 방식으로 복구한다. 콘텐츠 구조 변경이 있었다면 이전 앱이 현재 데이터를 읽을 수 있는지도 확인한다. 소스 롤백만으로 데이터가 과거로 돌아가지는 않는다.

Cloudflare Worker 라우트 제거를 통한 과거 Pages 전환은 별도의 긴급 수단이다. 정적 사이트에서는 관리자 기능이 복구되지 않으며 메일 DNS·다른 CORA 경로를 변경하지 않는다. 과거 장애 전환 시험 이력과 이번 인수 시점의 재시험 여부를 혼동하지 않는다.

## 9. 백업과 데이터 복원

`escoretech-backup.timer`는 매일 서버 시간 03:15 이후 최대 5분 내 백업한다. 서버 타임존을 확인해야 한다. 최근 14개를 `/home/scshin/projects/Home/backups/local-production`에 보관하며 `auth.json`, `content.json`, `uploads/`와 SHA256 manifest를 함께 저장한다.

```bash
systemctl --user list-timers escoretech-backup.timer
systemctl --user start escoretech-backup.service
python3 scripts/operations/backup.py --verify /절대경로/백업파일.tar.gz
```

복원은 운영 서비스를 중지하고 현재 데이터를 별도 보존한 뒤 진행한다. 검증한 아카이브를 새 격리 디렉터리에 안전하게 해제하고 파일 경로·해시·소유권·권한을 확인한다. 인증·콘텐츠·업로드를 일관된 한 시점으로 복원한 뒤 서비스를 다시 시작한다. 관리자 로그인, 공개 글과 이미지, 비공개 자료 접근 차단을 확인한다. 복구 시점 이후 작성된 콘텐츠의 손실 가능성을 기록한다.

신뢰하지 않는 tar 파일을 운영 디렉터리에 직접 풀지 않는다. `.write-lock`이 남았다면 모든 writer가 중지되었는지 확인한 뒤 처리하며 실행 중인 잠금을 임의 삭제하지 않는다. 번역 캐시는 없어도 다시 생성할 수 있다.

**같은 로컬 디스크의 백업은 디스크 분실·고장에 대비한 외부 백업이 아니다.** 외부 저장소 보관과 복원 정기 시험은 운영팀이 별도로 마련해야 한다. 정적 홈페이지 스냅샷으로 관리자 인증이나 원본 콘텐츠 전체를 복구할 수 없다.

## 10. 남은 확인 사항과 인수 담당

| 항목 | 인수 시 확인할 내용 | 담당 역할 |
| --- | --- | --- |
| GitHub | 최종 브랜치·커밋·push, main 병합 기준, 저장소 관리 권한·보호 규칙 | 개발 책임자 |
| 빌드·검증 | lint/typecheck/test/build/정적 빌드 실제 결과와 브라우저 검증 범위 | 개발·QA |
| 개발 서비스 | transient unit의 영구화 여부, 포트·환경 분리, 재부팅 후 동작 | 개발·서버 운영 |
| 운영 권한 | 서버·Cloudflare·GitHub·메일 서비스 접근을 개인 비밀값 공유 없이 이전 | 시스템 소유자 |
| 메일·번역 | CORE-MAIL 접수와 실제 배달, 로컬 엔진 생존 여부, 최초 번역 지연 | 서비스 운영 |
| 백업 | 외부 보관, 보존 기간, 정기 복원 시험, 운영 데이터 접근 권한 | 서버 운영 |
| 모바일·공유 | 실제 iPhone 카카오톡·홈 화면 아이콘·미리보기 캐시, 좁은 화면 확인 | QA |
| 콘텐츠 | 요금·장비 판매처 가격, 번역 정확성, 이미지 권리·공개 여부 | 콘텐츠 운영 |

기존 기준 문서에는 320px 솔루션 화면 일부의 가로 넘침, 긴 최초 번역의 지연 등 제한이 기록되어 있다. 인수 과정에서 검증되지 않은 항목을 해결 완료로 표시하지 않는다. 실제 기기 확인, 받은편지함 도착, Cloudflare 장애 전환 재시험, 외부 백업은 각각 별도의 증거가 필요하다.

앞으로의 변경은 메뉴별 개발 문서와 `current-state.md`의 해당 항목을 최신 상태로 교체한다. 대화 전문이나 폐기안을 누적하지 않고, 최종 동작·소스 반영·운영 배포·검증 범위를 구분하여 기록한다.

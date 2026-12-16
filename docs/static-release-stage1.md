# 1단계: Cloudflare Pages 정적 운영 배포

신규 사이트의 공개 화면을 기존 escoretech Pages 프로젝트에 직접 배포한다. 동적 개발 소스는 유지한다.

## 생성

```sh
STATIC_SITE_MODE=production npm run build:backup
```

INSIGHTS_DATA_DIR은 절대 경로로 지정할 수 있으며 기본값은 `.data/insights`이다. 빌드 시 공개 상태이며 게시일이 도래한 게시물과 참조 파일만 스냅샷으로 포함한다. 산출물은 `.backup-build/out`, 기록은 `.backup-build/manifest.json`이다. 비공개 데이터와 자격증명은 Git 및 배포에 포함하지 않는다.

## 기능 범위

- 회사소개, KIWI, 구축사례, 연락처, 오시는 길 및 공개 새소식 조회
- 새소식은 빌드 시점 스냅샷: 변경 내용을 반영하려면 다시 빌드·배포
- 관리자 및 API 제외
- 문의는 이메일 앱 연결: 서버 발송 및 고객 자동 확인 이메일은 제공하지 않음
- 기존 동적 소스의 관리자와 메일 기능은 변경하지 않음

## 배포

Cloudflare Pages Edit 토큰을 환경변수 CLOUDFLARE_API_TOKEN으로 안전하게 주입한다. 토큰을 커밋하거나 로그에 출력하지 않는다.

```sh
npx wrangler pages deploy .backup-build/out --project-name escoretech --branch static-release-preview
# 미리보기 검증 후 동일 산출물 운영 반영
npx wrangler pages deploy .backup-build/out --project-name escoretech --branch main
```

기존 Git 연동 기본 빌드는 동적 앱용이므로 그대로 main에 병합하여 정적 배포하지 않는다. 이번 배포는 위 직접 업로드 방식이다.

## 복구 및 검증

전환 전 운영 deployment: `fa08b4f9-4fdf-4825-9f40-b0d00531c86b`.
Cloudflare 프로젝트의 Deployments에서 해당 배포로 Rollback할 수 있다. 프로젝트 설정 및 소스 백업은 저장소 외부 `../backups/step1-20261214/`에 보관했다.

검증: lint, TypeScript, 스냅샷 단위 테스트 5개, Firefox 공개 주요 경로·다국어 새소식 필터·상세·이미지·모바일 폭·API 호출 없음·런타임 오류 없음.

2단계 로컬 운영 서버 배포와 복원 검증은 완료했다. 상세 상태는 [로컬 운영 기록](local-production.md)을 참조한다. 이 문서는 당시 1단계 기록이다. 이후 운영 도메인 및 Worker 구성이 변경되었으므로 현재 배포·장애 전환 상태는 [현재 상태](current-state.md)와 [인수인계](developer-handover.md)를 따른다.

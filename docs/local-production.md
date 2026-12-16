# 로컬 운영 및 전환 진행표

| 단계 | 상태 | 검증 |
| --- | --- | --- |
| 1. 운영본 보존·정적 백업 | 완료 | 기존 소스·Git·Cloudflare 설정 보존, 정적 배포 및 브라우저 확인 |
| 2. 로컬 운영 서버 | 완료 | 로그인, 빈 요약 게시물 생성·수정, 서비스 재시작 후 데이터·세션 유지, 삭제·로그아웃, 백업 복원 검증 |
| 3. 운영 도메인 전환 | 완료 | 두 운영 도메인에서 로컬 서버 응답 확인 |
| 4. 자동 장애 전환·복구 | 완료 | 서버 중지 시 백업 200·관리자/API 503, 재시작 시 로컬 복귀 확인 |

운영 도메인 `escoretech.com.mx`와 `www.escoretech.com.mx`는 Cloudflare Worker를 통해 로컬 서버를 제공한다. 로컬 서버 장애 시 읽기 전용 정적 백업으로 자동 전환하고, 복구 후 정상 서버로 복귀한다.

## 로컬 서버

- 릴리스: `/home/scshin/projects/Home/releases/20261216-contact-hangul`
- 내부 주소: `http://127.0.0.1:3100`
- 영구 데이터: `/home/scshin/projects/Home/shared/insights`
- 비밀 설정: `/home/scshin/projects/Home/shared/production.env` (Git 제외)
- 사용자 서비스: `escoretech-production.service`
- 자동 재시작 및 사용자 linger 활성화
- 문의 메일은 기존 CORA 서비스를 사용한다. 실제 외부 메일 전송은 이번 점검에서 추가 실행하지 않았다.

```bash
systemctl --user status escoretech-production.service
systemctl --user restart escoretech-production.service
journalctl --user -u escoretech-production.service -n 80
```

## 백업

`escoretech-backup.timer`가 매일 03:15 이후 최대 5분 내 실행한다. 인증·게시물·업로드를 함께 보관하고 SHA256을 검증한다. 최근 14개를 보관한다.

- 위치: `/home/scshin/projects/Home/backups/local-production`
- 수동 실행: `systemctl --user start escoretech-backup.service`
- 검증: `python3 scripts/operations/backup.py --verify <백업파일>`
- 격리 디렉터리에 실제 복원하여 25개 파일 해시와 게시물 5개를 확인했다.

복구 시 먼저 서비스를 중지하고 현재 데이터를 별도로 보존한다. 검증한 아카이브를 새 디렉터리에 안전하게 압축 해제한 뒤 `auth.json`, `content.json`, `uploads`를 영구 데이터 위치에 복원한다. 소유권과 접근권한을 확인하고 서비스를 재시작한다. 운영 데이터 위에 검증 없이 덮어쓰지 않는다.

이 백업은 같은 로컬 디스크에 있으므로 디스크 손실까지 보호하지 않는다. Cloudflare 정적 사이트도 관리자 데이터의 복구 백업을 대신하지 않는다.

## 운영 라우팅 및 장애 전환

- Worker: `escoretech-website-router`
- 운영 경로: 두 운영 도메인 → Worker → `https://origin.escoretech.com.mx` → Cloudflare Tunnel → `127.0.0.1:3100`
- Tunnel: `escoretech-website` (`c9efdd2d-380e-4a0e-b357-70fc1a2ece29`)
- Tunnel 사용자 서비스: `escoretech-cloudflared.service` (자동 시작·재시작)
- 고정 정적 백업: `https://d27e2598.escoretech.pages.dev`
- 응답 확인 헤더: `X-Escoretech-Source: local`, `backup`, `unavailable`

로컬 응답이 5xx이거나 15초(문의 POST는 번역·메일 발송을 위해 90초) 안에 응답하지 않으면 GET/HEAD 페이지는 백업을 제공한다. `/api`, `/admin` 및 쓰기 요청은 503으로 실패를 명시한다. 404는 로컬 응답을 유지한다. 백업에 쿠키를 전달하지 않으며 전환 응답은 캐시하지 않는다. 기존 CORA 메일 DNS와 Tunnel 경로는 유지했다.

두 운영 도메인 모두 실제 서비스 중지·재시작으로 정상 200 → 백업 200 → 정상 200을 검증했다. 장애 중 관리자/API는 503이었다. 시험 후 서비스를 정상 복구했고 임시 시험 도메인은 삭제했다.

정적 백업은 배포 시점 스냅샷이다. 새 게시글·이미지가 자동 반영되지는 않으므로 정적 백업을 새로 배포하고 Worker의 BACKUP 주소를 갱신해야 한다.

```bash
systemctl --user status escoretech-production.service escoretech-cloudflared.service
node --test scripts/operations/cloudflare/worker.test.mjs
```

## 긴급 롤백

Cloudflare에서 아래 두 Worker 라우트만 제거하면 기존 CNAME이 가리키는 Pages 사이트로 돌아간다. DNS 및 메일 설정은 변경하지 않는다.

- `escoretech.com.mx/*`: `5f3f1ea1ffd145c28749c177d224729a`
- `www.escoretech.com.mx/*`: `e8fe6bdbdfbc4044ad6bc88f5cbcd79c`

원본 운영 배포는 `https://fa08b4f9.escoretech.pages.dev`에 보존되어 있다. 로컬 데이터 복원은 위 백업 절차를 따른다.

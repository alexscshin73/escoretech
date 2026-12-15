# 로컬 운영 및 전환 진행표

| 단계 | 상태 | 검증 |
| --- | --- | --- |
| 1. 운영본 보존·정적 백업 | 완료 | 기존 소스·Git·Cloudflare 설정 보존, 정적 배포 및 브라우저 확인 |
| 2. 로컬 운영 서버 | 완료 | 로그인, 빈 요약 게시물 생성·수정, 서비스 재시작 후 데이터·세션 유지, 삭제·로그아웃, 백업 복원 검증 |
| 3. 운영 도메인 전환 | 대기 | Cloudflare DNS·Tunnel·라우팅 설정 권한 확인 필요 |
| 4. 자동 장애 전환·복구 | 대기 | 실제 장애·복구 시험 전에는 완료로 취급하지 않음 |

현재 운영 도메인은 Cloudflare 정적 사이트를 제공한다. 로컬 서버 장애에 따라 전환되는 구성은 아직 아니다.

## 로컬 서버

- 릴리스: `/home/scshin/projects/Home/releases/20261214-local-production`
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

## 전환 조건

새 Pages 배포 토큰은 Pages Edit 권한만 있다. DNS 변경, Tunnel 구성, 자동 전환용 Worker 라우팅에는 별도의 해당 권한이 필요하다. 기존 CORA 메일의 DNS·Tunnel 경로는 유지한다.

전환 전 로컬 사이트의 공개 시험 주소를 먼저 검증하고, 독립적인 Pages 백업 주소를 유지한다. 자동 장애 전환은 정적 GET 페이지에 적용하되 로그인·업로드·메일 POST 요청을 정적 사이트로 보내 성공한 것처럼 처리하지 않는다. 장애 중에는 쓰기 기능 중단을 명시해야 한다.

# 협업 가이드

## 브랜치

```
main ────────────────●──────────────●────────▶  항상 배포 가능 (머지되면 자동 배포)
  ├─ 2013 ──●──●──┘ (PR)         │
  ├─ 2020 ──●──●──●──────────────┘ (PR)
  ├─ 2026 ──●──●──▶
  └─ feat/… · fix/…  공용 코드 작업 (짧게 쓰고 머지)
```

- `main` — 항상 배포 가능한 상태. PR로만 머지
- **`<연도>` (예: `2020`)** — 연도 담당자의 장기 작업 브랜치. **`src/years/<연도>/` 와 `public/years/<연도>/` 만 고칩니다**
  (자세한 규칙: [src/years/README.md](src/years/README.md)). 그래서 연도 브랜치끼리는 충돌이 나지 않습니다
- 공용 코드(엔진·거리·공통 가게·UI)가 필요하면 `main`에서 `feat/…`·`fix/…` 를 따서 PR → 머지 후 각 연도 브랜치에서 `git merge main`

| 브랜치 이름           | 용도                        | 예                     |
| --------------------- | --------------------------- | ---------------------- |
| `<연도>` (예: `2020`) | 그 해 데이터·가게·소품·고증 | `2020`                 |
| `feat/`               | 공용 기능                   | `feat/kakao-login`     |
| `fix/`                | 버그 수정                   | `fix/camera-clipping`  |
| `art/`                | 공용 3D·디자인              | `art/building-facades` |
| `docs/`               | 문서                        | `docs/setup-guide`     |

```bash
# 처음 한 번
git fetch origin && git switch 2020

# 작업할 때마다
git pull                      # 같은 연도 팀원 작업 받기
git merge origin/main         # 공용 코드 최신으로 (가끔)
# src/years/2020/ 에서 작업 → 커밋
git push
# 한 덩어리 끝나면 GitHub에서 2020 → main PR (Squash 말고 "Create a merge commit" 권장: 브랜치를 계속 쓰니까)
```

새 연도(예: 2016)를 시작할 땐 `main`에서 `2016` 브랜치를 따고 `cp -r src/years/2013 src/years/2016` 부터.

## 커밋 메시지

`<타입>: <무엇을>` 형식, 한국어 OK.

```
feat: 2016년 전용 가게 추가
fix: 2020년 마스크 판정 오류 수정
data: 2016년 연도 데이터 추가
art: 학교 건물 창문 디테일
refactor: NPC 이동 로직 분리
docs: README 실행 방법 보강
```

## PR 규칙

1. 하나의 PR은 하나의 주제만 (예: "2016년 추가"와 "카메라 수정"은 따로)
2. `npm run check`와 `npm run build`가 통과해야 함 (CI가 자동 확인)
3. 화면이 바뀌면 스크린샷 첨부, 고증 데이터면 **출처 링크 필수**
4. 리뷰어 1명 이상 승인 후 머지 (`feat/`·`fix/`는 Squash, 연도 브랜치는 merge commit)

## 영역 나누기 (충돌 줄이기)

파일이 영역별로 나뉘어 있어서 담당을 나누면 충돌이 거의 없습니다.

| 영역        | 주로 건드리는 파일                                      |
| ----------- | ------------------------------------------------------- |
| 월드/3D     | `src/world/*`, `src/data/buildings.js`                  |
| 아바타/의상 | `src/actors/avatar.js`, `src/data/items.js`             |
| 연도별 작업 | `src/years/<연도>/*` (연도별 폴더라 병렬 작업 가능)     |
| UI/인벤토리 | `src/ui/*`, `src/styles.css`, `index.html`              |
| 공용 실내   | `src/interiors/*` (공통 가게·아파트·영화관·모퉁이 가게) |
| 게임 로직   | `src/game.js`, `src/actors/actors.js`, `src/systems/*`  |

`src/game.js`와 `src/core/*`는 여러 영역이 의존하니 크게 바꿀 땐 이슈로 먼저 공유해 주세요.

## 저장소 관리자 최초 설정

- Settings → Pages → Source: **GitHub Actions**
- Settings → Branches → `main` 보호 규칙: PR 필수, 승인 1명, `CI / check` 통과 필수
- Settings → General → Pull Requests: Squash + Merge commit 허용, 머지 후 브랜치 자동 삭제는 **끄기** (연도 브랜치를 계속 쓰므로)

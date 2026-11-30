# 협업 가이드

## 브랜치

- `main` — 항상 배포 가능한 상태. **직접 push 금지**, PR로만 머지 (머지되면 자동 배포)
- 작업 브랜치는 `main`에서 따서 아래 이름으로:

| 접두어  | 용도             | 예                     |
| ------- | ---------------- | ---------------------- |
| `feat/` | 새 기능          | `feat/kakao-login`     |
| `fix/`  | 버그 수정        | `fix/camera-clipping`  |
| `data/` | 연도 데이터·고증 | `data/year-2016`       |
| `art/`  | 3D 모델·디자인   | `art/building-facades` |
| `docs/` | 문서             | `docs/setup-guide`     |

```bash
git switch main && git pull
git switch -c feat/my-feature
# 작업 → 커밋
git push -u origin feat/my-feature
# GitHub에서 PR 생성 → 리뷰 1명 승인 → Squash and merge
```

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
4. 리뷰어 1명 이상 승인 후 **Squash and merge**

## 영역 나누기 (충돌 줄이기)

파일이 영역별로 나뉘어 있어서 담당을 나누면 충돌이 거의 없습니다.

| 영역             | 주로 건드리는 파일                                          |
| ---------------- | ----------------------------------------------------------- |
| 월드/3D          | `src/world/*`, `src/data/buildings.js`                      |
| 아바타/의상      | `src/actors/avatar.js`, `src/data/items.js`                 |
| 연도 데이터·고증 | `src/data/years/*.js` (연도별로 파일이 달라 병렬 작업 가능) |
| UI/인벤토리      | `src/ui/*`, `src/styles.css`, `index.html`                  |
| 가게 실내        | `src/interiors/*` (가게별 객체라 병렬 작업 가능)            |
| 게임 로직        | `src/game.js`, `src/actors/actors.js`, `src/systems/*`      |

`src/game.js`와 `src/core/*`는 여러 영역이 의존하니 크게 바꿀 땐 이슈로 먼저 공유해 주세요.

## 저장소 관리자 최초 설정

- Settings → Pages → Source: **GitHub Actions**
- Settings → Branches → `main` 보호 규칙: PR 필수, 승인 1명, `CI / check` 통과 필수
- Settings → General → Pull Requests: Squash merging만 허용, 머지 후 브랜치 자동 삭제

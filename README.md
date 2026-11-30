# 그때 그 거리 · 은행동

연도를 고르면 대전 은행동 거리가 그 해의 모습으로 바뀌는 3D 웹앱입니다.
그 해의 노래, 간판, 사람들의 옷차림, SNS 피드 속을 걸으며 그때 그 시절을 되돌아봅니다.

> 현재 버전: **프로토타입 v0.1** — 2013 · 2020 · 2026 세 연도

## 주요 기능

| 기능 | 설명 |
| --- | --- |
| 온보딩 | 닉네임, 성별, 기본 옷차림, 도착 연도 선택 (로그인은 추후) |
| 3D 거리 | 은행동풍 아케이드 거리. 학교 · 식당 · 편의점 · 옷가게 · 화장품 가게 입장 가능 |
| 연도 전환 | 간판, 조명, 소품, NPC 옷차림, BGM, 피드가 연도별로 바뀜 |
| 유행 판정 | 그 해에 안 맞는 옷을 입으면 NPC들이 수군거림. 옷가게에서 갈아입기 |
| 휴대폰 | 연도별 기기 모양 + 얼굴책(SNS) · 뮤직 · 유행체크 앱. 가상 사용자들이 글을 올리고 댓글을 담 |
| 배경음악 | 그 해 대표곡 정보 표시 + 분위기만 닮은 **오리지널 합성 BGM** (실제 음원은 라이선스 후 연결) |

조작: 바닥 클릭 / WASD 이동 · 드래그 시점 회전 · 휠 확대/축소 · 건물 앞에서 `E` 또는 "들어가기"

## 시작하기

```bash
# Node 20 이상 (권장 22, .nvmrc 참고)
npm install
npm run dev      # http://localhost:5173
```

| 명령 | 하는 일 |
| --- | --- |
| `npm run dev` | 개발 서버 (같은 와이파이의 휴대폰에서도 접속 가능) |
| `npm run build` | `dist/`에 배포용 빌드 |
| `npm run preview` | 빌드 결과 미리보기 |
| `npm run check` | 연도 데이터 검증 (CI에서도 실행) |
| `npm run format` | Prettier 정리 |

## 폴더 구조

```
src/
├─ main.js            진입점 (폰트 로드 후 부팅)
├─ game.js            연도 전환 · 입력 · 카메라 · 메인 루프
├─ styles.css
├─ core/              렌더러·씬(engine), 전역 상태(state), 유틸
├─ data/              ★ 콘텐츠는 대부분 여기
│  ├─ years/2013.js   연도별 노래·간판·게시글·NPC 옷·메뉴·BGM
│  ├─ items.js        의상 아이템과 유행 연도(eras)
│  └─ buildings.js    핵심 건물과 거리 배치
├─ world/             3D 지형(static), 연도별 건물(yearWorld), 소품(props), 텍스처
├─ actors/            아바타 모델(avatar), 플레이어·NPC 이동/말풍선(actors)
├─ systems/           유행 판정(fit), BGM(audio)
└─ ui/                HUD, 모달, 건물 내부 화면, 휴대폰, 온보딩
```

자세한 구조: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) · 연도 추가 방법: [docs/YEAR_DATA.md](docs/YEAR_DATA.md) · 할 일: [docs/ROADMAP.md](docs/ROADMAP.md)

## 협업

브랜치 전략, 커밋 규칙, PR 절차는 [CONTRIBUTING.md](CONTRIBUTING.md)를 봐주세요.
`main`에 머지되면 GitHub Actions가 자동으로 GitHub Pages에 배포합니다.

## 저작권 메모

- BGM은 직접 합성한 오리지널 루프입니다. 차트 곡은 **제목·가수 정보만** 표시하며, 실제 음원 사용은 라이선스 계약 후 진행합니다.
- SNS 앱 이름은 실제 상표 대신 '얼굴책'을 씁니다. 가게 이름도 모두 가상입니다.
- 라이선스(LICENSE)는 팀에서 정한 뒤 추가하세요. 없으면 기본적으로 모든 권리가 저작자에게 있습니다.

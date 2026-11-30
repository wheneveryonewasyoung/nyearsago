# 구조

## 흐름

```
main.js ─ 폰트 로드 ─▶ game.boot()
                         ├─ ui/intro.initIntro()      온보딩 이벤트
                         ├─ setYear(year)             ─▶ world/yearWorld.buildYear()  가게·포스터·소품·조명
                         │                            ─▶ actors.spawnStreetNPCs()     그 해 NPC
                         ├─ 가게 문 hotspot(E)         ─▶ world/interior.enterShop()   거리 숨기고 실내 짓기
                         │                               (interiors/* · years/<연도>/shops.js 의 build(ctx)) / leaveShop()
                         └─ requestAnimationFrame(frame)
                                 ├─ 입력(클릭/WASD) → player.target
                                 ├─ actors.stepActor()   이동·충돌·애니메이션
                                 ├─ ambient()            NPC 대사 · 수군거림
                                 ├─ nearHotspot()        상호작용 지점 근처면 "E" 버튼 표시
                                 └─ 카메라 추적 · 말풍선 위치 · 렌더
```

## 맵

`world/map.js`의 `MAP` 하나가 "지금 있는 곳"입니다 (거리 또는 가게 실내). 이동 경계·충돌·클릭 대상·상호작용 지점·카메라 고정 여부가 전부 여기 들어 있고, 이동/클릭/상호작용 코드는 MAP만 봅니다. 실내는 거리와 같은 씬에 짓고 거리(`streetRoot`)와 거리 NPC를 숨겼다가 나올 때 되돌립니다.

## 연도 폴더

`src/years/<연도>/` 의 `data.js` · `shops.js` · `props.js` 는 `import.meta.glob` 으로 자동 등록됩니다
(`years/index.js`, `years/modules.js`). 그래서 연도를 추가하거나 연도 안에서 작업할 때 공용 파일을 고칠 일이 없고,
연도 브랜치끼리 충돌하지 않습니다. `scripts/check-data.mjs` 는 Node에서 같은 규칙으로 폴더를 읽어 검증합니다.

## 모듈 의존 방향

```
data  ◀── core ◀── world ◀── actors ◀── systems ◀── ui ◀── game ◀── main
```

아래쪽(왼쪽)은 위쪽(오른쪽)을 import하지 않습니다. 예) `data/`는 three.js를 모르고, `ui/`는 `game.js`를 모릅니다(콜백으로 연결).
이 규칙 덕분에 `scripts/check-data.mjs`가 브라우저 없이 데이터만 검증할 수 있습니다.

## 좌표계

- 메인 거리: x축 −44 ~ 44, 폭 z −5.5 ~ 5.5
- 교차로: x −4.8 ~ 4.8, z −14 ~ 14
- 학교: 서쪽 끝 (x < −44), 정면이 +x
- 북쪽 상가 z > 5.6 (정면 −z), 남쪽 상가 z < −5.6 (정면 +z)
- 아바타 정면은 +z, 키 약 1.8

## 주요 결정

| 결정                                                  | 이유                                                                        |
| ----------------------------------------------------- | --------------------------------------------------------------------------- |
| 프레임워크 없이 Vanilla JS + Three.js                 | 프로토타입 그대로 옮기기 쉽고 번들 작음. UI가 커지면 React/Svelte 도입 검토 |
| 색 관리 끄고 선형 출력 (`core/engine.js`)             | 프로토타입(three r128) 색감 유지. 텍스처 추가 시 주의                       |
| 간판을 캔버스 텍스처로 그림                           | 연도별 텍스트만 바꾸면 되니 에셋 없이 확장 가능                             |
| 아바타를 기본 도형으로 조립                           | 에셋 0개. glTF로 바꿀 땐 `buildAvatar`만 교체하고 `userData.p` 구조 유지    |
| 상태는 `core/state.js`의 `S` 하나                     | 로그인/서버 붙일 때 동기화 지점이 한 곳                                     |
| 프로필은 localStorage, 가방·가진 옷은 메모리          | 백엔드 전 단계. `S.bag` / `S.owned`가 서버 저장 교체 지점                   |
| 인벤토리 미리보기는 별도 작은 렌더러 (`ui/studio.js`) | 메인 씬과 분리해 내 모습만 그림. 셀프 사진관 촬영도 같은 렌더러 사용        |

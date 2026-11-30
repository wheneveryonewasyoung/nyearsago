# 구조

## 흐름

```
main.js ─ 폰트 로드 ─▶ game.boot()
                         ├─ ui/intro.initIntro()      온보딩 이벤트
                         ├─ setYear(year)             ─▶ world/yearWorld.buildYear()  간판·소품·조명
                         │                            ─▶ actors.spawnNPCs()           그 해 NPC
                         └─ requestAnimationFrame(frame)
                                 ├─ 입력(클릭/WASD) → player.target
                                 ├─ actors.stepActor()   이동·충돌·애니메이션
                                 ├─ ambient()            NPC 대사 · 수군거림 · 피드 새 글
                                 ├─ nearDoor()           건물 근처면 "들어가기" 표시
                                 └─ 카메라 추적 · 말풍선 위치 · 렌더
```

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

| 결정 | 이유 |
| --- | --- |
| 프레임워크 없이 Vanilla JS + Three.js | 프로토타입 그대로 옮기기 쉽고 번들 작음. UI가 커지면 React/Svelte 도입 검토 |
| 색 관리 끄고 선형 출력 (`core/engine.js`) | 프로토타입(three r128) 색감 유지. 텍스처 추가 시 주의 |
| 간판을 캔버스 텍스처로 그림 | 연도별 텍스트만 바꾸면 되니 에셋 없이 확장 가능 |
| 아바타를 기본 도형으로 조립 | 에셋 0개. glTF로 바꿀 땐 `buildAvatar`만 교체하고 `userData.p` 구조 유지 |
| 상태는 `core/state.js`의 `S` 하나 | 로그인/서버 붙일 때 동기화 지점이 한 곳 |
| 피드·프로필은 localStorage/메모리 | 백엔드 전 단계. `ui/phone.js`의 `userPost`/`npcPost`가 API 교체 지점 |

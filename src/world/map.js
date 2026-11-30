/**
 * 지금 플레이어가 있는 맵 (거리 또는 가게 실내).
 * 이동·충돌·클릭·상호작용은 전부 이 객체를 기준으로 동작함.
 *
 * hotspot: { id, x, z, label, verb, act(), r?, marker?, el? }
 *  - 플레이어가 r(기본 1.6) 안에 오면 하단에 "label [verb]" 버튼이 뜨고 E로 실행
 *  - clickables 메시의 userData.hotspot 에 hotspot을 넣으면 클릭 시 그 앞으로 걸어감
 */
export const MAP = {
  kind: 'street',
  key: null,
  bounds: { x0: -1, x1: 1, z0: -1, z1: 1 },
  wander: { x0: -1, x1: 1, z0: -1, z1: 1 },
  colliders: [],
  surfaces: [],
  clickables: [],
  hotspots: [],
  /** 실내에서는 카메라 방향 고정 { theta, phi, dist } */
  camera: null,
  chatter: null,
};

export function setMap(m) {
  Object.assign(MAP, { camera: null, chatter: null }, m);
}

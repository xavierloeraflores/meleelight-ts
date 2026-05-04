// @ts-nocheck
export const nullGamepad = {
  buttons: [],
  axes: [],
  id: "null gamepad"
};
export function getGamepad(j) {
  return navigator.getGamepads ? navigator.getGamepads()[j] : navigator.webkitGetGamepads ? navigator.webkitGetGamepads()[j] : nullGamepad;
}

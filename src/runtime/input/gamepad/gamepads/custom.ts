// @ts-nocheck
import { getCookie, setCookie } from "../../../main/main";
export const customGamepadInfo = [null, null, null, null];
export function setCustomGamepadInfo(i, gamepadInfo) {
  customGamepadInfo[i] = gamepadInfo;
}
export function storeCustomGamepadInfo(gamepadInfo, fullID, name, slot) {
  const customGamepadInfo = {
    gamepadInfo: gamepadInfo,
    fullID: fullID,
    name: name
  };
  setCookie("customGamepad" + slot, JSON.stringify(customGamepadInfo), 365);
}
export function getCustomGamepadInfo(slot) {
  const cookie = getCookie("customGamepad" + slot);
  if (cookie === null || cookie === undefined || cookie === '') {
    return null;
  } else {
    const customGamepadInfo = JSON.parse(cookie);
    if (customGamepadInfo === undefined) {
      return null;
    } else {
      return customGamepadInfo;
    }
  }
}

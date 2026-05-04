// @ts-nocheck
import { Vec2D } from "../../main/util/Vec2D";
export const defaultCardinals = {
  center: new Vec2D(0, 0),
  left: -1,
  right: 1,
  down: 1,
  up: -1
};
export const invertedYCardinals = {
  center: new Vec2D(0, 0),
  left: -1,
  right: 1,
  down: -1,
  up: 1
};
export const gamecubeCardinals = {
  center: new Vec2D(0, 0),
  left: -0.75,
  right: 0.75,
  down: 0.75,
  up: -0.75
};

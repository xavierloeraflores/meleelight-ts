// @ts-nocheck
export class Vec2D {
  x: any;
  y: any;

  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
  dot(vector) {
    return this.x * vector.x + this.y * vector.y;
  }
}
;
export function getXOrYCoord(vec, xOrY) {
  if (xOrY === "x") {
    return vec.x;
  } else {
    return vec.y;
  }
}
;
export function putXOrYCoord(coord, xOrY) {
  if (xOrY === "x") {
    return new Vec2D(coord, 0);
  } else {
    return new Vec2D(0, coord);
  }
}
;
export function flipXOrY(xOrY) {
  return xOrY === "x" ? "y" : "x";
}

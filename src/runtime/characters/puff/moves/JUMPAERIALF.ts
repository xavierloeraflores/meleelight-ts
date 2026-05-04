import { defineActionState } from '@/types/runtimeContent';
import { puffNextJump } from "../puffNextJump";
const actionState = defineActionState({
  name: "JUMPAERIALF",
  init: function (p, input) {
    puffNextJump(p, input);
  }
});

export default actionState;

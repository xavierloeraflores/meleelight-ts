import { defineActionState } from '@/types/runtimeContent';
import UPSPECIALCHARGE from "characters/falco/moves/UPSPECIALCHARGE";
const actionState = defineActionState({
  name: "UPSPECIAL",
  init: function (p, input) {
    UPSPECIALCHARGE.init(p, input);
  }
});

export default actionState;

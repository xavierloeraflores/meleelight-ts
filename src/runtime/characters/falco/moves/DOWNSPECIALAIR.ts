import { defineActionState } from '@/types/runtimeContent';
/* eslint-disable */
import DOWNSPECIALAIRSTART from "characters/falco/moves/DOWNSPECIALAIRSTART";
import { player } from "main/main";
const actionState = defineActionState({
  name: "DOWNSPECIALAIR",
  init: function (p, input) {
    DOWNSPECIALAIRSTART.init(p, input);
  }
});

export default actionState;

import { defineActionState } from '@/types/runtimeContent';
/* eslint-disable */
import DOWNSPECIALGROUNDSTART from "characters/falco/moves/DOWNSPECIALGROUNDSTART";
import { player } from "main/main";
const actionState = defineActionState({
  name: "DOWNSPECIALGROUND",
  init: function (p, input) {
    DOWNSPECIALGROUNDSTART.init(p, input);
  }
});

export default actionState;

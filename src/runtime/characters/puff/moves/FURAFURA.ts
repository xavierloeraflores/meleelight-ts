import { defineActionState } from '@/types/runtimeContent';
import WAIT from "../../shared/moves/WAIT";
const actionState = defineActionState({
  name: "FURAFURA",
  init: function (p, input) {
    WAIT.init(p, input);
    //*cough*BITES*cough*
  }
});

export default actionState;

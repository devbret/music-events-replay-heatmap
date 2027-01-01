import { pauseBtn, playBtn } from "./dom.js";
import { state } from "./state.js";

function setPlaying(isPlaying) {
  playBtn.disabled = isPlaying;
  pauseBtn.disabled = !isPlaying;
}

export function startPlayback() {
  if (state.timer) return;
  if (state.monthIndex >= state.timeline.length - 1) {
    state.onMonthChange(0);
  }
  setPlaying(true);
  state.timer = setInterval(() => {
    const next = state.monthIndex + 1;
    if (next >= state.timeline.length) {
      stopPlayback();
      return;
    }
    state.onMonthChange(next);
  }, state.playbackMs);
}

export function stopPlayback() {
  if (state.timer) clearInterval(state.timer);
  state.timer = null;
  setPlaying(false);
}

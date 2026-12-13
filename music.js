(() => {
  "use strict";

  const track = document.querySelector("#dion");
  const sound = document.querySelector(".sound");
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  let resumeWhenVisible = false;
  let context, bell;
  track.volume = 0.2;

  function isOn() {
    return !track.paused && !track.ended && !track.error;
  }

  function syncButton() {
    const on = isOn();
    sound.setAttribute("aria-pressed", String(on));
    sound.title = on ? "Приостановить музыку Диона" : "Включить музыку Диона";
    if (!on) bell?.disconnect();
  }

  async function play() {
    if (document.hidden || isOn()) return;
    try {
      await track.play();
    } catch (error) {
      // A quick second tap can interrupt a pending play request.
      if (error.name !== "AbortError") {
        document.querySelector(".notice").textContent = "Не удалось включить музыку Диона.";
      }
    }
    syncButton();
  }

  function pause() {
    track.pause();
    syncButton();
  }

  function toggle() {
    resumeWhenVisible = false;
    return isOn() ? pause() : play();
  }

  // Start directly in a user gesture, including the first tap on the chest.
  // Leave the speaker's own first click to its normal toggle handler.
  document.addEventListener("click", event => {
    if (!sound.contains(event.target)) play();
  }, { capture: true, once: true });
  sound.addEventListener("click", toggle);
  for (const event of ["play", "pause", "error", "ended"]) {
    track.addEventListener(event, syncButton);
  }

  function hide() {
    if (!isOn()) return;
    resumeWhenVisible = true;
    pause();
  }

  function show() {
    if (document.hidden || !resumeWhenVisible) return;
    resumeWhenVisible = false;
    play();
  }

  document.addEventListener("visibilitychange", () => document.hidden ? hide() : show());
  window.addEventListener("pagehide", hide);
  window.addEventListener("pageshow", show);

  // The chest's brief chime is independent of the continuous MP3.
  async function chime() {
    if (!isOn() || !AudioEngine) return;
    try {
      context ??= new AudioEngine();
      if (context.state !== "running") await context.resume();
      if (!isOn()) return;
      bell?.disconnect();
      bell = context.createGain();
      bell.connect(context.destination);
      const now = context.currentTime;
      [69, 74, 81, 86].forEach((key, index) => {
        const at = now + index * 0.115;
        const note = context.createOscillator();
        note.frequency.value = 440 * 2 ** ((key - 69) / 12);
        const envelope = context.createGain();
        envelope.gain.setValueAtTime(0, at);
        envelope.gain.linearRampToValueAtTime(0.032, at + 0.014);
        envelope.gain.exponentialRampToValueAtTime(0.0001, at + 1.4);
        note.connect(envelope).connect(bell);
        note.start(at);
        note.stop(at + 1.4);
      });
    } catch {
      // The soundtrack still works when a Web Audio context is unavailable.
    }
  }

  window.elvenMusic = { toggle, isOn, chime };
})();

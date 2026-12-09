/**
 * The site's background track, shared by everything that shows or switches
 * it: the opening screen's "Sound on / off" and the sound wave in the header.
 * The <audio> element lives in the root layout (BackgroundTrack), which
 * attaches it here.
 */

const VOLUME = 0.6;

let el: HTMLAudioElement | null = null;
let playing = false;
let fade: number | undefined;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());
const set = (on: boolean) => {
  if (playing === on) return;
  playing = on;
  emit();
};

// Whether the page can change this element's volume (iPhones and iPads do
// not). Asked of the playing element itself: a spare new Audio() can report
// a volume change that the element on the page then ignores, and a fade that
// waits for the volume to reach 0 would then never stop the music.
const fadable = new WeakMap<HTMLAudioElement, boolean>();
// iPhones and iPads (iPadOS reports itself as a Mac with touch): the element
// may even take a new volume value, but the sound stays at full volume, so a
// fade only delays the stop. There, on and off act at once.
const appleTouch = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const canFade = (a: HTMLAudioElement) => {
  if (appleTouch()) return false;
  let works = fadable.get(a);
  if (works === undefined) {
    const before = a.volume;
    const probe = before > 0.5 ? before - 0.25 : before + 0.25;
    a.volume = probe;
    works = Math.abs(a.volume - probe) < 0.001;
    a.volume = before;
    fadable.set(a, works);
  }
  return works;
};

function ramp(to: number, then?: () => void) {
  const a = el;
  if (!a) return;
  window.clearInterval(fade);
  fade = window.setInterval(() => {
    const up = to > a.volume;
    const next = Math.max(0, Math.min(1, a.volume + (up ? 0.04 : -0.06)));
    if (up ? next >= to : next <= to) {
      a.volume = to;
      window.clearInterval(fade);
      then?.();
      return;
    }
    a.volume = next;
    // The volume didn't take: finish now rather than step forever.
    if (Math.abs(a.volume - next) > 0.001) {
      window.clearInterval(fade);
      then?.();
    }
  }, 60);
}

// Any other sound on the page (a garment's preview, a room's track) takes
// over from the track. Asks the element itself whether it is playing: the
// flag can lag behind it (see below).
function onOtherPlay(e: Event) {
  if (e.target !== el && el && (!el.paused || playing)) {
    window.clearInterval(fade);
    el.pause();
    set(false);
  }
}

// The flag follows the element too. On iPhones and iPads the music can start
// or stop without this code asking (a play() whose promise fails while the
// sound still starts, Control Center, a call, the lock screen): without this
// the wave read "off" while the music played, so the first tap only "turned
// it on" again and a garment's track didn't stop it.
const onPlaying = () => set(true);
const onStopped = () => {
  window.clearInterval(fade);
  set(false);
};

export const backgroundSound = {
  /** Called by BackgroundTrack with its <audio> (null when it goes). */
  attach(audio: HTMLAudioElement | null) {
    if (audio === el) return;
    window.clearInterval(fade);
    if (el) {
      el.pause();
      el.removeEventListener("playing", onPlaying);
      el.removeEventListener("pause", onStopped);
      el.removeEventListener("ended", onStopped);
    }
    el = audio;
    playing = false;
    if (audio) {
      audio.addEventListener("playing", onPlaying);
      audio.addEventListener("pause", onStopped);
      audio.addEventListener("ended", onStopped);
      document.addEventListener("play", onOtherPlay, true);
    } else document.removeEventListener("play", onOtherPlay, true);
    emit();
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  isPlaying: () => playing,
  /** Whether there is a track on this page. */
  isAvailable: () => el !== null,
  /** Starts (with a fade in) or stops (with a fade out) the track. */
  turn(on: boolean) {
    const a = el;
    if (!a) return;
    // Without a settable volume (iOS): no fade, just play and pause.
    const smooth = canFade(a);
    window.clearInterval(fade);
    if (on) {
      set(true);
      if (smooth) a.volume = 0;
      a.play()
        .then(() => smooth && ramp(VOLUME))
        // Only "off" if it really isn't playing (iOS can reject and still play).
        .catch(() => set(!a.paused));
    } else {
      set(false);
      if (smooth) {
        ramp(0, () => a.pause());
        // Whatever the fade does, "off" ends in silence.
        window.setTimeout(() => {
          if (!playing && !a.paused) a.pause();
        }, 1500);
      } else a.pause();
    }
  },
  toggle() {
    // The flag follows the element (onPlaying / onStopped), so a tap always
    // does what the wave shows; during a fade-out it already reads "off".
    backgroundSound.turn(!playing);
  },
};

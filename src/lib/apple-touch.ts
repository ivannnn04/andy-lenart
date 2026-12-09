/** iPhones and iPads (iPadOS reports itself as a Mac, but with touch). */
export const appleTouch = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

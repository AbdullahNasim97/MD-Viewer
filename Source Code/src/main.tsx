// Only starts the app. index.html shows a start screen, and loading everything
// else after it has been painted keeps the window from staying blank or hidden.
let started = false;
const start = () => {
  if (started) return;
  started = true;
  void import('./startApp');
};

requestAnimationFrame(() => setTimeout(start));
// A hidden window may not paint at all
setTimeout(start, 300);

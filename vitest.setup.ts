import "@testing-library/jest-dom/vitest";

// jsdom has no layout, so it lacks these browser APIs.
window.matchMedia = (media) => Object.assign(new EventTarget(), { matches: false, media }) as MediaQueryList;
Element.prototype.scrollTo = () => {};
window.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// jsdom has no pointer capture. Sonner uses it to swipe a toast away.
Element.prototype.setPointerCapture ??= () => {};

import "@testing-library/jest-dom/vitest";

// jsdom has no layout, so it does not have this either. Some tests run without a browser at all.
if (typeof Element !== "undefined") {
  Element.prototype.scrollIntoView = () => {};
  Element.prototype.animate = () => ({}) as Animation;
  Element.prototype.getAnimations = () => [];
}

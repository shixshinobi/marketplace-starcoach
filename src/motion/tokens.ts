/** Reads curves and times from `src/styles/tokens.css`, as the animation API cannot use CSS variables itself. */
export function motionTokens(element: Element) {
  const style = getComputedStyle(element);
  const read = (name: string) => style.getPropertyValue(name).trim();
  return {
    curve: (name: "--ease-out" | "--ease-in-out") => read(name) || "ease",
    /** In milliseconds; a build may have written 480ms as .48s. */
    time: (name: "--enter" | "--enter-gap" | "--chest-in" | "--chest-out") => {
      const text = read(name);
      return (Number.parseFloat(text) || 0) * (text.endsWith("ms") ? 1 : 1000);
    },
  };
}

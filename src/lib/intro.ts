/** Reset by every page load, so the intro plays on each visit but not when coming back from the credits. */
export const intro = { played: false };

// Every visit starts at the top. Browsers remember old addresses such as "#contact" and the last
// scroll position, and either one would drop a visitor at the end of the page.
window.history.scrollRestoration = "manual";
if (window.location.hash)
  window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);

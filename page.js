"use strict";
// "Back" returns to where the visitor was on the site, keeping the scroll position.
document.querySelector("[data-back]").addEventListener("click", event => {
  if (history.length > 1 && document.referrer.startsWith(location.origin)) {
    event.preventDefault();
    history.back();
  }
});

/* Load before CSS so the selected theme never flashes on navigation. */
(() => {
  try {
    const choice = localStorage.getItem("sunny-portfolio-theme");
    if (choice === "dark" || choice === "light") document.documentElement.dataset.theme = choice;
  } catch {
    /* Storage can be disabled; the default theme remains usable. */
  }
})();

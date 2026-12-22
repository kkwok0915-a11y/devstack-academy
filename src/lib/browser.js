// Browsers block printing and downloads when a site is shown inside another page,
// so those buttons are hidden there.
export const isEmbedded = window.self !== window.top;

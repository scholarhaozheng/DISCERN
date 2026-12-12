(() => {
  'use strict';
  const wideLayout = window.matchMedia('(min-width: 901px)');
  const setNavigation = () => {
    document.querySelectorAll('.reader-sidebar details').forEach((details) => {
      details.open = wideLayout.matches;
    });
  };
  setNavigation();
  wideLayout.addEventListener('change', setNavigation);
  const button = document.querySelector('.copy-code');
  const code = document.querySelector('.algorithm-code code');
  const status = document.querySelector('.copy-status');
  if (!button || !code || !status) return;
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      status.textContent = 'Pseudocode copied.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Pseudocode selected. Use your browser’s copy command.';
    }
  });
})();

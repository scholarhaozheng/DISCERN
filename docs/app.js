(() => {
  'use strict';
  document.documentElement.classList.remove('no-js');

  const menuButton = document.querySelector('.menu-toggle');
  const menu = document.getElementById('main-nav');
  const setMenu = (open) => {
    menu.classList.toggle('is-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  };
  if (menuButton && menu) {
    menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
    menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
      setMenu(false);
      const href = link.getAttribute('href');
      const destination = href.startsWith('#') ? document.querySelector(href) : null;
      if (destination) {
        destination.tabIndex = -1;
        destination.focus({ preventScroll: true });
      }
    }));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menuButton.focus();
      }
    });
    document.addEventListener('click', (event) => {
      if (!event.target.closest('.site-header')) setMenu(false);
    });
    window.matchMedia('(min-width: 941px)').addEventListener('change', (event) => {
      if (event.matches) setMenu(false);
    });
  }

  document.querySelectorAll('[data-tab-group]').forEach((group) => {
    const tabs = [...group.querySelectorAll('[role="tab"]')];
    const navigation = group.querySelector('.stage-navigation');
    const previous = navigation?.querySelector('[data-stage-prev]');
    const next = navigation?.querySelector('[data-stage-next]');
    let activeIndex = 0;
    const select = (tab, moveFocus = false) => {
      activeIndex = tabs.indexOf(tab);
      tabs.forEach((item) => {
        const active = item === tab;
        item.setAttribute('aria-selected', String(active));
        item.tabIndex = active ? 0 : -1;
        document.getElementById(item.getAttribute('aria-controls')).hidden = !active;
      });
      if (navigation) {
        previous.disabled = activeIndex === 0;
        next.disabled = activeIndex === tabs.length - 1;
        navigation.querySelector('.stage-position').textContent = `Stage ${activeIndex + 1} of ${tabs.length}`;
      }
      if (moveFocus) {
        tab.focus({ preventScroll: true });
        tab.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
      }
    };
    group.dataset.enhanced = 'true';
    if (navigation) navigation.hidden = false;
    const showPanel = (tab) => {
      select(tab);
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      panel.focus({ preventScroll: true });
      panel.scrollIntoView({ block: 'start', behavior: 'instant' });
    };
    const selectFromHash = (navigate = false) => {
      const tab = tabs.find((item) => `#${item.getAttribute('aria-controls')}` === location.hash);
      if (tab) {
        select(tab);
        if (navigate) showPanel(tab);
      }
    };
    select(tabs[0]);
    selectFromHash();
    window.addEventListener('hashchange', () => selectFromHash(true));
    document.querySelectorAll('.mobile-method-path a').forEach((link) => {
      const tab = tabs.find((item) => `#${item.getAttribute('aria-controls')}` === link.getAttribute('href'));
      if (tab) link.addEventListener('click', (event) => {
        event.preventDefault();
        history.pushState(null, '', link.getAttribute('href'));
        showPanel(tab);
      });
    });
    const advance = (offset) => {
      const tab = tabs[activeIndex + offset];
      if (!tab) return;
      history.replaceState(null, '', `#${tab.getAttribute('aria-controls')}`);
      showPanel(tab);
    };
    previous?.addEventListener('click', () => advance(-1));
    next?.addEventListener('click', () => advance(1));
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        select(tab);
        history.replaceState(null, '', `#${tab.getAttribute('aria-controls')}`);
      });
      tab.addEventListener('keydown', (event) => {
        let next;
        if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
        if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = tabs.length - 1;
        if (next !== undefined) {
          event.preventDefault();
          select(tabs[next], true);
          history.replaceState(null, '', `#${tabs[next].getAttribute('aria-controls')}`);
        }
      });
    });
  });

  const progress = document.querySelector('.reading-progress span');
  const navLinks = [...document.querySelectorAll('#main-nav a[href^="#"]')];
  let framePending = false;
  const updateReading = () => {
    const total = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.width = `${total > 0 ? Math.min(100, scrollY / total * 100) : 0}%`;
    let current = '';
    navLinks.forEach((link) => {
      const section = document.querySelector(link.getAttribute('href'));
      if (section && section.getBoundingClientRect().top <= 180) current = link.getAttribute('href');
    });
    navLinks.forEach((link) => {
      if (link.getAttribute('href') === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    framePending = false;
  };
  window.addEventListener('scroll', () => {
    if (!framePending) {
      requestAnimationFrame(updateReading);
      framePending = true;
    }
  }, { passive: true });
  window.addEventListener('resize', updateReading);
  window.addEventListener('load', updateReading);
  updateReading();

  const copyButton = document.getElementById('copy-citation');
  if (copyButton) {
    copyButton.addEventListener('click', async () => {
      const citation = document.getElementById('bibtex');
      const status = document.getElementById('copy-status');
      try {
        await navigator.clipboard.writeText(citation.textContent);
        status.textContent = 'Citation copied.';
        copyButton.textContent = 'Copied';
        window.setTimeout(() => { copyButton.textContent = 'Copy citation'; }, 2400);
      } catch {
        const range = document.createRange();
        range.selectNodeContents(citation);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = 'Citation selected. Copy it with your keyboard, or choose Download.';
      }
    });
  }

  const dialog = document.getElementById('figure-dialog');
  let figureTrigger;
  if (dialog && typeof dialog.showModal === 'function') {
    const sizeButton = document.getElementById('figure-size');
    const figureImage = document.getElementById('figure-image');
    const figureViewport = dialog.querySelector('.dialog-image-wrap');
    sizeButton.addEventListener('click', () => {
      const enlarged = sizeButton.getAttribute('aria-pressed') !== 'true';
      sizeButton.setAttribute('aria-pressed', String(enlarged));
      sizeButton.textContent = enlarged ? 'Fit in view' : 'Readable size';
      figureViewport.classList.toggle('is-enlarged', enlarged);
      figureImage.style.width = enlarged ? `${Math.max(1400, figureImage.naturalWidth)}px` : '';
      figureViewport.scrollTo(0, 0);
    });
    document.querySelectorAll('[data-lightbox]').forEach((button) => {
      button.addEventListener('click', (event) => {
        event.preventDefault();
        figureTrigger = button;
        document.getElementById('figure-title').textContent = button.dataset.title;
        document.getElementById('figure-image').src = button.dataset.lightbox;
        document.getElementById('figure-image').alt = button.dataset.caption;
        document.getElementById('figure-caption').textContent = button.dataset.caption;
        document.getElementById('figure-original').href = button.dataset.lightbox;
        sizeButton.setAttribute('aria-pressed', 'false');
        sizeButton.textContent = 'Readable size';
        figureViewport.classList.remove('is-enlarged');
        figureImage.style.width = '';
        dialog.showModal();
        figureViewport.scrollTo(0, 0);
        document.body.style.overflow = 'hidden';
      });
    });
    document.getElementById('close-figure').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog || event.detail === 0) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
      document.body.style.overflow = '';
      figureTrigger?.focus({ preventScroll: true });
    });
  }
})();

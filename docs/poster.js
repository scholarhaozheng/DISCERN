(() => {
  'use strict';
  const canvas = document.getElementById('poster-canvas');
  const image = document.getElementById('poster-image');
  const level = document.getElementById('zoom-level');
  const zoomIn = document.getElementById('zoom-in');
  const zoomOut = document.getElementById('zoom-out');
  const fit = document.getElementById('zoom-fit');
  const readable = document.getElementById('zoom-readable');
  const toolbar = document.getElementById('poster-toolbar');
  if (!canvas || !image || !toolbar) return;
  document.documentElement.classList.remove('poster-no-js');

  let mode = 'fit';
  let scale = 1;
  let renderedWidth = 0;
  let lastCenter = { x: 0.5, y: 0.5 };
  let resizeFrame;
  let dragging;

  const nativeWidth = () => image.naturalWidth || Number(image.getAttribute('width'));
  const imageRatio = () => (image.naturalHeight || Number(image.getAttribute('height'))) / nativeWidth();
  const fitWidth = () => canvas.clientWidth;
  const maxWidth = () => Math.max(fitWidth(), nativeWidth() * 1.5);
  const center = () => {
    const width = image.getBoundingClientRect().width;
    const height = image.getBoundingClientRect().height;
    return {
      x: width ? (canvas.scrollLeft + canvas.clientWidth / 2) / width : 0.5,
      y: height ? (canvas.scrollTop + canvas.clientHeight / 2) / height : 0.5,
    };
  };

  const updateToolbar = () => {
    const baseline = fitWidth();
    scale = renderedWidth / baseline;
    level.textContent = `${Math.round(scale * 100)}%`;
    zoomOut.disabled = renderedWidth <= baseline + 1;
    zoomIn.disabled = renderedWidth >= maxWidth() - 1;
    fit.setAttribute('aria-pressed', String(mode === 'fit'));
    readable.setAttribute('aria-pressed', String(mode === 'readable'));
    canvas.classList.toggle('can-pan', renderedWidth > canvas.clientWidth + 1 || image.offsetHeight > canvas.clientHeight + 1);
  };

  const setView = (nextMode, requestedWidth, focalPoint = center()) => {
    mode = nextMode;
    const baseline = fitWidth();
    renderedWidth = Math.max(baseline, Math.min(maxWidth(), requestedWidth));
    image.style.width = `${renderedWidth}px`;
    if (mode === 'fit') {
      // A vertical scrollbar may disappear when returning from a zoomed view.
      renderedWidth = fitWidth();
      image.style.width = `${renderedWidth}px`;
      canvas.scrollTo({ left: 0, top: 0, behavior: 'instant' });
    } else {
      const height = renderedWidth * imageRatio();
      canvas.scrollTo({
        left: focalPoint.x * renderedWidth - canvas.clientWidth / 2,
        top: focalPoint.y * height - canvas.clientHeight / 2,
        behavior: 'instant',
      });
    }
    lastCenter = center();
    updateToolbar();
  };

  const zoomBy = (factor) => setView('custom', renderedWidth * factor);
  zoomIn.addEventListener('click', () => zoomBy(1.25));
  zoomOut.addEventListener('click', () => zoomBy(1 / 1.25));
  fit.addEventListener('click', () => setView('fit', fitWidth()));
  readable.addEventListener('click', () => setView('readable', Math.max(fitWidth(), nativeWidth())));
  canvas.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === '+' || event.key === '=') { event.preventDefault(); zoomBy(1.25); }
    if (event.key === '-' || event.key === '−') { event.preventDefault(); zoomBy(1 / 1.25); }
    if (event.key === '0') { event.preventDefault(); setView('fit', fitWidth()); }
  });
  canvas.addEventListener('scroll', () => { lastCenter = center(); }, { passive: true });

  // Mouse dragging complements native touch, trackpad and scrollbar navigation.
  canvas.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || !canvas.classList.contains('can-pan')) return;
    dragging = { id: event.pointerId, x: event.clientX, y: event.clientY, left: canvas.scrollLeft, top: canvas.scrollTop };
    canvas.setPointerCapture(event.pointerId);
    canvas.classList.add('is-dragging');
    canvas.focus({ preventScroll: true });
    event.preventDefault();
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging || event.pointerId !== dragging.id) return;
    canvas.scrollLeft = dragging.left + dragging.x - event.clientX;
    canvas.scrollTop = dragging.top + dragging.y - event.clientY;
  });
  const endDrag = () => {
    dragging = undefined;
    canvas.classList.remove('is-dragging');
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('lostpointercapture', endDrag);

  const updateViewport = () => {
    document.documentElement.style.setProperty('--poster-toolbar-height', `${toolbar.offsetHeight}px`);
    const focalPoint = lastCenter;
    const width = mode === 'fit' ? fitWidth() : mode === 'readable' ? Math.max(fitWidth(), nativeWidth()) : fitWidth() * scale;
    setView(mode, width, focalPoint);
  };
  window.addEventListener('resize', () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(updateViewport);
  });
  image.addEventListener('load', updateViewport);
  updateViewport();
})();

/* Shared by the standalone HTML reference and the Next.js client. */
(function () {
  if (typeof window === 'undefined') return;
  const positions = new Map();
  try {
    const saved = JSON.parse(sessionStorage.getItem('hub-motion-navigation') || 'null');
    if (Array.isArray(saved) && saved.length === 4 && saved.every(Number.isFinite)) positions.set('site-navigation', saved);
  } catch {}
  window.HubMotion = {
    mount({ interactive = false } = {}) {
      const headers = [...document.querySelectorAll('.site-top, .topbar')];
      const media = matchMedia('(prefers-reduced-motion: reduce)');
      const groups = new WeakMap();
      let frame = 0, scrollFrame = 0, lastY = Math.max(0, scrollY), distance = 0;

      function sizeHeaders() {
        for (const header of headers) {
          const brand = header.querySelector('.brand');
          if (!brand) continue;
          // Measure a hidden copy so font/viewport updates never disable the live transition.
          const probe = header.cloneNode(true);
          probe.setAttribute('aria-hidden', 'true');
          probe.inert = true;
          delete probe.dataset.hovered;
          probe.dataset.measuring = 'expanded';
          probe.dataset.compact = 'false';
          probe.style.cssText = `position:fixed!important;left:-10000px!important;top:0!important;transform:none!important;translate:none!important;visibility:hidden!important;pointer-events:none!important;width:${header.classList.contains('site-top') ? Math.min(980, innerWidth - 24) + 'px' : innerWidth <= 700 ? 'calc(100vw - 32px)' : 'max-content'}!important;height:${header.classList.contains('site-top') ? '58px' : innerWidth <= 700 ? 'auto' : '60px'}!important`;
          header.parentElement.append(probe);
          const expanded = probe.getBoundingClientRect();
          [...header.children].forEach((child, i) => {
            const box = probe.children[i].getBoundingClientRect();
            child.style.setProperty('--header-control-width', `${box.width}px`);
            child.style.setProperty('--header-control-height', `${box.height}px`);
          });
          probe.dataset.measuring = 'compact';
          probe.dataset.compact = 'true';
          probe.style.setProperty('width', 'max-content', 'important');
          probe.style.setProperty('height', 'auto', 'important');
          const compact = probe.getBoundingClientRect();
          probe.remove();
          header.style.setProperty('--header-expanded-width', `${Math.ceil(expanded.width)}px`);
          header.style.setProperty('--header-expanded-height', `${Math.ceil(expanded.height)}px`);
          header.style.setProperty('--header-compact-width', `${Math.ceil(compact.width)}px`);
          header.style.setProperty('--header-compact-height', `${Math.ceil(compact.height)}px`);
          header.parentElement?.style.setProperty('--header-slot-height', `${expanded.height + 14}px`);
        }
      }
      function hoverHeader(event) {
        if (event.pointerType === 'mouse' || event.pointerType === 'pen') event.currentTarget.dataset.hovered = 'true';
      }
      function leaveHeaders(event) {
        for (const header of headers) {
          if (header.dataset.hovered !== 'true') continue;
          const box = header.getBoundingClientRect();
          // Keep the top-edge hover target stable while the expanded header moves down.
          if (event.type === 'pointerleave' || event.clientX < box.left || event.clientX > box.right || event.clientY < 0 || event.clientY > box.bottom) delete header.dataset.hovered;
        }
      }
      for (const header of headers) {
        header.dataset.hubHeader = '';
        header.dataset.compact = 'false';
        header.addEventListener('pointerenter', hoverHeader);
        const brand = header.querySelector('.brand');
        if (brand && brand.tagName !== 'A') {
          brand.tabIndex = 0;
          brand.setAttribute('aria-label', 'Show display controls');
        }
      }
      function scrollHeader() {
        scrollFrame = 0;
        const y = Math.max(0, scrollY), delta = y - lastY;
        if (Math.sign(delta) !== Math.sign(distance)) distance = 0;
        distance += delta;
        if (y < 72 || Math.abs(distance) >= 10) {
          for (const header of headers) header.dataset.compact = String(y > 96 && distance > 0);
          distance = 0;
        }
        lastY = y;
      }
      const onScroll = () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(scrollHeader); };

      function selection(group) {
        const items = [...group.children].filter(n => n.matches('a,button,span,.tab') && !n.matches('.nav-theme,.nav-divider'));
        const active = items.find(n => n.getAttribute('aria-expanded') === 'true') ||
          items.find(n => n.getAttribute('aria-current') === 'page' || n.classList.contains('on') || n.classList.contains('current'));
        if (!active || !active.offsetWidth) return;
        const inset = group.classList.contains('tabbar') ? 4 : 0;
        const box = [active.offsetLeft + inset, active.offsetTop + (inset ? 3 : 0), active.offsetWidth - inset * 2, active.offsetHeight - (inset ? 6 : 0)];
        const key = group.closest('.prototype-screen,.route.on') && group.classList.contains('tabbar') ? 'prototype-tabs' :
          group.matches('.reference-nav,.sitenav') ? 'site-navigation' : null;
        const apply = (b) => ['x','y','width','height'].forEach((name,i) => group.style.setProperty(`--selection-${name}`, `${b[i]}px`));
        const old = groups.get(group);
        if (old && old.every((v,i) => v === box[i])) return;
        if (!old) {
          apply(key && positions.has(key) && !media.matches ? positions.get(key) : box);
          group.classList.add('motion-selection');
          // Commit the initial geometry before moving the pill to its new selection.
          getComputedStyle(group, '::before').transform;
        }
        apply(box);
        groups.set(group, box);
        if (key) positions.set(key, box);
        if (key === 'site-navigation') {
          try { sessionStorage.setItem('hub-motion-navigation', JSON.stringify(box)); } catch {}
        }
      }
      function update() {
        frame = 0;
        document.querySelectorAll('.seg,.tabbar,.reference-nav,.sitenav').forEach(selection);
      }
      const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
      const resize = () => { sizeHeaders(); schedule(); };
      const observer = new MutationObserver(schedule);
      observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class','aria-current','aria-pressed','aria-expanded'] });
      const ro = new ResizeObserver(schedule);
      headers.forEach(h => ro.observe(h));
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', resize, { passive: true });
      document.addEventListener('pointermove', leaveHeaders, { passive: true });
      document.addEventListener('pointerleave', leaveHeaders);
      document.fonts?.ready.then(() => { if (!disposed) resize(); });

      function activate(event) {
        if (!interactive || !(event.target instanceof Element)) return;
        const control = event.target.closest('.toggle,.seg > span,.tabbar > .tab');
        if (!control || control.closest('.route [data-go]')) return;
        if (control.matches('[data-set-theme],[data-set-tier]')) {
          if (event.type === 'keydown' && ['Enter',' '].includes(event.key)) { event.preventDefault(); control.click(); }
          return;
        }
        if (event.type === 'keydown' && !['Enter',' '].includes(event.key)) return;
        if (event.type === 'keydown') event.preventDefault();
        if (control.classList.contains('toggle')) {
          control.classList.toggle('on');
          control.setAttribute('aria-checked', String(control.classList.contains('on')));
        } else {
          for (const sibling of control.parentElement.children) {
            sibling.classList.toggle('on', sibling === control);
            sibling.setAttribute('aria-pressed', String(sibling === control));
          }
          const value = control.textContent.trim().toLowerCase();
          if (['light','dark','auto'].includes(value)) document.documentElement.dataset.theme = value === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : value;
        }
      }
      if (interactive) {
        document.querySelectorAll('.toggle,.seg > span,.tabbar > .tab').forEach(n => {
          n.tabIndex = 0;
          n.setAttribute('role', n.classList.contains('toggle') ? 'switch' : 'button');
          n.setAttribute(n.classList.contains('toggle') ? 'aria-checked' : 'aria-pressed', String(n.classList.contains('on')));
        });
        document.addEventListener('click', activate);
        document.addEventListener('keydown', activate);
      }
      sizeHeaders(); update();
      let disposed = false;
      return () => {
        disposed = true;
        observer.disconnect(); ro.disconnect();
        cancelAnimationFrame(frame); cancelAnimationFrame(scrollFrame);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', resize);
        headers.forEach(h => h.removeEventListener('pointerenter', hoverHeader));
        document.removeEventListener('pointermove', leaveHeaders);
        document.removeEventListener('pointerleave', leaveHeaders);
        document.removeEventListener('click', activate);
        document.removeEventListener('keydown', activate);
      };
    },
  };
})();

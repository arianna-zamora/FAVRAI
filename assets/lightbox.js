// Enlarges founder model images in an accessible dialog. No dependencies.
(function () {
  var dlg = document.createElement('dialog');
  dlg.className = 'lightbox';
  dlg.setAttribute('aria-label', 'Enlarged model');
  dlg.innerHTML = '<div class="lb-bar"><span class="lb-title"></span><button type="button" class="lb-close" aria-label="Close enlarged model">Close ✕</button></div><img alt=""><p class="lb-cap"></p>';
  document.body.appendChild(dlg);
  var img = dlg.querySelector('img'), title = dlg.querySelector('.lb-title'), cap = dlg.querySelector('.lb-cap'), last = null;
  function close() { if (dlg.open) dlg.close(); }
  dlg.querySelector('.lb-close').onclick = close;
  dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
  dlg.addEventListener('close', function () { if (last) last.focus(); });
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-model]');
    if (!t) return;
    e.preventDefault();
    last = t;
    var i = t.querySelector('img');
    img.src = i.getAttribute('src');
    img.alt = i.alt;
    title.textContent = t.getAttribute('data-title') || '';
    cap.textContent = t.getAttribute('data-caption') || '';
    if (dlg.showModal) dlg.showModal(); else window.open(img.src, '_blank');
  });
})();

/* Amazon store links + reel. Links work without JS (they default to amazon.com). */
(function () {
  'use strict';
  var d = document, KEY = 'lumindra-store';
  var HOST = { au: 'www.amazon.com.au', us: 'www.amazon.com', uk: 'www.amazon.co.uk' };
  function track(name, data) { if (typeof window.gtag === 'function') window.gtag('event', name, data); }

  function guess() {
    try { var s = localStorage.getItem(KEY); if (HOST[s]) return s; } catch (e) {}
    var tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    var lang = (navigator.languages || [navigator.language || '']).join(',');
    if (/^Australia\//.test(tz) || /en-AU/i.test(lang)) return 'au';
    if (tz === 'Europe/London') return 'uk';
    return 'us';
  }
  var store;
  function setStore(s) {
    store = s;
    d.querySelectorAll('a[data-asin]').forEach(function (a) { a.href = 'https://' + HOST[s] + '/dp/' + a.dataset.asin; });
    d.querySelectorAll('[data-store]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.store === s ? 'true' : 'false'); });
  }
  setStore(guess());
  d.querySelectorAll('[data-store]').forEach(function (b) {
    b.addEventListener('click', function () {
      setStore(b.dataset.store);
      try { localStorage.setItem(KEY, b.dataset.store); } catch (e) {}
    });
  });
  d.querySelectorAll('a[data-asin]').forEach(function (a) {
    a.addEventListener('click', function () {
      track('amazon_click', { book: a.dataset.book, format: a.dataset.format, store: store, page: location.pathname });
    });
  });

  /* iTunes: send known regions to their own store; everyone else keeps Apple's geo link. */
  var tz = '', lang = (navigator.languages || [navigator.language || '']).join(',');
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  var cc = /^Australia\//.test(tz) || /en-AU/i.test(lang) ? 'au' : tz === 'Europe/London' ? 'gb' : /^Asia\/(Makassar|Jakarta|Jayapura|Pontianak)$/.test(tz) ? 'id' : '';
  if (cc) d.querySelectorAll('a[data-shop="itunes"]').forEach(function (a) {
    a.href = a.href.replace('https://geo.music.apple.com/', 'https://music.apple.com/' + cc + '/');
  });

  d.querySelectorAll('a[data-music]').forEach(function (a) {
    a.addEventListener('click', function () {
      track(a.dataset.shop === 'spotify' ? 'music_listen_click' : 'music_buy_click', { release: a.dataset.music, shop: a.dataset.shop, page: location.pathname });
    });
  });

  /* YouTube: load the player only when someone presses play */
  d.querySelectorAll('.yt-play').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      var f = d.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + a.dataset.video + '?autoplay=1&rel=0&playsinline=1';
      f.title = a.dataset.title; f.allowFullscreen = true;
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      track('music_video_play', { video: a.dataset.title });
      a.replaceWith(f); f.focus();
    });
  });
  d.querySelectorAll('a[data-yt]').forEach(function (a) {
    a.addEventListener('click', function () { track('youtube_channel_click', { action: a.dataset.yt }); });
  });

  d.querySelectorAll('.reel').forEach(function (r) {
    var v = r.querySelector('video'), b = r.querySelector('.reel-play'), seen = false;
    b.hidden = false; v.controls = false;
    b.addEventListener('click', function () { v.controls = true; v.play(); v.focus(); });
    v.addEventListener('play', function () { b.hidden = true; if (!seen) { seen = true; track(r.dataset.reel === 'label' ? 'label_video_play' : 'book_reel_play', { page: location.pathname }); } });
    v.addEventListener('ended', function () { v.controls = false; b.hidden = false; v.load(); });
  });
})();

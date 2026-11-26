'use strict';
const prefix = 'modern-china:' + self.registration.scope + ':';
const version = "3b036ab49b244f19";
const cacheName = prefix + version;
const files = ["index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
const urls = files.map(file => new URL(file, self.registration.scope).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(urls.map(url => new Request(url,{cache:'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  const entry = new URL('index.html', self.registration.scope).href;
  const appEntry = url.origin + url.pathname;
  if (event.request.method !== 'GET') return;
  if (event.request.mode === 'navigate' && (appEntry === self.registration.scope || appEntry === entry)) {
    event.respondWith(caches.open(cacheName).then(async cache => await cache.match(entry) || fetch(event.request)));
  } else if (urls.includes(url.href)) {
    event.respondWith(caches.open(cacheName).then(async cache => await cache.match(event.request) || fetch(event.request)));
  }
});

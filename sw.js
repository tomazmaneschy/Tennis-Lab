"use strict";

const home = new URL("./", self.registration.scope);
const index = new URL("index.html", home);
const cacheName = "tennis-lab-pages-v3.1:" + home.pathname;
const files = [index.href, new URL("manifest.webmanifest", home).href];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(files.map(url => new Request(url, {cache:"reload"})));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== home.origin) return;
  if (request.mode !== "navigate" || ![home.pathname,index.pathname].includes(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    try {
      const response = await fetch(request, {cache:"no-cache"});
      if (response.ok) await cache.put(index.href,response.clone());
      return response;
    } catch {
      return (await cache.match(index.href)) || Response.error();
    }
  })());
});

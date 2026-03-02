/**
 * Service Worker registration and caching utility
 * Cache problem pages, fallback for offline access
 */

export async function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      console.log('Service Worker registered:', registration);
      return registration;
    } catch (err) {
      console.error('Service Worker registration failed:', err);
    }
  }
}

export function isOnline() {
  return navigator.onLine;
}

export function subscribeToCacheEvent(callback) {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data.type === 'CACHE_UPDATED') {
        callback(event.data);
      }
    });
  }
}

export async function cacheProblem(problemId, problemData) {
  if ('caches' in window) {
    const cache = await caches.open('problems-v1');
    const request = new Request(`/problems/${problemId}`);
    const response = new Response(JSON.stringify(problemData), {
      headers: { 'Content-Type': 'application/json' }
    });
    await cache.put(request, response);
  }
}

export async function getCachedProblem(problemId) {
  if ('caches' in window) {
    const cache = await caches.open('problems-v1');
    const response = await cache.match(`/problems/${problemId}`);
    if (response) {
      return await response.json();
    }
  }
  return null;
}

export async function getCacheSize() {
  if ('caches' in window) {
    const cacheNames = await caches.keys();
    let size = 0;
    for (const name of cacheNames) {
      const cache = await caches.open(name);
      const keys = await cache.keys();
      size += keys.length;
    }
    return size;
  }
  return 0;
}

export async function clearAllCaches() {
  if ('caches' in window) {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames.map(name => caches.delete(name)));
  }
}

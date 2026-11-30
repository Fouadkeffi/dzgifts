/* Advertising-network verification worker (5gvci.com, zone 12386868).
   Served from the site root so it controls the whole origin.
   It is registered once by components/network-verification.tsx. */
self.options = {
  domain: "5gvci.com",
  zoneId: 12386868,
};
self.lary = "";
importScripts("https://5gvci.com/act/files/service-worker.min.js?r=sw");

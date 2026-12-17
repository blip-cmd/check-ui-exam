(function () {
  const inSubdir = window.location.pathname.includes('/viewer/');
  const configPath = inSubdir ? '../analytics.config.json' : './analytics.config.json';

  window.trackUiExamEvent = function trackUiExamEvent(name, props) {
    if (window.goatcounter && typeof window.goatcounter.count === 'function') {
      window.goatcounter.count({ path: `event/${name}`, title: name, event: true });
    }
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, props || {});
    }
    if (typeof window.plausible === 'function') {
      window.plausible(name, { props: props || {} });
    }
  };

  fetch(configPath)
    .then((res) => (res.ok ? res.json() : null))
    .then((cfg) => {
      if (!cfg) return;
      if (cfg.goatcounterCode && /^[a-zA-Z0-9_-]+$/.test(cfg.goatcounterCode)) {
        const s = document.createElement('script');
        s.async = true;
        s.setAttribute('data-goatcounter', `https://${cfg.goatcounterCode}.goatcounter.com/count`);
        s.src = 'https://gc.zgo.at/count.js';
        document.head.appendChild(s);
      }
      if (cfg.ga4MeasurementId && /^G-[A-Z0-9]+$/.test(cfg.ga4MeasurementId)) {
        const g = document.createElement('script');
        g.async = true;
        g.src = `https://www.googletagmanager.com/gtag/js?id=${cfg.ga4MeasurementId}`;
        document.head.appendChild(g);
        window.dataLayer = window.dataLayer || [];
        window.gtag = function gtag() {
          window.dataLayer.push(arguments);
        };
        window.gtag('js', new Date());
        window.gtag('config', cfg.ga4MeasurementId, { anonymize_ip: true });
      }
      if (cfg.plausibleDomain && /^[a-zA-Z0-9.-]+$/.test(cfg.plausibleDomain)) {
        const p = document.createElement('script');
        p.defer = true;
        p.setAttribute('data-domain', cfg.plausibleDomain);
        p.src = 'https://plausible.io/js/script.js';
        document.head.appendChild(p);
      }
    })
    .catch(() => {
      // Analytics remains dormant until configured in analytics.config.json
    });
})();

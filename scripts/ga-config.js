// Google Analytics 4 settings, shared by build.js and dev-server.js. They become part of the public js/config.js.
//   GA_MEASUREMENT_ID   "G-XXXXXXXXXX". Empty or invalid -> analytics stays completely OFF (no script, no banner).
//   GA_REQUIRE_CONSENT  default "true": a consent banner is shown and nothing is sent before "Izinkan". "false" = no banner.
//   GA_HOSTS            optional extra hostnames allowed to report (comma-separated). The production host is taken from
//                       SITE_URL (or the default origin), so Vercel preview deployments and localhost never report.
function gaConfig(env, origin) {
  const id = String(env.GA_MEASUREMENT_ID || '').trim().toUpperCase();
  const valid = /^G-[A-Z0-9]{4,14}$/.test(id);
  if (id && !valid) console.warn('GA_MEASUREMENT_ID ignored (expected G-XXXXXXXXXX): ' + id);
  if (!valid) return { gaId: '' };
  let host = '';
  try { host = new URL(origin).hostname.toLowerCase(); } catch (e) {}
  const hosts = [host].concat(String(env.GA_HOSTS || '').split(',').map(s => s.trim().toLowerCase())).filter(Boolean);
  return { gaId: id, gaConsent: String(env.GA_REQUIRE_CONSENT || '').trim().toLowerCase() === 'false' ? 'off' : 'required', gaHosts: Array.from(new Set(hosts)) };
}
module.exports = { gaConfig };

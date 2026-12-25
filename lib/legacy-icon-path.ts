// GSC 2026-12-21: old vinext streamed icon IDs misread as paths.
// Accept only documented, unambiguous equivalents. Never revive a profile,
// redirect arbitrary 404s, or infer a destination from a request parameter.
const oldIconPaths = new Map<string, string>([
  ["/guides/delivery-tea-guide:44ay96", "/guides/delivery-tea-guide"],
  ["/guides/fixed-location-guide:1g0wb72", "/guides/fixed-location-guide"],
  ["/regions/south/kaohsiung:i9da2x", "/regions/south/kaohsiung"],
  ["/articles/category/relaxation-guide:1dsulbz", "/articles/category/relaxation-guide"],
  ["/:11d4g3m", "/"],
  ["/regions/north:yzwbmz", "/regions/north"],
  ["/articles/ultimate-relaxation-guide:1n1a8no", "/articles/ultimate-relaxation-guide"],
  ["/services/profile-consultation:15pyl5l", "/services/profile-consultation"],
  ["/articles/after-work-relaxation-wellness-guide:nnubr4", "/articles/after-work-relaxation-wellness-guide"],
  ["/articles/category/booking-guide:5hgxtz", "/articles/category/booking-guide"],
  ["/regions/north/taipei:1depghs", "/regions/north/taipei"],
  ["/articles/smooth-booking-master-guide:1l29kd", "/articles/smooth-booking-master-guide"],
  ["/articles/ultimate-relaxation-guide:877xlw", "/articles/ultimate-relaxation-guide"],
  ["/articles/category/booking-guide:4y8kn3", "/articles/category/booking-guide"],
  ["/terms:25v1tb", "/terms"],
  ["/privacy:snw7oj", "/privacy"],
  ["/articles:1lnpz83", "/articles"],
  ["/regions/south:emouxk", "/regions/south"],
  ["/:164yy9j", "/"],
  ["/regions/north/overview:h7d3ni", "/regions/north"],
  ["/services/booking-time:javixw", "/services/booking-time"],
  ["/regions/south/kaohsiung:cpygwd", "/regions/south/kaohsiung"],
  ["/articles/booking-time-location-communication-guide:1rtgjdo", "/articles/booking-time-location-communication-guide"],
  ["/guides/taiwan-region-directory:1m6fp7g", "/guides/taiwan-region-directory"],
  ["/guides/booking-safety-guide:1mlmqdu", "/guides/booking-safety-guide"],
  ["/guides/fixed-location-guide:cq0epq", "/guides/fixed-location-guide"],
  ["/articles/first-relaxation-planning-guide:1shofiu", "/articles/first-relaxation-planning-guide"],
  ["/services/outing-companion:1x3u6ak", "/services/outing-companion"],
  ["/articles/safe-meeting-guide:1jxo9fp", "/articles/safe-meeting-guide"],
  ["/services/profile-consultation:1aghtvq", "/services/profile-consultation"],
  ["/guides/delivery-tea-guide:13vilta", "/guides/delivery-tea-guide"],
  ["/articles/after-work-relaxation-wellness-guide:ckoqzt", "/articles/after-work-relaxation-wellness-guide"],
  ["/privacy:2c5eyt", "/privacy"],
  ["/:8d6dt3", "/"],
  ["/articles/booking-privacy-payment-safety-checklist:1pniqg", "/articles/booking-privacy-payment-safety-checklist"],
]);

export function legacyIconDestination(pathname: string, method: string) {
  if (method !== "GET" && method !== "HEAD") return;
  return oldIconPaths.get(pathname.replace(/%3A/gi, ":"));
}

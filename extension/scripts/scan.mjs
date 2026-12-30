const rules = [
  ["Data sales", /(?:sell(?:ing)?|sale of) (?:your |our |the )?(?:personal |user |customer )?(?:data|information|details)/i,
    "Your information could be sold.", 3],
  ["Third-party sharing", /(?:shar(?:e|ing|ed)|disclos(?:e|ing|ed)|provid(?:e|ing|ed)|send).{0,100}(?:third.parties|third.party|advertisers|partners|ad networks)/i,
    "Other companies may receive your information.", 3],
  ["Location", /precise location|gps (?:data|location)|geolocation/i,
    "The site may use your physical location.", 3],
  ["Tracking", /tracking cookies|track(?:ing)? (?:your |you |users? |activity |visits )|across (?:other |different )?(?:sites|websites)|targeted ad|personalized ad|advertising cookies|tracking pixels/i,
    "Your activity may be used to build an ad profile.", 2],
  ["Analytics", /analytics|measure (?:site |website )?(?:traffic|usage)|usage statistics/i,
    "The site may measure how you use it.", 2],
  ["Data collection", /(?:collect|store|gather|record|retain).{0,65}(?:personal (?:information|data)|email|phone number|ip address|device id|browsing history)/i,
    "The site may keep details about you or your device.", 2],
  ["Essential cookies", /(?:strictly necessary|essential|required|necessary) cookies/i,
    "These cookies can keep basic features working.", 1]
];

export function scan(text) {
  const hits = new Map();
  for (const sentence of text.split(/[\r\n]+|(?<=[.!?])\s+/)) {
    const quote = sentence.trim();
    if (!quote || /^(?:do not sell or share|do not sell my|opt out of)/i.test(quote)) continue;
    for (const clause of quote.split(/[,;]|\b(?:but|however|and we)\b/i)) {
      if (/\b(?:not|never|no|without|don't|doesn't|won't|cannot|can't|opt out)\b/i.test(clause.replaceAll("’", "'"))) continue;
      for (const [title, pattern, summary, severity] of rules) {
        if (!hits.has(title) && pattern.test(clause)) {
          hits.set(title, {title, summary, severity, quote});
        }
      }
    }
  }
  const findings = [...hits.values()].sort((a,b) => b.severity - a.severity);
  return {risk: ["Unknown", "Low", "Medium", "High"][findings[0]?.severity ?? 0], findings};
}

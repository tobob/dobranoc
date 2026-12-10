// copyTextFrom gate-question → remembers it; every later call tells how many different questions were seen
output.seen = output.seen || {};
output.seen[String(maestro.copiedText)] = true;
output.distinct = String(Object.keys(output.seen).length);

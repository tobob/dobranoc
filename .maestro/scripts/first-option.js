// copyTextFrom e2e-options ("squirrel,cat,hedgehog") → output.first = the first card's animal id, output.second = the second
const opts = String(maestro.copiedText).split(',');
output.first = opts[0];
output.second = opts[1];
output.count = String(opts.length);

// The parental gate asks a multiplication in words ("Ile to jest siedem razy osiem?" / "What is seven times eight?").
// maestro.copiedText holds the question; output.answer is the product; output.notAnswer an id regex for any other answer button (gate-answer-<n>).
const W = {
  dwa: 2, trzy: 3, cztery: 4, 'pięć': 5, sześć: 6, siedem: 7, osiem: 8, dziewięć: 9, dziesięć: 10,
  two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
};
const q = String(maestro.copiedText).toLowerCase();
const nums = q.split(/[^a-ząćęłńóśźż]+/).filter((w) => W[w] !== undefined).map((w) => W[w]);
output.answer = String(nums[0] * nums[1]);
output.notAnswer = 'gate-answer-(?!' + output.answer + '$)\\d+';

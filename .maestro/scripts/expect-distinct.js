// after remember-question.js: fails the flow unless at least MIN different gate questions were seen
if (Number(output.distinct) < Number(MIN)) throw new Error('the gate asked the same question every time: ' + Object.keys(output.seen).join(' | '));

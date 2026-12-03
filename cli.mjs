import {circleWords, histogram} from './circle_rotation.mjs';

const usage = 'Usage: node cli.mjs [--words] <alpha> <a> <b> [count] [maxSteps]';
const args = process.argv.slice(2);
if (args.length === 1 && ['-h', '--help'].includes(args[0])) {
  console.log(usage);
} else {
  const showWords = args[0] === '--words';
  if (showWords) args.shift();
  const numberLiteral = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
  try {
    if (args.length < 3 || args.length > 5 || !args.every(s => numberLiteral.test(s))) {
      throw new Error(usage);
    }
    const [alpha, a, b, count, maxSteps] = args.map(Number);
    const result = circleWords({alpha, a, b, count, maxSteps});
    const summary = {
      requested: count ?? 40,
      obtained: result.returns.length,
      orbitSamples: result.steps,
      complete: result.complete,
      returnTimeCounts: histogram(result.returns.map(r => r.time)),
      wordCounts: histogram(result.returns.map(r => r.word)),
    };
    if (showWords) summary.returns = result.returns;
    console.log(JSON.stringify(summary, null, 2));
    if (!result.complete) {
      console.error('Step limit reached before collecting the requested return words.');
      process.exitCode = 1;
    }
  } catch (err) {
    console.error(err.message);
    process.exitCode = 2;
  }
}

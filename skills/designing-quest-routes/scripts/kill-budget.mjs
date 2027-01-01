// Exact discrete convolution through the requested percentile.
// Each trial gives at most one item, with constant independent drop chance.
const [fixed, ...jobs] = process.argv.slice(2)
const integer = n => Number.isSafeInteger(n) && n >= 0
const ensure = (ok, message) => { if (!ok) throw Error(message) }
ensure(fixed && integer(+fixed) && jobs.length, 'node kill-budget.mjs FIXED COUNT@PROBABILITY ...')
let floor = +fixed, mean = +fixed
const chances = []
for (const job of jobs) {
  const [n, p, ...rest] = job.split('@')
  ensure(integer(+n) && +n > 0 && +p > 0 && +p <= 1 && !rest.length, 'Bad count or probability: ' + job)
  ensure(chances.length + Number(n) <= 500, 'Use for small quests of at most 500 combined drops')
  floor += +n
  mean += n / p
  for (let k = 0; k < +n; k++) chances.push(+p)
}
// completion[t] is P(total failures = t) after each additional required success.
// f_new(t) = p * f_old(t) + (1-p) * f_new(t-1).
const completion = new Float64Array(50001)
completion[0] = 1
for (const p of chances) {
  completion[0] *= p
  for (let t = 1; t < completion.length; t++) completion[t] = p * completion[t] + (1 - p) * completion[t - 1]
}
let cdf = 0, median, p90
for (let i = 0; i < completion.length; i++) {
  cdf += completion[i]
  if (cdf >= .5 - 1e-12 && median === undefined) median = floor + i
  if (cdf >= .9 - 1e-12) { p90 = floor + i; break }
}
ensure(p90 !== undefined, '90th percentile exceeds 50,000 failed attempts. Declining to truncate.')
console.log(JSON.stringify({ floor, mean: Number(mean.toFixed(2)), median, p90 }))

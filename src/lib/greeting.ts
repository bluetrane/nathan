const title = /^(dr|mr|mrs|ms|miss|mx|prof|professor|rev|reverend|sir|madam)\.?$/i
const suffix = /^(jr|sr|ii|iii|iv|md|phd|esq|dds|rn)\.?$/i

/** One person's first name, or '' if there isn't one to use. */
function first(person: string) {
  const all = person.split(' ').filter((w) => w && !suffix.test(w))
  const words = all.filter((w) => !title.test(w))
  // "Dr. Smith" gives only a surname, so it keeps its title.
  if (words.length < all.length && words.length < 2) return all.join(' ')
  // "J. Robert Smith" goes by Robert. "J. Smith" gives nothing to use.
  const name = words.find((w) => w.replace('.', '').length > 1)
  return name && !(words.length > 1 && name !== words[0] && name === words.at(-1)) ? name : ''
}

/** "Hello Ben" from "Ben Wakeman". People type anything in a name box, so anything odd becomes a plain "Hello". */
export function greeting(typed: string) {
  let name = typed.replace(/\s+/g, ' ').trim()
  if (!/^[\p{L}\p{M}'’.,& -]{1,60}$/u.test(name) || /\.[^\s.,]{2}/.test(name)) return 'Hello'
  if (name === name.toLowerCase() || name === name.toUpperCase())
    name = name.toLowerCase().replace(/(^|[\s'’-])\p{L}/gu, (c) => c.toUpperCase()).replace(/ (And|Family)\b/g, (w) => w.toLowerCase())

  // "Smith, Jane" is turned around. "Jane Smith, MD" is not.
  const [before, after] = name.split(',').map((s) => s.trim())
  if (after && !after.split(' ').every((w) => suffix.test(w))) name = `${after} ${before}`
  else name = before

  if (/^the /i.test(name)) return `Hello to the ${name.slice(4)}`
  const people = name.split(/ (?:and|&) /i)
  // "Mr and Mrs Smith" stays whole.
  if (people.length > 1 && title.test(people[0])) return `Hello ${name}`
  const names = people.map(first)
  return names.every(Boolean) ? `Hello ${names.join(' and ')}` : 'Hello'
}

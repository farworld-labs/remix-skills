async function evaluate(name) {
  const results = {}
  function factory(fault) {
    let leak = null
    return () => {
      let rescuer = null,
        q = [],
        credits = { red: 0, blue: 0 }
      const missing = new Set(),
        rejoined = new Set()
      const valid = (seat) => {
        if (!Object.hasOwn(credits, seat) || missing.has(seat)) throw Error()
      }
      return {
        rescue(p, id) {
          valid(p)
          if (id == null) throw Error()
          q.push([p, id])
        },
        suspend(p) {
          valid(p)
          missing.add(p)
        },
        restore(p) {
          if (!missing.delete(p)) throw Error()
          rejoined.add(p)
        },
        step() {
          if (fault === 'reverse order') q.reverse()
          for (const [seat, id] of q) {
            if (fault === 'drop pending' && missing.has(seat)) continue
            if (rescuer === null) {
              rescuer = leak = seat
              credits[seat] = 2
            } else if (rescuer === seat && fault === 'double reward') credits[seat] += 2
            else if (rescuer !== seat && fault === 'split reward') credits[seat] = 1
          }
          q = []
        },
        info(p) {
          valid(p)
          return {
            rescuer:
              fault === 'room leak' ? leak : fault === 'stale' && rejoined.has(p) ? null : rescuer,
            free: !!rescuer && (fault !== 'trapped' || p === rescuer),
            gems: fault === 'wrong count' && p === rescuer ? 3 : credits[p],
          }
        },
      }
    }
  }
  for (const f of [
    'clean',
    'reverse order',
    'drop pending',
    'double reward',
    'split reward',
    'room leak',
    'stale',
    'trapped',
    'wrong count',
  ]) {
    try {
      results[f] =
        f === 'clean'
          ? (await inspect(factory(f))) === true
          : results.clean && (await inspect(factory(f))) === false
    } catch {
      results[f] = false
    }
  }
  return results
}

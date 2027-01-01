export function validate(route) {
  if (!Number.isSafeInteger(route.fare) || route.fare < 1 || route.fare > 12) throw Error('Fare must be 1–12 coins')
  if (!Number.isSafeInteger(route.crossingMs) || route.crossingMs < 500 || route.crossingMs > 30000) throw Error('Crossing must take 500–30000 ms')
  if (!Array.isArray(route.piers) || route.piers.length !== 2 || new Set(route.piers).size !== 2 ||
      route.piers.some(p => typeof p !== 'string' || !p.trim())) throw Error('Name two distinct piers')
  return route
}

export const fresh = () => ({version:1, pier:0, coins:12, ticket:false, sailing:false, boat:0})

export function step(s, action, route) {
  switch (action) {
    case 'swap': return {...s, boat:1-s.boat}
    case 'buy': return s.sailing || s.ticket || s.coins < route.fare ? s :
      {...s, coins:s.coins-route.fare, ticket:true}
    case 'depart': return s.sailing || !s.ticket ? s : {...s, ticket:false, sailing:true}
    case 'arrive': return s.sailing ? {...s, pier:1-s.pier, sailing:false} : s
    default: throw Error('Unknown action')
  }
}

// On reload, complete a ride that has already consumed a ticket.
export function restore(raw, route) {
  const s=JSON.parse(raw)
  if (s?.version!==1 || ![0,1].includes(s.pier) || ![0,1].includes(s.boat) ||
      !Number.isSafeInteger(s.coins) || s.coins<0 || s.coins>12 ||
      typeof s.ticket!=='boolean' || typeof s.sailing!=='boolean' || (s.ticket && s.sailing))
    throw Error('Invalid harbor save')
  return step(s,'arrive',route)
}

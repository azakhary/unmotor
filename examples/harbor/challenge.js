// A session-only challenge. The sandbox save remains untouched.
export function challenge(route,now){
  const goal=Math.min(3,Math.floor(12/route.fare))
  return {goal,delivered:0,end:now+goal*(route.crossingMs+3000)}
}
export function outcome(run,now){
  if(run.delivered>=run.goal)return 'won'
  return now>=run.end?'lost':'playing'
}

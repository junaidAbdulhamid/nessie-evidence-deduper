const stances = new Set(['supports', 'disputes']);
const valid = value => typeof value === 'string' && value.trim() === value && value.length > 0;
const obj = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const compare = (a,b) => a < b ? -1 : a > b ? 1 : 0;

export function audit(input) {
  if (!obj(input) || !Array.isArray(input.records)) throw new Error('Expected an object with a records array');
  if (input.records.length > 500) throw new Error('At most 500 records are supported');
  const rows = new Map();
  const roots = new Map();
  for (const [i, r] of input.records.entries()) {
    if (!obj(r) || ![r.id, r.claim, r.label].every(valid) || !stances.has(r.stance)) {
      throw new Error('Invalid record at index ' + i + ': id, claim, label and supports/disputes stance are required');
    }
    if (rows.has(r.id)) throw new Error('Duplicate record id: ' + r.id);
    if (r.kind === 'primary') {
      if (!valid(r.sourceId) || Object.hasOwn(r,'refs')) throw new Error(r.id + ': primary requires sourceId and no refs');
      const key = JSON.stringify([r.claim,r.sourceId]);
      if (!roots.has(key)) roots.set(key,new Set());
      roots.get(key).add(r.stance);
    } else if (r.kind === 'copy') {
      if (!Array.isArray(r.refs) || !r.refs.every(valid) || Object.hasOwn(r,'sourceId')) throw new Error(r.id + ': copy requires refs (possibly empty) and no sourceId');
      if (r.refs.length > 50) throw new Error(r.id + ': at most 50 lineage references are supported');
    } else throw new Error(r.id + ': kind must be primary or copy');
    rows.set(r.id,r);
  }
  const resolve = id => {
    const sources = new Set(), issues = new Set();
    const visiting = new Set(), visited = new Set();
    const visit = current => {
      if (visiting.has(current)) {
        issues.add('Cycle at ' + current);
        return;
      }
      if (visited.has(current)) return;
      visiting.add(current);
      const row = rows.get(current);
      if (row.kind === 'primary') {
        if (roots.get(JSON.stringify([row.claim,row.sourceId])).size === 1) sources.add(row.sourceId);
        else issues.add('Source ' + row.sourceId + ' has contradictory stances for this claim');
      } else {
        if (!row.refs.length) issues.add('No provenance references');
        for (const ref of [...new Set(row.refs)].sort(compare)) {
          const target = rows.get(ref);
          if (!target) issues.add('Missing reference: ' + ref);
          else if (target.claim !== row.claim) issues.add('Cross-claim reference: ' + ref);
          else if (target.stance !== row.stance) issues.add('Stance mismatch: ' + ref);
          else visit(ref);
        }
      }
      visiting.delete(current);
      visited.add(current);
    };
    visit(id);
    return {sources:issues.size ? [] : [...sources].sort(compare),issues:[...issues].sort(compare)};
  };
  const groups = new Map();
  for (const id of [...rows.keys()].sort(compare)) {
    const row = rows.get(id);
    let group = groups.get(row.claim);
    if (!group) {
      group = {claim:row.claim, records:[], supports:new Map(), disputes:new Map()};
      groups.set(row.claim,group);
    }
    const {sources,issues} = resolve(id);
    group.records.push({id,label:row.label,kind:row.kind,stance:row.stance,sources,issues});
    for (const sourceId of sources) {
      if (!group[row.stance].has(sourceId)) group[row.stance].set(sourceId,[]);
      group[row.stance].get(sourceId).push(id);
    }
  }
  return {claims:[...groups.values()].sort((a,b)=>compare(a.claim,b.claim)).map(group => {
    const items = map => [...map].sort(([a],[b])=>compare(a,b)).map(([sourceId,records])=>({sourceId,records}));
    return {...group,supports:items(group.supports),disputes:items(group.disputes),
      unresolved:group.records.filter(r=>r.issues.length).length};
  })};
}

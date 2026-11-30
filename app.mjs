import {audit} from './engine.mjs';
import {fixture} from './fixture.mjs';
const input = document.querySelector('#input');
const output = document.querySelector('#result');
const status = document.querySelector('#status');
function add(parent,tag,text,cls) {
  const node = document.createElement(tag);
  if (text !== null) node.textContent = text;
  if (cls) node.className = cls;
  parent.append(node);
  return node;
}
function run() {
  output.replaceChildren();
  try {
    const report = audit(JSON.parse(input.value));
    status.textContent = 'Audit complete. ' + report.claims.length + ' claim(s).';
    if (!report.claims.length) add(output,'p','No records to audit.');
    for (const group of report.claims) {
      const article = add(output,'article',null);
      add(article,'h3',group.claim);
      const stats = add(article,'div',null,'stats');
      for (const [label,value,cls] of [
        ['retrieved records',group.records.length,''],
        ['supporting origins',group.supports.length,'good'],
        ['disputing origins',group.disputes.length,'warn'],
        ['unresolved records',group.unresolved,'']
      ]) {
        const box=add(stats,'div',null,cls);
        add(box,'strong',String(value)); add(box,'span',label);
      }
      const list=add(article,'ul',null,'records');
      for (const row of group.records) {
        const li=add(list,'li',null);
        const headline=add(li,'div',null,'record-title');
        add(headline,'strong',row.id + ' · ' + row.label);
        add(headline,'span',row.issues.length?'unresolved':row.kind==='copy'?'echo · ' + row.stance:row.stance,'tag');
        add(li,'p',row.issues.length ? row.issues.join(' · ') : row.sources.join(' · '));
      }
    }
  } catch (error) {
    status.textContent = 'Audit failed: ' + error.message;
    add(output,'p','Correct the input and run the audit again.');
  }
}
function reset(){input.value=JSON.stringify(fixture,null,2);run();}
document.querySelector('#run').addEventListener('click',run);
document.querySelector('#reset').addEventListener('click',reset);
reset();

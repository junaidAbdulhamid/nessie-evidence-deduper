const claim = 'Decision: retain raw telemetry for 30 days';
export const fixture = {records:[
  {id:'01',claim,kind:'primary',label:'April architecture review · original decision',stance:'supports',sourceId:'architecture-review/2026-04-12'},
  {id:'02',claim,kind:'copy',label:'Claude handoff · quotes architecture review',stance:'supports',refs:['01']},
  {id:'03',claim,kind:'copy',label:'Codex notes · summarize the Claude handoff',stance:'supports',refs:['02']},
  {id:'04',claim,kind:'primary',label:'Telemetry deployment audit · independent check',stance:'supports',sourceId:'deployment-audit/2026-04-13'},
  {id:'05',claim,kind:'primary',label:'On-call report · independently observes 14 days',stance:'disputes',sourceId:'on-call-report/2026-04-14'},
  {id:'06',claim,kind:'copy',label:'Planning thread · no original citation',stance:'supports',refs:[]}
]};

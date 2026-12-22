import { runMission } from './missions.js';
const logs = [];
console.log = (...a) => { if (logs.length < 50) logs.push(a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ')); };
onmessage = e => postMessage({ ...runMission(e.data.id, e.data.code), logs });
postMessage({ ready: true });

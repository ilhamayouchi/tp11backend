const fs = require('node:fs');
const newman = require('newman');
fs.mkdirSync('reports',{recursive:true});
const services = ['Spring','Express','Laravel'];
const results = [];
async function run(service) {
  const summary = await new Promise((resolve,reject)=>newman.run({
    collection: require('../postman/Product_API_'+service+'.postman_collection.json'),
    environment: require('../postman/dev-'+service+'.postman_environment.json'),
    reporters: ['cli'], timeoutRequest: 10000
  }, (err,data)=>err ? reject(err) : resolve(data)));
  const {executions,stats,failures} = summary.run;
  if (failures.length || stats.assertions.total !== 10) process.exitCode=1;
  const rows = executions.map(e=>({
    test:e.item.name,method:e.request.method,status:e.response?.code || 0,
    ms:e.response?.responseTime ?? null,checks:e.assertions?.length || 0,
    passed:!!e.response && !!e.assertions?.length && e.assertions.every(a=>!a.error && !a.skipped)
  }));
  results.push({service,assertions:stats.assertions.total,failures:failures.length,rows});
  console.log(service,stats.assertions.total,'assertions,',failures.length,'échecs');
}
async function main(){
  for (const service of services) await run(service);
  fs.writeFileSync('reports/results.json',JSON.stringify(results,null,2));
  const html = ['<!doctype html><html lang="fr"><meta charset="utf-8"><title>Lab 11 · Newman</title>',
  '<style>body{margin:4% auto;max-width:1180px;font:18px system-ui;color:#172740;background:#f6f8fc}h1{font-size:40px}h2{margin:0 0 25px}article{background:white;padding:24px;border-top:5px solid #2766bf}main{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}td,th{text-align:left;padding:15px 6px;border-bottom:1px solid #dde3e9}table{width:100%;font-size:16px}small{color:#566980}b{color:#086852}strong{color:#ad2525}</style>',
  '<small>LAB 11 &nbsp; / &nbsp; NEWMAN &nbsp; / &nbsp; '+new Date().toISOString()+'</small>',
  '<h1>Tests fonctionnels du catalogue</h1><p>Durées observées pour une exécution locale de chaque collection. Les réponses 400 et 404 sont attendues.</p><main>'];
  for (const r of results) {
    html.push('<article><h2>'+r.service+'</h2><p>'+r.assertions+' assertions · '+r.failures+' échec(s)</p><table><tr><th>Requête</th><th>HTTP</th><th>ms</th></tr>');
    for (const e of r.rows) {
      const tag=e.passed?'b':'strong';
      html.push('<tr><td><small>'+e.method+'</small><br>'+e.test+'</td><td><'+tag+'>'+e.status+'</'+tag+'></td><td>'+e.ms+'</td></tr>');
    }
    html.push('</table></article>');
  }
  fs.writeFileSync('reports/report.html',html.join('\n')+'</main></html>');
}
main().catch(err=>{console.error(err);process.exitCode=1;});

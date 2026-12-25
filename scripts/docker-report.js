const fs=require("node:fs");
const dir=process.argv[2];
const lines=file=>fs.readFileSync(dir+'/'+file+'.txt','utf8').trim().split(/\r?\n/).slice(1);
const images=new Map(lines('images').map(line=>{const row=line.split(/\s+/);return [row[0],row[5]]}));
const stats=new Map(lines('metrics').map(line=>{const row=line.split(/\s+/);return [row[1],[row[2],row[3]]]}));
const checks=JSON.parse(fs.readFileSync(dir+'/results.json'));
const total=checks.reduce((n,c)=>n+c.assertions,0);
const rows=lines('containers').map(line=>{
 const [id,,,name]=line.split(/\s{2,}/);
 if(!line.includes('(healthy)')||!stats.has(id)||!images.has(id))throw Error(id);
 const [cpu,ram]=stats.get(id);
 return [name,images.get(id),cpu,ram];
});
if(rows.length!==5||total!==30||checks.some(c=>c.failures))throw Error('Contrôles incomplets');
const html=`<!doctype html><html lang="fr"><meta charset="utf-8"><title>Lab 11 • Docker Compose</title><style>
body{margin:70px auto;max-width:1160px;background:#f5f8fc;color:#142f48;font:22px system-ui}
h1{font-size:49px;letter-spacing:-1px;margin:22px 0 10px}
p{margin:0 0 40px}small{font:18px Consolas,monospace;color:#205799}
table{width:100%;background:white;border-collapse:collapse;margin-bottom:26px}
th,td{padding:23px 26px;text-align:right;border-bottom:1px solid #dbe5ef}
th:first-child,td:first-child{text-align:left}td:first-child{font-family:Consolas,monospace}
th{color:white;background:#11395c}b{color:#0c715c}footer{font-size:18px;color:#4a6278}
</style><small>LAB 11 &nbsp; / &nbsp; GITHUB ACTIONS &nbsp; / &nbsp; ${dir.split('ci').pop()}</small>
<h1>Les cinq services répondent</h1>
<p>Docker Compose · Linux amd64 · ${total} assertions Newman réussies</p>
<table><tr><th>Service</th><th>État</th><th>Image</th><th>CPU</th><th>Mémoire</th></tr>
${rows.map(([name,size,cpu,ram])=>'<tr><td>'+name+'</td><td><b>healthy</b></td><td>'+size+'</td><td>'+cpu+'</td><td>'+ram+'</td></tr>').join('')}</table>
<footer>Relevé ponctuel après les tests · docker compose ps · docker compose images · docker stats --no-stream</footer></html>`;
fs.writeFileSync('docs/docker.html',html);console.log(rows);

/* Runs the project's T-SQL on SQLite (sql.js) in the browser. */
window.ZEngine=async function(SQLlib){
 const SQL=SQLlib||await initSqlJs();
 const pad=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
 const pd=s=>{const m=/^(\d{4})-(\d+)-(\d+)/.exec(s||'');return m?new Date(+m[1],m[2]-1,+m[3]):null};
 const part=p=>({yy:'year',yyyy:'year',mm:'month',m:'month',dd:'day',d:'day',wk:'week',hh:'hour'}[p.toLowerCase()]||p.toLowerCase());
 const F={
  getdate:()=>{const d=new Date();return iso(d)+' '+pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds())},
  len:s=>s==null?null:String(s).replace(/ +$/,'').length,t_left:(s,n)=>s==null?null:String(s).slice(0,n),t_right:(s,n)=>s==null?null:n?String(s).slice(-n):'',
  year:s=>pd(s)?pd(s).getFullYear():null,month:s=>pd(s)?pd(s).getMonth()+1:null,day:s=>pd(s)?pd(s).getDate():null,
  isnull:(a,b)=>a==null?b:a,reverse:s=>s==null?null:[...String(s)].reverse().join(''),replicate:(s,n)=>s==null?null:String(s).repeat(n),square:n=>n==null?null:n*n,
  isdate:s=>pd(s)?1:0,
  datediff:(p,a,b)=>{const x=pd(a),y=pd(b);if(!x||!y)return null;p=part(p);const ms=Math.round((y-x)/864e5);return p==='year'?y.getFullYear()-x.getFullYear():p==='month'?(y.getFullYear()-x.getFullYear())*12+y.getMonth()-x.getMonth():p==='week'?Math.trunc(ms/7):ms},
  dateadd:(p,n,a)=>{const x=pd(a);if(!x)return null;p=part(p);if(p==='year'||p==='month'){const d=x.getDate();x.setDate(1);x.setMonth(x.getMonth()+n*(p==='year'?12:1));x.setDate(Math.min(d,new Date(x.getFullYear(),x.getMonth()+1,0).getDate()))}else x.setDate(x.getDate()+n*(p==='week'?7:1));return iso(x)},
  like:(p,s)=>{if(p==null||s==null)return null;const r=String(p).replace(/\[[^\]]*\]|[\s\S]/g,c=>c==='%'?'[\\s\\S]*':c==='_'?'[\\s\\S]':c.length>1?c.replace(/\\/g,'\\\\'):c.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));return new RegExp('^'+r+'$','i').test(String(s))?1:0}
 };
 // ---- text helpers
 function mask(sql){const L=[];const t=sql.replace(/--[^\n]*|\/\*[\s\S]*?\*\/|N?'(?:[^']|'')*'/g,m=>{if(m[0]==='-'||m[0]==='/')return ' ';L.push(m.replace(/^N/,''));return '\u00a7'+(L.length-1)+'\u00a7'});return{t:t.replace(/[\u2018\u2019]/g,"'"),L}}
 const un=(t,L)=>t.replace(/\u00a7(\d+)\u00a7/g,(_,i)=>L[i]);
 const KW=/^(select|insert|update|delete|create|alter|drop|exec|execute|declare|set|begin|rollback|commit|truncate|use)\b/i;
 function split(t){const out=[];let cur='',d=0;const push=()=>{if(cur.trim())out.push(cur.trim());cur=''};
  for(const line0 of t.split('\n')){const k=KW.exec(line0.trim());
   if(k&&d===0&&cur.trim()){const w=k[1].toLowerCase(),c=cur.trim();
    const cont=(w==='set'&&/^update\b/i.test(c)&&!/\bset\b/i.test(c))||(w==='select'&&/^insert\b/i.test(c)&&!/\b(values|select)\b/i.test(c))||/\b(union|all|except|intersect|as|on)$/i.test(c)||/,$/.test(c);
    if(!cont)push()}
   for(const ch of line0){if(ch==='(')d++;else if(ch===')')d--;if(ch===';'&&d<=0){d=0;push()}else cur+=ch}cur+='\n'}
  push();return out}
 const close=(t,i)=>{let d=0;for(;i<t.length;i++){if(t[i]==='(')d++;else if(t[i]===')'){if(d===0)return i;d--}}return t.length};
 function conv(t){
  t=t.replace(/\bdbo\./gi,'').replace(/\bleft\s*\(/gi,'t_left(').replace(/\bright\s*\(/gi,'t_right(').replace(/\b(datediff|dateadd)\s*\(\s*(\w+)\s*,/gi,"$1('$2',").replace(/^truncate\s+table\s+/i,'delete from ').replace(/\b(begin|rollback|commit)\s+tran\b/gi,'$1 transaction');
  t=t.replace(/([<>]=?)\s*(all|any|some)\s*\(\s*select\s+([\w.]+)\s+from/gi,(_,o,w,c)=>`${o} (select ${(o[0]==='>')===(w.toLowerCase()==='all')?'max':'min'}(${c}) from`);
  let m;while(m=/\bselect(\s+distinct)?\s+top\s*\(?\s*(\d+)\s*\)?/i.exec(t)){const e=close(t,m.index);t=t.slice(0,m.index)+'select'+(m[1]||'')+' '+t.slice(m.index+m[0].length,e).trim()+' limit '+m[2]+t.slice(e);}
  if(/^(create\s+table|alter\s+table)/i.test(t))t=t.replace(/\bn?(var)?char\s*\(\s*(\d+|max)\s*\)/gi,'$& collate nocase').replace(/\(\s*max\s*\)/gi,'(9999)').replace(/default\s*\(?\s*getdate\(\)\s*\)?/gi,'default current_date').replace(/\blen\(/gi,'length(').replace(/\bidentity\s*(\(\s*\d+\s*,\s*\d+\s*\))?/gi,'');
  return t}
 const lit=v=>v==null?'null':typeof v==='number'?String(v):"'"+String(v).replace(/'/g,"''")+"'";
 function explain(raw){let m;
  if(m=/UNIQUE constraint failed: (.+)/.exec(raw)){const c=m[1].split(',').map(s=>s.trim().split('.'));const tb=c[0][0],cols=c.map(x=>x[1]);return{no:2627,type:pkOf(tb).join()===cols.join()?'PRIMARY KEY':'UNIQUE',table:tb,col:cols.join(', ')}}
  if(m=/NOT NULL constraint failed: (\w+)\.(\w+)/.exec(raw))return{no:515,type:'NOT NULL',table:m[1],col:m[2]};
  if(m=/CHECK constraint failed: (.+)/.exec(raw))return{no:547,type:'CHECK',name:m[1]};
  if(/FOREIGN KEY constraint failed/.test(raw))return{no:547,type:'FOREIGN KEY'};
  if(m=/no such table: (\S+)/.exec(raw))return{no:208,type:'OBJECT',col:m[1]};
  if(/has \d+ columns but|values for \d+ columns/.test(raw))return{no:213,type:'COUNT'};
  if(m=/no such column: (\S+)/.exec(raw))return{no:207,type:'COLUMN',col:m[1]};
  return{no:102,type:'SYNTAX'}}
 let pkOf=()=>[];
 // ---- database object
 function open(seed=true){
  const db=new SQL.Database();for(const k in F)db.create_function(k,F[k]);db.create_function('charindex',(a,s)=>s==null?null:String(s).toLowerCase().indexOf(String(a).toLowerCase())+1);db.create_function('charindex',(a,s,i)=>s==null?null:String(s).toLowerCase().indexOf(String(a).toLowerCase(),i-1)+1);
  db.run('pragma foreign_keys=on');
  const procs={};
  const q=(sql)=>{const s=db.prepare(sql);try{const rows=[];while(s.step())rows.push(s.get().map(v=>typeof v==='number'&&!Number.isInteger(v)?+v.toFixed(4):v));return{cols:s.getColumnNames(),rows}}finally{s.free()}};
  const one=s=>q(s).rows[0]?.[0];
  const pk=t=>q(`select name from pragma_table_info(${lit(t)}) where pk>0 order by pk`).rows.map(r=>r[0]);
  const tables=()=>q("select name from sqlite_master where type='table' order by rowid").rows.map(r=>r[0]);
  const realName=t=>tables().find(x=>x.toLowerCase()===t.replace(/[\[\]]/g,'').toLowerCase())||t;
  function stmt(t,L,V){
   t=t.trim();let m;const vs=s=>s.replace(/@(\w+)/g,(a,n)=>{n=n.toLowerCase();if(!(n in V))throw Error('Must declare the scalar variable "'+a+'".');return lit(V[n])});const fin=s=>un(conv(vs(s)),L);
   if(/^use\b/i.test(t))return{k:'info',text:'Database: Library_DB'};
   if(m=/^declare\s+([\s\S]+)/i.exec(t)){let p=[],d=0,c='';for(const ch of m[1]){if(ch==='(')d++;if(ch===')')d--;if(ch===','&&!d){p.push(c);c=''}else c+=ch}p.push(c);for(const x of p){const y=/^\s*@(\w+)\s+(?:as\s+)?[\w]+(?:\s*\([^)]*\))?\s*(?:=\s*([\s\S]+))?$/i.exec(x);if(!y)throw Error('syntax error near declare');V[y[1].toLowerCase()]=y[2]?one('select '+fin(y[2])):null}return null}
   if(m=/^set\s+@(\w+)\s*=\s*([\s\S]+)/i.exec(t)){V[m[1].toLowerCase()]=one('select '+fin(m[2]));return null}
   if(m=/^select\s+@(\w+)\s*=\s*([\s\S]+)/i.exec(t)){const r=q('select '+fin(m[2])).rows;if(r.length)V[m[1].toLowerCase()]=r[r.length-1][0];return null}
   if(m=/^exec(?:ute)?\s+(?:dbo\.)?(\w+)\s*([\s\S]*)$/i.exec(t)){const p=procs[m[1].toLowerCase()];if(!p)throw Error("Could not find stored procedure '"+m[1]+"'.");const v={};const as=m[2].trim()?m[2].split(','):[];p.params.forEach(n=>v[n]=undefined);as.forEach((a,i)=>{const y=/^\s*@(\w+)\s*=\s*([\s\S]+)$/.exec(a);const n=y?y[1].toLowerCase():p.params[i];if(!p.params.includes(n))throw Error('@'+n+' is not a parameter for procedure '+p.name+'.');v[n]=one('select '+fin(y?y[2]:a))});for(const n of p.params)if(v[n]===undefined)throw Error(`Procedure '${p.name}' expects parameter '@${p.disp[n]}', which was not supplied.`);const out=[];for(const s of split(p.body))out.push(...safe(()=>stmt(s,p.L,v),un(s,p.L)));return{k:'many',items:out}}
   if(m=/^drop\s+procedure\s+(if\s+exists\s+)?(\w+)/i.exec(t)){if(!procs[m[2].toLowerCase()]&&!m[1])throw Error("Cannot drop the procedure '"+m[2]+"', because it does not exist.");delete procs[m[2].toLowerCase()];return{k:'ok',text:'drop procedure',ddl:1}}
   if(m=/^alter\s+table\s+(\w+)\s+add\s+constraint\s+([\s\S]+)/i.exec(t)){const n=realName(m[1]),b=m[2];if(/\b(unique|primary\s+key)\b/i.test(b)){const y=/^(\w+)\s+unique\s*\(([^)]+)\)/i.exec(b);if(!y)throw Error('primary key can not be added here');db.run(`create unique index ${y[1]} on ${n}(${y[2]})`);return{k:'ok',text:'alter table',ddl:1}}
     if(m=/^(\w+)\s+default\s*\(?([\s\S]+?)\)?\s+for\s+(\w+)\s*$/i.exec(b)){edit(n,s=>s.replace(new RegExp('((?:^|[(,])\\s*'+m[3]+'\\s+\\w+(?:\\s*\\([^)]*\\))?)','i'),(a)=>a+' constraint '+m[1]+' default '+un(conv(m[2]),L)));return{k:'ok',text:'alter table',ddl:1}}
     const c=un(conv('create table '+vs(b)).replace(/^create table /,''),L);edit(n,s=>s.replace(/\)\s*$/,', constraint '+c+')'),true);return{k:'ok',text:'alter table',ddl:1}}
   if(m=/^alter\s+table\s+(\w+)\s+drop\s+constraint\s+(\w+)/i.exec(t)){const n=realName(m[1]);if(q(`select 1 from sqlite_master where type='index' and lower(name)=${lit(m[2].toLowerCase())}`).rows.length){db.run('drop index '+m[2]);return{k:'ok',text:'alter table',ddl:1}}let hit=false;edit(n,s=>dropC(s,m[2],()=>hit=true));if(!hit)throw Error("'"+m[2]+"' is not a constraint.");return{k:'ok',text:'alter table',ddl:1}}
   // OUTPUT clause
   const o=/^(insert|update|delete)\b[\s\S]*?\boutput\s+([\s\S]*?)(?=\bvalues\b|\bwhere\b|\bselect\b|$)/i.exec(t);
   if(o){const op=o[1].toLowerCase(),at=t.toLowerCase().indexOf('output',op.length);const rest=t.slice(at+6+(/^\s+/.exec(t.slice(at+6))[0].length)+o[2].length);const base=t.slice(0,at)+' '+rest;const tb=realName((op==='update'?/^update\s+(\w+)/i:op==='insert'?/^insert\s+(?:into\s+)?(\w+)/i:/^delete\s+(?:from\s+)?(\w+)/i).exec(t)[1]);
    const w=/\bwhere\b[\s\S]*$/i.exec(rest);const sel=x=>{const r=q(`select rowid as _r,* from ${tb} ${x}`);return r};const before=op==='insert'?{rows:[],cols:[]}:sel(w?fin(w[0]):'');const mx=one(`select ifnull(max(rowid),0) from ${tb}`);db.run(fin(base));const ids=before.rows.map(r=>r[0]);const after=op==='insert'?sel('where rowid>'+mx):op==='update'?sel(`where rowid in (${ids.join()||'null'})`):{rows:[],cols:[]};
    const cols0=(before.cols.length?before:after).cols.slice(1);const its=[];for(const p of o[2].split(',')){const y=/^\s*(inserted|deleted)\.(\*|\w+)(?:\s+(?:as\s+)?(\w+))?\s*$/i.exec(p);if(!y)throw Error('syntax error near output');(y[2]==='*'?cols0:[y[2]]).forEach(c=>its.push([y[1].toLowerCase(),cols0.findIndex(z=>z.toLowerCase()===c.toLowerCase())+1,y[3]||c]))}
    const n=Math.max(before.rows.length,after.rows.length),rows=[];const af=new Map(after.rows.map(r=>[r[0],r]));for(let i=0;i<n;i++){const b=before.rows[i],a=op==='update'?af.get(b[0]):after.rows[i];rows.push(its.map(([s,c])=>(s==='deleted'?b:a)?.[c]??null))}
    return{k:'rows',cols:its.map(x=>x[2]),rows,n,write:1}}
   const f=fin(t);
   if(/^(select|with|pragma)\b/i.test(t)){return{k:'rows',...q(f)}}
   if(/^(insert|update|delete|truncate)\b/i.test(t)){db.run(f);return{k:'count',n:db.getRowsModified(),write:1}}
   db.run(f);const w=/^\w+(\s+\w+)?/.exec(t)[0].toLowerCase();return{k:'ok',text:w,ddl:/^(create|alter|drop)/.test(w)?1:0}}
  function edit(n,fn,chk){const s=one(`select sql from sqlite_master where type='table' and name=${lit(n)}`);if(!s)throw Error('no such table: '+n);const s2=fn(s);const put=x=>{db.run('pragma writable_schema=on');db.run(`update sqlite_master set sql=${lit(x)} where type='table' and name=${lit(n)}`);db.run('pragma writable_schema=reset')};put(s2);try{q(`select * from ${n} limit 1`);if(chk){const bad=q('pragma integrity_check').rows.map(r=>r[0]).find(x=>/CHECK/.test(x));const fk=q(`pragma foreign_key_check(${n})`).rows.length;if(bad||fk)throw Error(fk?'FOREIGN KEY constraint failed':'CHECK constraint failed: '+s2.slice(s2.lastIndexOf('constraint')+11).split(/\s/)[0])}}catch(e){put(s);throw e}}
  function dropC(s,name,hit){const m=new RegExp('(,?)\\s*constraint\\s+'+name+'\\s+(check|foreign\\s+key|default)','i').exec(s);if(!m)return s;hit();let i=m.index+m[0].length;if(/default/i.test(m[2])){const r=/^\s*('(?:[^']|'')*'|\([^)]*\)|[\w.]+)/.exec(s.slice(i));return s.slice(0,m.index)+' '+s.slice(i+r[0].length)}let d=0;for(;i<s.length;i++){if(s[i]==='(')d++;else if(s[i]===')'){if(d===0)break;d--}else if(s[i]===','&&d===0)break}return s.slice(0,m.index)+s.slice(i)}
  function safe(fn,src){pkOf=pk;try{const r=fn();if(!r)return[];if(r.k==='many')return r.items;r.src=src;return[r]}catch(e){const raw=String(e.message||e);return[{k:'err',raw,src,...explain(raw)}]}}
  function run(text){const{t,L}=mask(text);const out=[];for(const b of t.split(/^\s*go\s*;?\s*$/im)){if(!b.trim())continue;const V={};
    const p=/^\s*create\s+(?:or\s+alter\s+)?proc(?:edure)?\s+(\w+)\s*([\s\S]*?)\bas\b\s*(?:begin\b([\s\S]*)\bend\b|([\s\S]*))\s*;?\s*$/i.exec(b);
    if(p){const n=p[1].toLowerCase();const disp={};const params=[...p[2].matchAll(/@(\w+)/g)].map(x=>{disp[x[1].toLowerCase()]=x[1];return x[1].toLowerCase()});if(procs[n]&&!/or\s+alter/i.test(b)){out.push({k:'err',raw:"There is already an object named '"+p[1]+"' in the database.",no:2714,type:'OBJECT',src:un(b.trim(),L)});continue}procs[n]={name:p[1],params,disp,body:p[3]??p[4],L};out.push({k:'ok',text:'create procedure',ddl:1,src:un(b.trim(),L)});continue}
    for(const s of split(b))out.push(...safe(()=>stmt(s,L,V),un(s,L)))}
   return out}
  const api={run,q,tables,pk,procs,raw:db,lit,info:t=>q(`select name,type,"notnull",pk from pragma_table_info(${lit(t)})`).rows,count:t=>one(`select count(*) from ${t}`),dump(){return tables().map(t=>{const c=q(`select * from ${t}`);return t+'|'+c.cols.join()+'|'+c.rows.map(r=>JSON.stringify(r)).sort().join('\n')}).join('\n\n')},close:()=>db.close()};
  if(seed){const D=window.ZDATA;for(const x of[D.ddl,D.dml,D.procs]){const e=run(x).find(r=>r.k==='err');if(e)throw Error('seed: '+e.raw+' @ '+e.src)}}
  return api}
 return{open,mask,split}};

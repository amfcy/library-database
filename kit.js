const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KWS=/^(select|from|where|insert|into|values|update|set|delete|create|table|alter|add|drop|column|constraint|primary|foreign|key|references|unique|check|default|not|null|and|or|in|like|between|is|as|on|inner|left|right|full|join|group|by|having|order|asc|desc|top|distinct|all|any|begin|end|transaction|rollback|commit|declare|exec|procedure|output|cascade|database|use|go|if|exists|int|varchar|nvarchar|char|money|date|time|bit|tinyint|sum|count|avg|min|max)$/i;
function hl(s){return s.replace(/(--[^\n]*|\/\*[\s\S]*?\*\/)|('(?:[^']|'')*')|(@\w+)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|([\s\S])/g,(a,c,q,v,n,w)=>c?`<span class="c">${esc(a)}</span>`:q?`<span class="s">${esc(a)}</span>`:v?`<span class="v">${esc(a)}</span>`:n?`<span class="n">${a}</span>`:w?(KWS.test(w)?`<span class="k">${w}</span>`:w):esc(a))}
const sqlBox=(s,x='')=>`<pre class="sql" tabindex="0" ${x}>${hl(s)}</pre>`;
function tbl(r,o={}){if(!r.cols)return'';return`<div class="tw" tabindex="0"><table><thead><tr>${r.cols.map((c,i)=>`<th${o.hi?.includes(c)?' class="hi"':''}>${esc(c)}</th>`).join('')}</tr></thead><tbody>${r.rows.map((w,j)=>`<tr style="--i:${Math.min(j,14)}"${o.row?' '+o.row(w,j):''}>${w.map((v,i)=>`<td class="${v==null?'nul ':''}${o.hi?.includes(r.cols[i])?'hi':''}">${v==null?'NULL':esc(v)}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${r.cols.length}" class="nul">0 rows</td></tr>`}</tbody></table></div>`}
function why(e){const c=e.col?`<code>${esc(e.col)}</code>`:'',n=e.name?`<code>${esc(e.name)}</code>`:'';return({
 'PRIMARY KEY':`القيمة دي متسجلة قبل كده في ${c}، والـ primary key مابيتكررش.`,
 'UNIQUE':e.col?.includes('App_Date')?'الدكتور ده عنده ميعاد تاني في نفس اليوم والساعة.':`${c} لازم يكون مختلف في كل صف، والقيمة دي مستخدمة.`,
 'NOT NULL':`${c} إجباري، ماينفعش يتساب فاضي.`,
 'CHECK':`القيمة كسرت شرط ${n}.`,
 'FOREIGN KEY':'القيمة مالهاش صف في الجدول الأب، أو الصف اللي بتمسحه مربوط بصفوف تانية.',
 'OBJECT':'الاسم ده مش موجود، أو موجود قبل كده.','COLUMN':`مفيش عمود اسمه ${c}.`,'COUNT':'عدد القيم مش قد عدد الأعمدة.'})[e.type]||'فيه غلط في كتابة الأمر. راجع الأقواس والفواصل وأسماء الأوامر.'}
const badBox=e=>`<div class="bad" role="alert"><b>اترفض: ${esc(({SYNTAX:'كتابة الأمر',OBJECT:'اسم غير صحيح',COLUMN:'عمود غير موجود',COUNT:'عدد القيم'})[e.type]||e.type)}</b><span>${why(e)}</span><span class="m">Msg ${e.no}: ${esc(e.raw)}</span></div>`;
const resHTML=a=>a.map(r=>r.k==='rows'?tbl(r):r.k==='err'?badBox(r):r.k==='count'?`<div class="ok">اتنفذ على ${r.n} ${r.n>2&&r.n<11?'صفوف':'صف'}</div>`:`<div class="ok"><span class="m">${esc(r.text)}</span> اتنفذ</div>`).join('');
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];

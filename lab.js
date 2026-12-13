'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const profiles = [
  [4,2,1,2,0,3,2,5,3,1,3,2],
  [0,1,0,1,2,1,0,2,0,1],
  [2,1,3,2,1,4,1,2,0,1,2,5],
  [5,4,3,2,1,0,1,2,3,4,5]
];
let sample = profiles[0];
const cutoff = $('#cutoff');
function showResults(n) {
  const [falseAlarms, missed] = errorsByCutoff[n-1];
  const ceiling = Math.max(24, Math.ceil(Math.max(falseAlarms, missed)/10)*10);
  cutoff.value = String(n);
  cutoff.style.setProperty('--position', (n-1)/98*100+'%');
  $('#chosen').value = n;
  $('#falseBar').style.width = falseAlarms/ceiling*100+'%';
  $('#missBar').style.width = missed/ceiling*100+'%';
  $('#falseCount').textContent = falseAlarms;
  $('#missCount').textContent = missed;
  $('#default').setAttribute('aria-pressed', String(n===56));
  $('#strictCut').setAttribute('aria-pressed', String(n===80));
  $('#openLab').href = n===56 ? 'sms-lab/' : 'sms-lab/?cutoff='+n;
  const total = falseAlarms+missed;
  const messages = 150-missed;
  $('#finding').textContent = n===56
    ? '24 errors on 1,115 texts. Try 80 to trade five false alarms for five more missed messages.'
    : n===80 ? 'Still 24 errors. Five fewer legitimate texts go to review, but five more spam messages get through.'
      : total+' errors on 1,115 texts. The filter catches '+messages+' of 150 spam messages and flags '+falseAlarms+' legitimate texts.';
}
cutoff.addEventListener('input', () => showResults(Number(cutoff.value)));
$('#default').onclick = () => showResults(56);
$('#strictCut').onclick = () => showResults(80);
showResults(Number(cutoff.value));

function chooseProfile(index) {
  sample = profiles[index];
  const total = waterProfile(sample).total;
  $('#section').src = 'figures/section-' + (index+1) + '.svg';
  $('#section').alt = 'Heights '+sample.join(', ')+'. Water retained, '+total+' units.';
  $('#fig').textContent = 'Trapped water, '+total+' units';
  $$('[data-case]').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
}
$$('[data-case]').forEach((button,i)=>button.onclick=()=>chooseProfile(i));

function waterProfile(h){
 const water=Array(h.length).fill(0);
 let l=0,r=h.length-1,L=0,R=0,total=0;
 while(l<=r){
  if(L<=R){L=Math.max(L,h[l]);water[l]=L-h[l];total+=water[l++];}
  else{R=Math.max(R,h[r]);water[r]=R-h[r];total+=water[r--];}
 }
 return {water,total};
}
function plot(node,h){
 const scale=Math.max(3,...h),data=waterProfile(h);
 node.replaceChildren();
 h.forEach((val,i)=>{
  const col=document.createElement('div');col.className='col';
  col.title='Height '+val+', trapped water '+data.water[i];
  for(const [name,n] of [['liquid',data.water[i]],['wall',val]]){
   if(!n) continue;
   const segment=document.createElement('div');segment.className=name;segment.style.height=(n/scale*100)+'%';col.append(segment);
  }
  node.append(col);
 });
 return data;
}
const dialog=$('dialog');
function openLab(title,body,controls,lesson,link,text){
 $('#demo').innerHTML='<h2 id="labTitle">'+title+'</h2><p>'+body+'</p><div class="lab">'+controls+'<output aria-live="polite" id="answer"></output></div><p>'+lesson+'</p><a target="_blank" rel="noopener" href="'+link+'">'+text+'</a>';
 dialog.showModal();dialog.scrollTop=0;
}
const github='https://github.com/maheshreddy636/';
const ghPages='https://maheshreddy636.github.io/';
const examples={
rental(){
 const records=[['Seaside Terrace','A private terrace faces the sea.'],['Orchard House','Pets are welcome in the fenced garden.'],['Courtyard Flat','A covered balcony looks onto the shared garden.'],['Station Studio','A desk fits beside the east window.']];
 const cases=[['private garden',[0,1,2],[]],['desk by the window',[3],[]],['garden',[1,2],[1,2]],['elevator',[],[]]];
 openLab('Search rules','These are recorded results from my BM25 evaluation. Choose a query and compare the two matching rules.','<label>Search phrase<select id="phrase">'+cases.map(([q],i)=>'<option value="'+i+'">'+q+'</option>').join('')+'</select></label><label><input type="checkbox" id="strict"> Require every search word</label>','Requiring every word removed three false matches for “private garden”. It also lost a valid desk result. Across 12 answerable queries, mean recall at three fell from 83.3% to 75%. I tested four more queries where no listing qualified.',ghPages+'real-estate-rag-search/','Open the full search demo');
 function update(){const n=Number($('#phrase').value),hits=cases[n][$('#strict').checked?2:1];
 $('#answer').innerHTML=hits.map(i=>'<b>'+records[i][0]+'</b><p>“'+records[i][1]+'”</p>').join('')||'<b>No results</b>';
 const notes=['No listing promises a private garden.','The source uses “beside” instead of “by”.','Both listings mention a garden.','The listing says “lift”. Keyword matching misses this synonym.'];
 $('#answer').innerHTML+='<small>'+notes[n]+'</small>'}
 $('.lab').onchange=update;update();
},
water(){
 openLab('How much water stays?','This diagram follows the two-pointer scan in Java. Change the wall heights to see where rainwater collects.','<label>Wall heights<input id="heights" type="text" maxlength="100" value="'+sample.join(', ')+'" autocomplete="off" spellcheck="false" aria-describedby="limits"></label><small id="limits">Enter 1–20 whole numbers from 0 to 30, separated by commas.</small><div id="graph" class="bars" aria-hidden="true"></div>','The shorter boundary determines the water level at the next position. The Java solution scans each height once and uses constant extra space. This visualization also stores the amount above each wall.',github+'java-basic-programs/blob/main/tests/TwoPointerChecks.java','View the Java tests');
 function calculate(){
  const parts=$('#heights').value.split(',').map(x=>x.trim());
  if(parts.length>20||parts.some(x=>!/^\d+$/.test(x)||Number(x)>30)){
   $('#graph').replaceChildren();$('#answer').textContent='Enter up to 20 heights between 0 and 30. Check for missing numbers.';return;
  }
  const {total,water}=plot($('#graph'),parts.map(Number));
  $('#answer').innerHTML='<b>'+total+(total===1?' unit':' units')+' of water</b><small>Water per position &nbsp; '+water.join(', ')+'</small>';
 }
 $('#heights').oninput=calculate;calculate();
},
phishing(){
 const emails=['Congratulations! You won a free iPhone. Click here now!','Your bank account has been suspended. Verify immediately.','Claim your prize by clicking this link.','Urgent! Update your password now.','Meeting scheduled for tomorrow at 10 AM.','Please find the attached project report.','Your order has been delivered successfully.','Thank you for your purchase.'];
 const folds=[2,4,1,3,2,1,4,3];
 openLab('Which emails fooled the model?','Four folds of two emails each. In each run the model learns its vocabulary from six messages, then predicts the two left out.','<label>Held-out message<select id="msg">'+emails.map((m,i)=>'<option value="'+i+'">Message '+(i+1)+' · Fold '+folds[i]+'</option>').join('')+'</select></label><div id="emailExample"></div>','Naive Bayes got 3 of 8 right. The baseline always chose “safe” on a tie and got 4 of 8 right. With this sample, one prediction changes accuracy by 12.5 percentage points. I would need a larger dataset to assess real-world filtering.',github+'CYBER_SECURITY_MINIPROJECTS/blob/main/evaluation.md','See the evaluation report');
 function update(){const i=Number($('#msg').value),actual=i<4?'phishing':'safe',predicted=[0,1,4].includes(i)?'safe':'phishing';
 $('#emailExample').textContent='“'+emails[i]+'”';$('#answer').innerHTML='<b>'+(actual===predicted?'Correct prediction':actual==='safe'?'False alarm':'Missed phishing message')+'</b><br>Actual label · '+actual+'<br>Model · '+predicted+'<br>Baseline · safe'}
 $('#msg').onchange=update;update();
},
http(){
 openLab('Can the browser reuse a file?','The server compares the browser’s saved ETag with the current version of a file. Pick a simplified exchange.','<label>Request scenario<select id="scenario"><option>First visit</option><option selected>Cached file is current</option><option>File has changed</option><option>File does not exist</option></select></label><div id="request"></div>','A 304 response lets the browser reuse the body it already has. My server sends a new file when its bytes change. The full walkthrough includes five captured exchanges with the actual headers.',ghPages+'Developing_Server-Side_Application_Using_Node.js/','Read the HTTP walkthrough');
 function update(){
  const i=$('#scenario').selectedIndex;
  $('#request').innerHTML='<code>GET '+(i===3?'/missing.css':'/style.css')+' HTTP/1.1'+([1,2].includes(i)?'<br>If-None-Match: "v1"':'')+'</code>';
  $('#answer').innerHTML='<b>'+['200 OK','304 Not Modified','200 OK','404 Not Found'][i]+'</b><br>'+['The server sends the file and ETag "v1".','No response body. Use the cached copy tagged "v1".','The server sends updated content and ETag "v2".','No matching file. The server returns an error.'][i];
 }
 $('#scenario').onchange=update;update();
}};
for(const item of $$('[data-open]'))item.onclick=()=>examples[item.dataset.open]();
dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.close()});
if($('#copyMail'))$('#copyMail').onclick=async()=>{
 const e=$('.email a').textContent;
 try{await navigator.clipboard.writeText(e);$('#copied').textContent='Copied'}catch{const r=document.createRange();r.selectNodeContents($('.email a'));window.getSelection().removeAllRanges();window.getSelection().addRange(r);$('#copied').textContent='Selected for copying'}
 setTimeout(()=>$('#copied').textContent='',2500);
};

const sculpture = $('.sculpt');
if (matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches) {
  sculpture.addEventListener('pointermove', ({clientX,clientY}) => {
    const area = sculpture.getBoundingClientRect();
    sculpture.style.setProperty('--litx',100*(clientX-area.left)/area.width+'%');
    sculpture.style.setProperty('--lity',100*(clientY-area.top)/area.height+'%');
  });
  sculpture.addEventListener('pointerleave', () => {
    sculpture.style.removeProperty('--litx');
    sculpture.style.removeProperty('--lity');
  });
}

"use strict";
const data=tuitionData;
const byId=id=>document.getElementById(id);
const ownership=byId("ownership"), region=byId("region"), sort=byId("sort");
const publicTypes=new Set(["국립","공립","국립대법인","특별법국립"]);
const fields=["인문사회","자연과학","예체능","공학","의학"];
const money=new Intl.NumberFormat("ko-KR",{minimumFractionDigits:1,maximumFractionDigits:1});
const percentage=new Intl.NumberFormat("ko-KR",{minimumFractionDigits:2,maximumFractionDigits:2});
const formatMoney=value=>money.format(value/10000);
const signed=(value,formatter)=>value===0?formatter(0):(value>0?"+":"−")+formatter(Math.abs(value));
const rate=value=>signed(value, v=>percentage.format(v))+"%";
const percent=value=>money.format(value)+"%";
const escapeHTML=value=>String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const pageSize=10;
let page=0;
let filtered=data;
const regions=[...new Set(data.map(row=>row.region))].sort((a,b)=>a.localeCompare(b,"ko"));
for(const label of regions) region.add(new Option(label,label));

function totals(rows,index=0){
  if(!rows.length) return null;
  let previous=0,current=0,gain=0,flat=0,loss=0;
  for(const row of rows){
    const a=row.values[0][index],b=row.values[1][index];
    previous+=a; current+=b;
    if(b>a) gain++; else if(b<a) loss++; else flat++;
  }
  const count=rows.length;
  return {previous:previous/count,current:current/count,diff:(current-previous)/count,
    rate:(current-previous)/previous*100,counts:[gain,flat,loss]};
}

function renderOverview(rows){
  const aggregate=totals(rows);
  if(aggregate){
    byId("hero-value").innerHTML=formatMoney(aggregate.current)+"<small>만 원</small>";
    byId("hero-detail").textContent="전년 대비 "+rate(aggregate.rate)+" · "+rows.length+"곳";
    const max=Math.ceil(Math.max(aggregate.previous,aggregate.current)/1000000)*1000000;
    byId("year-chart").innerHTML=[["2025년",aggregate.previous,"previous"],["2026년",aggregate.current,""]].map(([label,value,css])=>
      '<div class="bar-row"><span>'+label+'</span><div class="track" aria-hidden="true"><span class="'+css+'" style="--w:'+(value/max*100)+'%"></span></div><strong>'+formatMoney(value)+'</strong></div>').join("");
    byId("year-change").textContent="전년 대비 "+signed(aggregate.diff,formatMoney)+"만 원 ("+rate(aggregate.rate)+")";
  }else{
    byId("hero-value").textContent="—";byId("hero-detail").textContent="비교 대상 0곳";
    byId("year-chart").innerHTML='<p class="empty">선택한 조건의 비교 자료가 없습니다.</p>';
    byId("year-change").textContent="";
  }
  const classes=["gain","flat","loss"];
  const labels=["상승","동결","하락"];
  const counts=aggregate?aggregate.counts:[0,0,0];
  byId("distribution").innerHTML=counts.map((count,index)=>'<span class="'+classes[index]+'" style="--w:'+(rows.length?count/rows.length*100:0)+'%"></span>').join("");
  byId("outcomes").innerHTML=counts.map((count,index)=>'<div><dt><i class="swatch '+classes[index]+'" aria-hidden="true"></i>'+labels[index]+'</dt><dd>'+count+'곳'+(rows.length?'<small>'+percent(count/rows.length*100)+'</small>':'')+'</dd></div>').join("");
}

function renderFields(rows){
  const measures=fields.map((name,j)=>{
    const index=j+1;
    const matches=rows.filter(row=>row.values[0][index]>0&&row.values[1][index]>0);
    return {name,count:matches.length,stats:totals(matches,index)};
  });
  const max=Math.ceil(Math.max(1,...measures.flatMap(({stats})=>stats?[stats.previous,stats.current]:[]))/1000000)*1000000;
  byId("field-list").innerHTML=measures.map(({name,count,stats})=>'<div class="field-row"><strong>'+name+'</strong><span class="numeric muted">'+count+'곳</span>'+
    (stats?'<div class="tracks" aria-hidden="true"><div class="track"><span class="previous" style="--w:'+(stats.previous/max*100)+'%"></span></div><div class="track"><span style="--w:'+(stats.current/max*100)+'%"></span></div></div><span class="numeric" aria-label="2025년 '+formatMoney(stats.previous)+'만 원">'+formatMoney(stats.previous)+'</span><strong class="numeric" aria-label="2026년 '+formatMoney(stats.current)+'만 원">'+formatMoney(stats.current)+'</strong><strong class="numeric">'+rate(stats.rate)+'</strong>':
      '<span></span><span class="numeric">—</span><span class="numeric">—</span><span class="numeric">—</span>')+'</div>').join("");
}

function renderTable(){
  const difference=row=>row.values[1][0]-row.values[0][0];
  const ratio=row=>difference(row)/row.values[0][0]*100;
  const alphabet=(a,b)=>a.name.localeCompare(b.name,"ko");
  const comparators={diff:(a,b)=>difference(b)-difference(a),low:(a,b)=>difference(a)-difference(b),rate:(a,b)=>ratio(b)-ratio(a),fee:(a,b)=>b.values[1][0]-a.values[1][0],name:alphabet};
  const comparator=comparators[sort.value];
  const list=[...filtered].sort((a,b)=>comparator(a,b)||alphabet(a,b));
  const pages=Math.ceil(list.length/pageSize);
  page=Math.min(page,Math.max(0,pages-1));
  const from=page*pageSize,to=Math.min(from+pageSize,list.length);
  byId("table-count").textContent=list.length?"총 "+list.length+"곳 중 "+(from+1)+"–"+to+"곳":"비교 대상 0곳";
  byId("school-rows").innerHTML=list.length?list.slice(from,to).map(row=>'<tr><th scope="row">'+escapeHTML(row.name)+'</th><td>'+escapeHTML(row.owner)+'</td><td>'+escapeHTML(row.region)+'</td><td class="num">'+formatMoney(row.values[0][0])+'</td><td class="num">'+formatMoney(row.values[1][0])+'</td><td class="num">'+signed(difference(row),formatMoney)+'</td><td class="num">'+rate(ratio(row))+'</td></tr>').join(""):'<tr><td class="empty" colspan="7">다른 설립구분 또는 지역을 선택해 보세요.</td></tr>';
  byId("pagination").textContent=pages?(page+1)+" / "+pages:"0 / 0";
  byId("previous").disabled=page===0;
  byId("next").disabled=page+1>=pages;
}

function update(){
  const type=ownership.value, location=region.value;
  filtered=data.filter(row=>(!type||(type==="public"?publicTypes.has(row.owner):type===row.owner))&&(!location||location===row.region));
  page=0;
  const ownerLabel=ownership.selectedOptions[0].textContent;
  const regionLabel=region.selectedOptions[0].textContent;
  byId("filter-context").textContent=filtered.length+"개 학교·캠퍼스";
  byId("selection").textContent=ownerLabel+" · "+regionLabel+" · "+filtered.length+"곳";
  byId("reset").disabled=!type&&!location;
  renderOverview(filtered);
  renderFields(filtered);
  renderTable();
}
ownership.addEventListener("change",update);
region.addEventListener("change",update);
document.querySelector(".filters").addEventListener("reset",event=>{
  event.preventDefault();ownership.value="";region.value="";update();
});
sort.addEventListener("change",()=>{page=0;renderTable()});
byId("previous").addEventListener("click",()=>{if(page>0){page--;renderTable()}});
byId("next").addEventListener("click",()=>{if((page+1)*pageSize<filtered.length){page++;renderTable()}});
update();

const pdfPages=reportPages;
const pdfDialog=byId("pdf-dialog");
let pdfIndex=0;
function renderPDF(){
  const pageText=(pdfIndex+1)+" / "+pdfPages.length+"쪽";
  const alt="대학 등록금 보고서 "+(pdfIndex+1)+"쪽";
  byId("pdf-image").src=pdfPages[pdfIndex];
  byId("pdf-image").alt=alt;
  byId("pdf-page").textContent=pageText;
  byId("dialog-page").textContent=pageText;
  if(pdfDialog.open){
    byId("dialog-image").src=pdfPages[pdfIndex];
    byId("dialog-image").alt=alt;
    byId("pdf-dialog-body").scrollTop=0;
  }
  byId("pdf-prev").disabled=byId("dialog-prev").disabled=pdfIndex===0;
  byId("pdf-next").disabled=byId("dialog-next").disabled=pdfIndex===pdfPages.length-1;
}
function turnPDF(delta){
  const next=pdfIndex+delta;
  if(next>=0&&next<pdfPages.length){pdfIndex=next;renderPDF()}
}
for(const id of ["pdf-prev","dialog-prev"]) byId(id).addEventListener("click",()=>turnPDF(-1));
for(const id of ["pdf-next","dialog-next"]) byId(id).addEventListener("click",()=>turnPDF(1));
byId("pdf-expand").addEventListener("click",()=>{pdfDialog.showModal();renderPDF()});
pdfDialog.addEventListener("keydown",event=>{
  if(event.key==="ArrowLeft"||event.key==="ArrowRight"){event.preventDefault();turnPDF(event.key==="ArrowLeft"?-1:1)}
});
renderPDF();

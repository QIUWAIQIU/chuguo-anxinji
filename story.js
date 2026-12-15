'use strict';

const $ = (id) => document.getElementById(id);
function bindChoice(selector, onChoose) {
  const buttons = [...document.querySelectorAll(selector)];
  for (const button of buttons) {
    button.addEventListener('click', () => {
      for (const option of buttons) option.setAttribute('aria-pressed', option === button);
      onChoose(button.dataset);
    });
  }
}
function renderBars(unit) {
  const labels = ['费用与计费','时效与延误','渠道选择','办理与交件','追踪与售后','清关与申报'];
  const groups = [[9,7,2,1,6,2],[11,5,7,7,1,0]];
  $('bars').replaceChildren();
  labels.forEach((label,index) => {
    const row = document.createElement('div');
    row.className = 'bar-pair';
    row.innerHTML = '<span>' + label + '</span>';
    groups.forEach((counts,group) => {
      const count = counts[index];
      const ratio = count / [38,41][group];
      const value = unit === 'count' ? count : (ratio * 100).toFixed(1) + '%';
      const length = unit === 'count' ? count / 12 : ratio / .3;
      const bar = document.createElement('div');
      bar.innerHTML = '<i style="border-width:' + (count ? 1 : 0) + 'px;width:' + length * 100 + '%"></i><b>' + value + '</b>';
      row.append(bar);
    });
    $('bars').append(row);
  });
}
bindChoice('[data-unit]', ({unit}) => renderBars(unit));
renderBars('count');

const topics = ['跟进困难','能否寄出','计费重量','税费凭证'];
const comments = ['海外客服联系⽅式也是无效的','寄牌子衣服可以吗','实际重量 4.25kg，计费重量 7kg','这个怎么开出来税金证明？'];
let group = 'sf';
let topic = 0;
function showTopic() {
  const values = group === 'sf' ? [[61,126],[23,38],[7,154],[4,106]] : [[15,36],[8,25],[2,196],[0,120]];
  $('rings').replaceChildren();
  values.forEach(([count,total],index) => {
    const button = document.createElement('button');
    const percent = (100 * count / total).toFixed(1) + '%';
    button.innerHTML = '<b style="--portion:' + percent + '"><span>' + percent + '</span></b>' + topics[index] + '<small>' + count + ' / ' + total + ' 条</small>';
    button.addEventListener('click', () => { topic = index; highlight(); });
    $('rings').append(button);
  });
  function highlight() {
    [...$('rings').children].forEach((button,index) => button.setAttribute('aria-pressed',index === topic));
    const [count,total] = values[topic];
    $('quote').textContent = topics[topic] + ' · ' + count + ' / ' + total + ' 条。顺丰组留言「' + comments[topic] + '」';
  }
  highlight();
}
bindChoice('[data-community]', ({community}) => { group = community; showTopic(); });
showTopic();

const supports = ['预估费用','跟踪与异常指引','查询物品与材料','取件或打包建议','协助清关补件','回国寄件','寄件时间提醒'];
[9,9,5,5,4,4,1].forEach((count,index) => {
  const row = document.createElement('div');
  row.className = 'dot-row';
  row.innerHTML = '<span>' + supports[index] + '</span><div aria-hidden="true">' + '<svg viewBox="0 0 24 44"><use href="#person"/></svg>'.repeat(count) + '<svg class="empty" viewBox="0 0 24 44"><use href="#person"/></svg>'.repeat(14-count) + '</div><b>' + count + ' 人</b>';
  $('dots').append(row);
});

const profiles = [
  ['物流从业者',[0,1,2],'在泰国工作时，地图上只有几公里的门店，打车可能要一小时。到了还要确认门店是否服务所在区域。'],
  ['外派财务人员',[0,1,2,3],'在泰国，站点离工作生活区域有五六十公里。受访者希望提前看到打包费和禁寄清单。'],
  ['个人寄件人',[1,2,3],'在越南工作时，通过广西转运国内网购的物品。寄日用品前，会比较运费与物品本身的价值。'],
  ['因公外派人员',[0,1,2,3,4],'赴印尼时，起初按箱填写行李总价，后来才知道要逐件列出名称和价值。另一次为单位寄书，到港后还需安排接驳。'],
  ['零售业管培生',[3,5],'在美国交换期间，包裹失联后拿单号到服务站仍查不到，希望能找到具体的联系电话。']
];
let highlighted = -1;
const colors = ['#34846c','#5a799c','#bb8244','#bc5961','#80598b'];
const places = ['泰国工作','泰国工作','越南工作','印尼赴任行李、单位寄书','美国交换期间收件'];
const themes = ['网点难找、交寄不便','费用高或明细不清','到货慢或清关受阻','寄递与申报要求不清','到港后派送衔接不清','包裹失联后难求助'];
const themeNotes = ['门店距离、服务区域和覆盖','运费、打包费与仓储费','等待查验或两地称重不一致','能寄什么、地址与物品明细','到机场后还需另找运输公司','找不到包裹，也不清楚该找谁'];
themes.forEach((name,i) => {
  const label = document.createElement('span');
  label.innerHTML = name + '<small>' + themeNotes[i] + '</small>';
  $('themes').append(label);
});
function drawThreads() {
  const canvas = $('threads');
  const {width,height} = canvas.getBoundingClientRect();
  const ctx = canvas.getContext('2d');
  canvas.width = Math.round(width*2);
  canvas.height = Math.round(height*2);
  ctx.scale(2,2);
  const thickness = Math.min(10, height / 36);
  function layout(parent,counts) {
    const gap = (height - thickness*17 - 34)/(counts.length-1);
    let position = 17;
    return counts.map((count,i) => {
      const size = count*thickness;
      const node = parent.children[i];
      node.style.height = size+'px';
      node.style.top = position+'px';
      const start = position;
      position += gap+size;
      return start;
    });
  }
  const starts = layout($('people'),profiles.map(profile=>profile[1].length));
  const ends = layout($('themes'),themes.map((_,i)=>profiles.filter(profile=>profile[1].includes(i)).length));
  profiles.forEach(([,links],i) => {
    ctx.globalAlpha = highlighted < 0 ? .56 : highlighted === i ? .92 : .1;
    const tile = document.createElement('canvas');
    tile.width = tile.height = 9;
    const pen = tile.getContext('2d');
    pen.fillStyle = colors[i];
    pen.globalAlpha = .21;
    pen.fillRect(0,0,9,9);
    pen.globalAlpha = 1;
    pen.strokeStyle = colors[i];
    pen.lineWidth = 2;
    pen.beginPath();
    pen.moveTo(-1,-1);
    pen.lineTo(10,10);
    pen.stroke();
    ctx.fillStyle = ctx.createPattern(tile,'repeat');
    ctx.strokeStyle = colors[i];
    ctx.lineWidth = 1.3;
    links.forEach((target,j) => {
      const y = starts[i]+j*thickness;
      const z = ends[target];
      ends[target] += thickness;
      ctx.beginPath();
      ctx.moveTo(0,y);
      ctx.bezierCurveTo(width*.45,y,width*.55,z,width,z);
      ctx.lineTo(width,z+thickness);
      ctx.bezierCurveTo(width*.55,z+thickness,width*.45,y+thickness,0,y+thickness);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  });
}
profiles.forEach(([name,links,story],index) => {
  const button = document.createElement('button');
  button.innerHTML = name + '<small>' + places[index] + '</small>';
  button.style.borderColor = colors[index];
  button.setAttribute('aria-pressed',false);
  button.addEventListener('click',() => {
    highlighted = highlighted === index ? -1 : index;
    [...$('people').children].forEach((item,i) => item.setAttribute('aria-pressed',i === highlighted));
    $('interview').textContent = highlighted < 0 ? '选择人物，追踪他在寄件过程中遇到的问题。' : story;
    drawThreads();
  });
  $('people').append(button);
});
$('interview').textContent = '选择人物，追踪他在寄件过程中遇到的问题。';
new ResizeObserver(drawThreads).observe($('threads'));
drawThreads();
const sections = [...document.querySelectorAll('.mast nav a')].map((link) => ({
  link, section: document.querySelector(link.getAttribute('href'))
}));
const progress = document.querySelector('.reading-progress');

let queued = false;


const opening = $('intro');
const stage = opening.querySelector('.comic');
const panels = [...stage.querySelectorAll('.panel')];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = value => Math.max(0, Math.min(1, value));
const segment = (value, start, end) => clamp((value - start) / (end - start));

function jumpToScene(index) {
  panels[index].parentElement.scrollIntoView({behavior:reduceMotion.matches?'instant':'smooth'});
}
$('begin').onclick = () => jumpToScene(1);

stage.querySelectorAll('[data-next]').forEach(button => {
  button.onclick = () => {
    const next=Number(button.dataset.next),act=button.closest('.act');
    if(button.dataset.complete==='yes')return jumpToScene(next);
    window.scrollBy({top:act.getBoundingClientRect().bottom-innerHeight-28,behavior:reduceMotion.matches?'instant':'smooth'});
  };
});

function setCopy(id, value) {
  if ($(id).textContent !== value) $(id).textContent = value;
}
const acts=[...stage.querySelectorAll('.act')];
function drawComic([photo,weigh,alert], still) {
  const shot=segment(photo,0,.72);
  $('flash').style.opacity = .78 * (1 - clamp(Math.abs(shot - .32) / .09));
  const scan = segment(shot, .34, .8);
  const scanHeight = Number($('beam').dataset.travel);
  $('beam').setAttribute('transform', 'translate(0 ' + scanHeight * scan + ')');
  $('beam').style.opacity = scan > 0 && scan < 1 ? 1 : 0;
  const result=segment(shot,.78,.94);
  $('screen-result').style.opacity=result;
  $('scan-tags').style.opacity=result;
  $('scan-tags').setAttribute('transform','translate(0 '+(still?0:14*(1-result))+')');
  setCopy('copy-1', shot < .85
    ? '小林举起手机，对准要寄的衣服、鞋和茶罐。'
    : '这次有两件可寄，茶叶的寄递要求还要核对。');

  const weight=segment(weigh,0,.60);
  const bounce = Math.sin(weight * Math.PI * 3) * (1 - weight);
  const angle = -115 + 115 * weight + (still?0:26*bounce);
  $('needle').setAttribute('transform', 'rotate(' + angle + ')');
  setCopy('reading',(weight*2).toFixed(1)+' kg');
  $('weight-tag').style.opacity=segment(weigh,.58,.73);
  [photo,weigh].forEach((v,i)=>{
    const button=acts[i].querySelector('button');
    button.dataset.complete=v>=.73?'yes':'no';
    const label=v>=.73?'下一幕 ↓':i?'下滑称重 ↓':'下滑拍照扫描 ↓';
    if(button.textContent!==label)button.textContent=label;
  });
  setCopy('title-2', weight<.95 ? '箱子上秤了。' : '明明只有 2 公斤。');
  setCopy('copy-2', weight<.95 ? '小林和快递员把纸箱放上秤，再测量箱子的尺寸。' : '体积重是 2.5 公斤，运费比小林预估的多了 20 元。');

  const notice = still ? 1 : segment(alert,.14,.4);
  const ending = alert>.81;
  $('message').style.opacity = notice;
  $('message').setAttribute('transform','translate(0 '+(-45*(1-notice))+')');
  const needsInvoice = alert>.5;
  setCopy('notice-title', ending ? '包裹已签收' : needsInvoice ? '清关材料待补充' : '包裹运输提醒');
  setCopy('notice-detail', ending ? '发票审核通过，包裹已送达。' : needsInvoice ? '发票缺了一角，请重新上传。' : '包裹已到曼谷，等待清关。');
  setCopy('title-3',ending ? '包裹签收了。' : '阿杰的手机响了。');
  setCopy('copy-3',ending ? '阿杰收到了小林从深圳寄来的箱子。' : needsInvoice ? '清关需要补件。阿杰按通知重拍了整张发票。' : '包裹到了泰国，运单发来运输进度提醒。');
}

const mast = document.querySelector('.mast');
let previousComic;
let previousFlight;
let previousFlightMotion;
let previousSection;
function syncScroll() {
  queued = false;
  const viewportHeight = innerHeight;
  const header = mast.offsetHeight;
  const range = document.documentElement.scrollHeight - viewportHeight;
  const position = scrollY;
  const current = sections.findLast(({section}) => section.getBoundingClientRect().top <= viewportHeight * .54);
  const comic = acts.map(act => {
    const rect = act.getBoundingClientRect();
    return clamp((header - rect.top) / Math.max(1, rect.height - act.firstElementChild.offsetHeight));
  });
  const flight = $('flight').getBoundingClientRect();
  const flightProgress = clamp((header - flight.top) / Math.max(1, flight.height - sky.offsetHeight));

  progress.style.transform = 'scaleX('+clamp(position / Math.max(1,range))+')';
  comic.push(reduceMotion.matches);
  if (!previousComic || comic.some((value,i) => value !== previousComic[i])) {
    drawComic(comic, reduceMotion.matches);
    previousComic = comic;
  }
  if (flightProgress !== previousFlight || reduceMotion.matches !== previousFlightMotion) {
    fly(flightProgress);
    previousFlight = flightProgress;
    previousFlightMotion = reduceMotion.matches;
  }
  if (current !== previousSection) {
    previousSection?.link.removeAttribute('aria-current');
    current?.link.setAttribute('aria-current', 'location');
    previousSection = current;
  }
}
function queueScroll() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(syncScroll);
}
addEventListener('scroll', queueScroll, { passive: true });
addEventListener('resize', queueScroll);
addEventListener('load', queueScroll);
reduceMotion.addEventListener('change', queueScroll);
new ResizeObserver(queueScroll).observe(document.querySelector('main'));
queueScroll();


const cards = [...document.querySelectorAll('.solutions article')];
const stops = [...document.querySelectorAll('[data-waypoint]')];
const problems = [
 ['这箱东西能寄到泰国吗？',[0]],
 ['下单时看到的价格，包括哪些费用？',[1]],
 ['去哪儿交件？复称后运费会变吗？',[2,1]],
 ['包裹出境后一直没更新，该找谁？',[4]],
 ['清关需要补材料，该由谁来交？',[3,4]],
 ['运单显示签收，可我没收到怎么办？',[4]]
];
// Outlines in the original illustration's 1024 × 1536 coordinate system.
const vignettes=[
 [0,0,520,395,'M5 6H518V166L480 190H407L402 255L512 266L501 394H13Z'],
 [490,85,530,545,'M566 236L585 82H1014V631L512 625V525L535 421L508 375L522 297L573 277Z'],
 [0,450,543,462,'M4 449H378L378 498L411 500L436 525H498V632L541 639V760H505V902L383 914H8Z'],
 [423,647,601,457,'M622 658H1024V1090L735 1104L423 1076L433 990L534 977L558 912L495 893L521 778L604 781L605 789L626 784Z'],
 [0,1038,535,345,'M0 1063L377 1038L423 1104L447 1135L522 1178L532 1224L450 1301L459 1381H0Z'],
 [445,1100,579,436,'M448 1400L497 1234L562 1211L602 1120L1024 1100V1536H445Z']
];
const art='<image href="six.png" width="1024" height="1536"/>';
const outlines=vignettes.map(([x,y,w,h,d],i)=>'<clipPath id="zone'+i+'"><path d="'+d+'"/></clipPath>').join('');
const lit = $('lit');
const chain = document.querySelector('.chain');
const spotlights = vignettes.map(([x,y,w,h]) => {
  const center = `${100 * (x + w / 2) / 1024}% ${100 * (y + h / 2) / 1536}%`;
  const radius = `${100 * w * .56 / 1024}% ${100 * h * .56 / 1536}%`;
  return `<span class="spot" aria-hidden="true" style="--center:${center};--radius:${radius}"></span>`;
}).join('');
lit.innerHTML = '<div class="blueprint-art"><img src="six.png" alt="六站国际寄件流程" width="1024" height="1536">'+spotlights+
'<svg viewBox="0 0 1024 1536"><defs>'+outlines+'</defs>'+
vignettes.map((v,i)=>'<path data-hit="'+i+'" fill="transparent" d="'+v[4]+'"/>').join('')+'</svg></div>';
const spots = [...lit.querySelectorAll('.spot')];
document.querySelectorAll('[data-hit]').forEach((path,i)=>path.onclick=()=>visit(i));
// Read across the upper row, then follow the plane back along the lower row.
const motionDetails=[
 '<path class="reader" d="M269 177l107 5" stroke="#de5730" stroke-width="6" stroke-linecap="round"/>',
 '<path class="confirm6" d="M690 412l-10 -13m26 9 2-17m13 22 12-10" fill="none" stroke="#c0502c" stroke-width="6" stroke-linecap="round"/>',
 '<g class="dial6"><circle cx="278" cy="825" r="42" fill="#fff6e6"/><path d="M274 828l4-40 4 40" fill="#b63a25"/><circle cx="278" cy="825" r="6" fill="#e7ae63" stroke="#204334" stroke-width="2"/></g>',
 '<path class="confirm6" d="M535 820h59M523 840h43" stroke="#749180" stroke-width="5" stroke-linecap="round"/>',
 '<circle class="approved6" cx="238" cy="1340" r="14" fill="none" stroke="#b5452b" stroke-width="4"/>',
 '<path class="signed6" d="M705 1184l12 13 25-30" fill="none" stroke="#397156" stroke-width="7" stroke-linecap="round"/>'
];
const placement=[[0,25,360],[425,0,300],[800,17,360],[784,392,390],[378,410,362],[0,395,350]];
const tracks=['M353 186q35 -50 81 -20','M724 165q38 -23 80 8','M1010 335q26 30 6 70','M821 530q-33 -28 -72 -7','M390 552q-19 13 -39 12'];
$('panorama').innerHTML='<svg viewBox="-8 -10 1190 695" aria-hidden="true"><defs><filter id="blend6" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="linear" slope="1.04"/><feFuncG type="linear" slope="1.06"/><feFuncB type="linear" slope="1.085"/></feComponentTransfer></filter><marker id="arrow6" orient="auto" markerWidth="6" markerHeight="6" refX="4" refY="3"><path d="M0 0L5 3L0 6" fill="none" stroke="#355746"/></marker></defs>'+
vignettes.map(([x,y,w,h],i)=>{
 const [a,b,size]=placement[i];
 return '<g transform="translate('+a+' '+b+') scale('+size/w+') translate('+(-x)+' '+(-y)+')"><g clip-path="url(#zone'+i+')" filter="url(#blend6)" class="shot" style="--i:'+i+'">'+art+motionDetails[i]+'</g></g>';
}).join('')+tracks.map((d,i)=>'<path d="'+d+'" marker-end="url(#arrow6)" class="track" style="--i:'+i+'"/>').join('')+'</svg>';

let stationIndex=-1;
function visit(n){
 if (n === stationIndex) return;
 stationIndex=n;
 const [x,y,w,h]=vignettes[n];
 lit.style.transform='translate3d('+(-100*(x+w/2)/1024)+'%,'+(-100*(y+h/2)/1536)+'%,0)';
 stops.forEach((button,i)=>{
   const a=Math.asin((i-n)*.91/Math.max(n,5-n));
   button.style.translate = `${100 * Math.cos(a)}cqw ${50 + 50 * Math.sin(a)}cqh`;
 });

 const [question,ids]=problems[n];
 stops.forEach((el,i)=>el.setAttribute('aria-pressed',i===n));
 $('station').textContent='0'+(n+1)+' / 06　'+stops[n].querySelector('strong').textContent;
 $('difficulty').textContent=question;
 $('task').textContent=stops[n].querySelector('small').textContent+'。';
 spots.forEach((spot,i)=>spot.style.opacity=i===n?1:0);
 $('backward').disabled=n===0;
 $('forward').textContent=n===5?'回到起点 ↺':'下一站 →';
 cards.forEach((card,i)=>{
   card.hidden=!ids.includes(i);
   card.style.order=ids.indexOf(i);
 });
 document.querySelector('.solutions').classList.toggle('pair',ids.length===2);
}
stops.forEach((el,i)=>el.onclick=()=>visit(i));
$('backward').onclick=()=>visit(Math.max(0,stationIndex-1));
$('forward').onclick=()=>visit((stationIndex+1)%6);
visit(0);
chain.addEventListener('keydown',event=>{
 const dir={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[event.key];
 if(!dir)return;
 event.preventDefault();
 visit((stationIndex+dir+6)%6);
 stops[stationIndex].focus({preventScroll:true});
});
let firstTouch;
const blueprint = $('blueprint');
blueprint.addEventListener('touchstart', event => {
  firstTouch = event.touches.length === 1 ? event.touches[0] : null;
}, {passive:true});
blueprint.addEventListener('touchcancel', () => { firstTouch = null; }, {passive:true});
blueprint.addEventListener('touchend', event => {
  const start = firstTouch;
  firstTouch = null;
  if (!start) return;
  const end = [...event.changedTouches].find(touch => touch.identifier === start.identifier);
  if (!end) return;
  const dx = end.clientX - start.clientX;
  const dy = end.clientY - start.clientY;
  if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    visit((stationIndex + (dx < 0 ? 1 : 5)) % 6);
  }
}, {passive:true});

const periods = [
  ['2022',20.2,-4.1],['2023',30.7,52],['2024',38.7,26.3],['2025',42.2,8.8],['2026',34.4,0.9]
];
function pickPeriod(index) {
  const [year,volume,growth] = periods[index];
  $('yearText').textContent = year+' 年'+(index===4?' 1 至 10 月':'')+'　'+volume+' 亿件　同比'+(growth<0?'下降':'增长')+Math.abs(growth).toFixed(1)+'%';
  [...$('years').children].forEach((item,i)=>item.setAttribute('aria-pressed',index===i));
}
periods.forEach(([year,volume,growth],i)=>{
  const bar = document.createElement('button');
  bar.innerHTML = '<b>'+volume+'</b><i style="height:'+volume*1.6+'%"></i><span>'+year+(i===4?'<br>1–10 月':'')+'<small>'+(growth>0?'+':'')+growth.toFixed(1)+'%</small></span>';
  bar.setAttribute('aria-label',year+(i===4?'年前十个月':'年')+'，'+volume+'亿件，同比'+growth+'%');
  bar.onclick=()=>pickPeriod(i);
  $('years').append(bar);
});
pickPeriod(3);
const carriers = [
  ['顺丰国际','按线路、用户类型和品名查收寄标准，另查运费与时效。','在小程序、App 或网页填写品名、价值和重量，提交订单。','凭运单号查轨迹，可在官网上传清关单证。'],
  ['DHL Express','查询报价和时效，官网另列附加费。','在 MyDHL+ 创建快件、预约取件或查找服务点。','在线跟踪快件，可从平台进入海关服务。'],
  ['中国邮政 EMS','按目的地和邮件类型查询泰国资费。','向邮政营业网点咨询寄递范围和办理方式。','可跟踪国际邮件，项目组尚未核实补件页面。'],
  ['集运 / 转运 / 货代','部分渠道通过群公告报价，押金和差额让总价难估。','仓库代收、合箱、代报关，用户提交订单。','部分渠道由第三方承运，追踪更新较少，时效和关税需另行确认。']
];
const insights=['寄前，用户想知道整箱要付多少钱。','办理时，用户需要有人帮忙确认申报细节。','寄后，用户关心异常由谁处理、何时回复。'];
const phaseButtons=[...$('comparePhases').children];
function showPhase(index){
  phaseButtons.forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
  $('channels').innerHTML=carriers.map(row=>'<article><h3>'+row[0]+'</h3><p>'+row[index+1]+'</p></article>').join('');
  $('takeaway').textContent=insights[index];
}
phaseButtons.forEach((b,i)=>b.onclick=()=>showPhase(i));
showPhase(0);

const sky = document.querySelector('.sky');
const circles = [...sky.querySelectorAll('article')];
const track = $('airRoute');
const lengthOfRoute = track.getTotalLength();
function fly(t){
  const distance = t*lengthOfRoute;
  const point = track.getPointAtLength(distance);
  const tangent = track.getPointAtLength(Math.min(lengthOfRoute,distance+1));
  const angle = t===1?57:Math.atan2(tangent.y-point.y,tangent.x-point.x)*180/Math.PI;
  $('jet').setAttribute('transform','translate('+point.x+' '+point.y+') rotate('+angle+')');
  sky.querySelector('.skyline').style.opacity=1-.48*segment(t,.06,.4);
  circles.forEach((circle,i)=>{
    const phase=reduceMotion.matches?1:segment(t,.06+i*.17,.29+i*.17);
    circle.style.opacity=phase;
    circle.style.transform='translateY('+(1-phase)*85+'vh)';
  });
  sky.querySelector('.takeoff').style.opacity=reduceMotion.matches?0:1-segment(t,.01,.08);
  sky.querySelector('.landing').style.opacity=reduceMotion.matches?1:segment(t,.78,.92);
}

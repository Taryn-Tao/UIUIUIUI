const app = document.querySelector('#app');
const names = ['焦虑型', '焦虑–回避型', '安全型', '回避型'];
const colors = ['warm','purple','green','blue'];
const answers = Array(42).fill(null);
let index = 0;
const template = [
 ['［一个熟悉的相处场景］','［想一想，我当时在意什么、需要什么］','［一句能表达我真实感受的话］'],
 ['［一个容易沿用旧习惯的时刻］','［一个当下做得到的小动作］','［一句具体的请求，或一句说明自己界限的话］'],
 ['［一个我想了解对方想法的时刻］','［问问对方需要什么，或留意对方怎样回应］','［一句给彼此留有选择的话］']
];
const typeParagraphEnds = {
  '安全型': {explain:['也并不会轻易感到沮丧。'],origin:['更容易放心去做自己的事。']},
  '焦虑型': {explain:['也会很容易情绪低沉。'],origin:['这种做法也就容易延续下来。']},
  '回避型': {explain:['还是令你很不舒服。'],origin:['也省去了开口后还要解释、等待的过程。']},
  '焦虑–回避型': {explain:[],origin:['或被催着赶快说清楚。']}
};
function typeParagraphs(name, field) {
  let remaining=content.types[name][field];
  const blocks=[];
  for(const end of typeParagraphEnds[name][field]) {
    const at=remaining.indexOf(end);
    if(at<0) continue;
    blocks.push(remaining.slice(0,at+end.length));
    remaining=remaining.slice(at+end.length);
  }
  if(remaining) blocks.push(remaining);
  return blocks.map(text=>`<p>${text}</p>`).join('');
}
function show(html) {
  app.innerHTML = html;
  window.scrollTo(0,0);
  const title = app.querySelector('h1,h2');
  title.tabIndex = -1;
  title.focus({preventScroll:true});
}
function home() {
  show(`<section class="home-screen">
    <div class="home-heading"><h1>四种依恋风格，<br>你属于哪种？</h1><img class="home-art" src="assets/home-companions.png" alt="珊瑚色与淡紫色的小伙伴依偎在一起"></div>
    <p class="home-lead">当你和一个人越来越亲近，你通常会怎么回应？当对方让你感到不确定，你又会怎么做？</p>
    <div class="home-facts"><div><strong>42</strong><span>道单选题</span></div><div><strong>2</strong><span>个依恋维度</span></div><div><strong>4</strong><span>种结果类型</span></div></div>
    <section class="style-section"><h2>四种依恋风格</h2><div class="style-grid">${names.map((name,i)=>`<article class="style-tile ${colors[i]}"><span class="style-icon icon-${i}" aria-hidden="true"></span><h3>${name}</h3><p>${content.types[name].intro}</p></article>`).join('')}</div></section>
    <div class="home-note">回看亲密关系中的常见反应，<br>了解自己的情绪、需要和互动方式。</div>
    <button class="primary wide home-cta" data-action="start">开始测试 <span aria-hidden="true">→</span></button>
    <p class="home-disclaimer">结果仅供自我了解与反思，不构成心理诊断。</p>
  </section>`);
}
function question() {
  show(`<section class="quiz-screen">
    <div class="quiz-top"><div class="quiz-progress-copy">第 ${index+1} 题 / 共 42 题</div><img class="quiz-cloud" src="assets/quiz-cloud.png" alt="" aria-hidden="true"></div>
    <progress aria-label="已答题数" max="42" value="${answers.filter(a=>a!==null).length}"></progress>
    ${index===0?'<div class="quiz-guidance"><span aria-hidden="true">✦</span><p>请想一段你正在经历、或印象较深的亲密关系。答题时尽量以同一段关系为参照。</p></div>':''}
    <h1 class="question">${content.questions[index][1]}</h1>
    <div class="answers">${[true,false].map((value,i)=>`<button class="${answers[index]===value?'selected':''}" aria-pressed="${answers[index]===value}" data-action="${value?'yes':'no'}">${i?'不符合我':'符合我'}</button>`).join('')}</div>
    <div class="quiz-bottom"><p class="muted">${index===41?'完成作答后，点击查看我的结果。':'选择后自动进入下一题'}</p><button class="back-button" data-action="back" ${index===0?'disabled':''}>上一题</button><img class="quiz-arch" src="assets/quiz-arch.png" alt="一座紫色拱门上放着一颗心，两侧有云朵"></div>
    ${answers.every(a=>a!==null)?'<button class="primary wide" data-action="result">查看我的结果</button>':''}
  </section>`);
}
function score(values) {
  const counts={A:0,B:0,C:0};
  values.forEach((yes,i)=>{if(yes) counts[content.questions[i][2]]++;});
  const {A,B,C}=counts;
  return {A,B,C,name: A+B+C===0?null:names[(A<7?2:0)+(C>=7?1:0)]};
}
function table(rows,labels,blank=false) {
  return `<div class="table-wrap"><table class="exercise ${blank?'worksheet':''}">
    <thead><tr>${labels.map(label=>`<th scope="col">${label}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(row=>`<tr>${row.map(value=>`<td>${blank?`<small>${value.slice(1,-1)}</small><div class="write-line" aria-hidden="true"></div>`:value}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`;
}
function result() {
  if(answers.includes(null))return;
  const {A,B,C,name}=score(answers);
  if(!name){show('<section class="panel stack"><h1>这次没有选中任何符合你的描述</h1><button data-action="review">返回查看作答</button><button data-action="reset">重新测试</button></section>');return;}
  const type=content.types[name];
  const proportions=[['安全型','50% 以上',50],['焦虑型','约 20%',20],['回避型','约 25%',25],['焦虑–回避型','约 3%–5%',4]];
  const practiceSummary={
    '安全型':['支持对方，也给对方留出空间','回应对方的不安 · 先问对方需要什么帮助 · 具体鼓励对方重视的目标'],
    '焦虑型':['把反复猜测变成一次清楚的表达','说出实际发生的事 · 提出一个具体请求 · 观察对方后续的回应'],
    '回避型':['保留自己的空间，也让对方知道你的想法','说一点真实感受 · 说明什么时候愿意再谈 · 按约定回来继续交流'],
    '焦虑–回避型':['想靠近时说出在意，想独处时约好再谈','把担心说成一个具体问题 · 表达需要一点时间 · 给彼此一个继续谈的机会']
  }[name];
  const heroIntro=name==='焦虑–回避型'?'你可能既想确认对方的心意，也会在关系靠近时，希望给自己留一点空间。':type.intro;
  show(`<div class="result-screen">
  <h1 class="result-title"><span aria-hidden="true">✦</span>你的依恋风格结果</h1>
  <section class="result-hero"><div><h2>${name}</h2><p>${heroIntro}</p></div><img src="assets/result-planet.png" alt="紫色星球、橙色轨道与金色星星"></section>
  <section class="result-card position-card"><h2>你在二维模型中的位置</h2><div class="result-scores"><div><span>焦虑</span><div class="score-value"><strong>${A}</strong><b>/ 14</b></div></div><div><span>回避</span><div class="score-value"><strong>${C}</strong><b>/ 14</b></div></div></div>
    <div class="chart-layout"><span class="vertical-axis-label">焦虑程度</span><span class="axis-arrow axis-arrow-y" aria-hidden="true">↑</span><div class="quadrant-chart" role="img" aria-label="你在这里，回避 ${C} 分，焦虑 ${A} 分">${names.map((n,i)=>`<div class="chart-quad ${colors[i]}">${n}</div>`).join('')}<span class="chart-dot" style="left:${3+C/14*94}%;top:${3+(14-A)/14*94}%"></span></div><span class="axis-arrow axis-arrow-x" aria-hidden="true">→</span><span class="horizontal-axis-label">回避程度</span></div>
    ${A===7||C===7?'<p class="boundary-note">你的得分在分界处，也可以了解相邻的类型描述。</p>':''}
  </section>
  <section class="result-card proportions-card"><h2>四种依恋风格在人群中的比例</h2><div class="proportions">${proportions.map(([n,v,w])=>`<div class="proportion-row"><strong>${n}</strong><span class="proportion-track"><i style="width:${w===50?100:w*2}%"></i></span><span class="proportion-value">${v}</span></div>`).join('')}</div><p class="reference-note"><span aria-hidden="true">✦</span>比例为《亲密关系与情感依赖》中的概略估计。不同研究采用的问卷、样本和分类方法，所得比例可能不同。</p></section>
  <section class="result-reading"><h2 class="result-title"><span aria-hidden="true">✦</span>你的类型解读</h2><div class="type-badge">${name}<img src="assets/gold-sparkles.png" alt="" aria-hidden="true"></div><div class="type-explanation">${typeParagraphs(name,'explain')}</div>
  <section class="origin-panel"><h3>② 小提示｜你的依恋风格从何而来？</h3><div class="origin-copy">${typeParagraphs(name,'origin')}</div></section><p class="research-note">成长中受到的照顾，以及后来经历的关系，都可能影响你现在的依恋倾向。你可以看看哪些情境与你的经历相符。 <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3885143/" target="_blank" rel="noopener noreferrer">成人依恋形成的纵向研究</a></p></section>
  <section class="result-practice"><h2 class="result-title"><span aria-hidden="true">✦</span>如何成为更好的自己</h2><div class="personal-practice-card"><h3>你的关系练习</h3><div class="practice-summary"><strong>${name} · 本次练习</strong><b>${practiceSummary[0]}</b><p>${practiceSummary[1]}</p></div>${table(type.rows,['当你遇到','可以试着做','可以这样说'])}</div>
    <div class="takeaway"><h3>给${name}的一句话</h3><p>${content.tips[name==='安全型'?0:1]}</p></div>
    <div class="worksheet"><h2>我的关系练习卡</h2><p class="worksheet-prompt"><strong>本次练习｜我想试着 __________</strong></p><div class="worksheet-list">${template.map(row=>`<article class="worksheet-card"><div><b>当我遇到</b><p>${row[0].slice(1,-1)}</p><span class="write-line"></span></div><div><b>我可以试着做</b><p>${row[1].slice(1,-1)}</p><span class="write-line"></span></div><div><b>我可以这样说</b><p>${row[2].slice(1,-1)}</p><span class="write-line"></span></div></article>`).join('')}</div><p class="after-practice"><strong>试过之后：</strong><br>你有没有把自己在意的事说清楚？对方是怎么回应的？</p><p class="muted" id="export-status" role="status" hidden></p>
    </div>
    <div class="result-actions"><button class="primary" data-action="report">下载报告长图</button><button data-action="reset">重新测试</button></div>
  </section></div>`);
}
app.addEventListener('click',event=>{
  const action=event.target.closest('button')?.dataset.action;
  switch(action){
    case 'start': question(); break;
    case 'back': index--; question(); break;
    case 'yes': case 'no': answers[index]=action==='yes'; if(index<41) index++; question(); break;
    case 'result': result(); break;
    case 'review': index=0; question(); break;
    case 'reset': answers.fill(null); index=0; home(); break;
    case 'report': downloadReport(); break;
  }
});
home();

function downloadReport() {
  const status = document.querySelector('#export-status');
  const canvas = document.createElement('canvas');
  const width = 780;
  canvas.width = width;
  const ctx = canvas.getContext('2d');
  const sections = [...app.querySelectorAll('.result-screen > section')];
  const panels = sections;

  function drawReport(paint) {
    let y = 36;
    const box = (x, top, w, h, color) => {
      if (paint) { ctx.fillStyle = color; ctx.fillRect(x, top, w, h); }
    };
    function text(value, x, top, max, size=25, color='#262139', weight=400) {
      ctx.font = `${weight} ${size}px system-ui, "PingFang SC", sans-serif`;
      ctx.fillStyle = color;
      const leading = Math.ceil(size*1.5);
      let line = '';
      for (const char of value.trim()) {
        if (line && ctx.measureText(line + char).width > max) {
          if (paint) ctx.fillText(line,x,top+size);
          line='';
          top+=leading;
        }
        line+=char;
      }
      if(paint && line) ctx.fillText(line,x,top+size);
      return top+leading;
    }
    function node(el) {
      if (el.matches('button,.export-buttons,#export-status')) return;
      const value = el.textContent.trim();
      if (el.matches('.plot')) {
        const x=180,w=420,h=250;
        ['#f7e8d1','#ede2fb','#e4f1e8','#e4edf8'].forEach((color,i)=>{
          const left=x+i%2*w/2,top=y+Math.floor(i/2)*h/2;
          box(left,top,w/2-1,h/2-1,color);
          text(names[i],left+20,top+42,w/2-34,21);
        });
        const dot=el.querySelector('.dot');
        if(paint){
          ctx.fillStyle='#5b3db3';ctx.strokeStyle='#fff';ctx.lineWidth=4;
          ctx.beginPath();ctx.arc(x+parseFloat(dot.style.left)*w/100,y+parseFloat(dot.style.top)*h/100,10,0,Math.PI*2);ctx.fill();ctx.stroke();
        }
        y+=h+12;
      } else if(el.matches('.bar-row')){
        const label=el.querySelector('strong').textContent;
        const number=el.lastElementChild.textContent;
        text(label,55,y,240,23);
        box(292,y+16,parseFloat(el.querySelector('.bar').style.width)*2.45,8,'#b5afbf');
        text(number,565,y,165,23);
        y+=40;
      } else if(el.matches('table')){
        const cellWidth=224;
        for(const row of el.rows){
          const header=row.parentElement.tagName==='THEAD';
          const help=el.classList.contains('worksheet')&&!header;
          const top=y;
          const cells=[...row.cells];
          const sizes=cells.map((cell,i)=>text(cell.textContent,55+i*cellWidth,top+8,cellWidth-24,help?19:21,help?'#6c6479':'#262139',header?700:400));
          y=Math.max(...sizes)+(help?32:12);
          box(45,y,672,1,'#d8cbea');
          if(help) cells.forEach((_,i)=>box(55+i*cellWidth,y-10,cellWidth-28,1,'#bfb3d2'));
        }
        y+=16;
      } else if(el.matches('h1,h2,h3,p,.score')){
        const size=el.matches('h1')?48:el.matches('h2')?34:el.matches('h3')?28:el.matches('.muted,.axis')?21:24;
        const label=el.matches('.score')?`${el.firstChild.textContent.trim()}  ${el.lastElementChild.textContent}`:value;
        y=text(label,55,y,670,size,el.matches('.muted,.axis')?'#625b72':'#262139',el.matches('h1,h2,h3,.score')?700:400)+10;
      } else {
        [...el.children].forEach(node);
      }
    }
    for(const panel of panels){
      const top=y;
      y+=20;
      if(paint) box(26,top,728,Number(panel.dataset.exportHeight),'#fff');
      [...panel.children].forEach(node);
      y+=16;
      if(!paint) panel.dataset.exportHeight=y-top;
      y+=16;
    }
    return y+18;
  }
  canvas.height=drawReport(false);
  ctx.fillStyle='#f7f3fb';
  ctx.fillRect(0,0,width,canvas.height);
  drawReport(true);
  status.hidden=false;
  status.textContent='正在生成报告长图…';
  canvas.toBlob(blob=>{
    if(!blob){status.textContent='长图生成失败，请重试。';return;}
    const url=URL.createObjectURL(blob);
    const link=document.createElement('a');
    link.href=url;link.download='我的依恋风格报告.png';
    document.body.append(link);link.click();link.remove();
    status.textContent='报告长图已生成。';
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  },'image/png');
}

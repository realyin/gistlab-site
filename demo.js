// The sentence on the home page, opened part by part as the app does. Quotes and structure are the app's own bundled
// example (ios/App/ReaderDemo.json, "The proposal that the committee…"); test/site.test.ts holds the two together.
const P = (quote, gloss, parts) => ({ quote, gloss, parts });
const parts = [
  P('The proposal that the committee, after months of debate, finally approved', '委員會辯論數月後終於通過的那項提案', [
    P('The proposal', '那項提案'),
    P(' that the committee,', '委員會'),
    P(' after months of debate,', '經過幾個月的辯論之後'),
    P(' finally approved', '終於通過了（這項提案）')]),
  P(' was rejected by the very people it was intended to help,', '卻被它本想幫助的那些人否決了', [
    P(' was rejected', '（這項提案）被否決了'),
    P(' by the very people it was intended to help,', '被它本來想幫的那些人')]),
  P(' not because they opposed its goals,', '不是因為他們反對提案的目標'),
  P(' but because no one had explained how it would affect them.', '而是因為沒人向他們說明提案會怎樣影響他們')];
if (typeof document !== 'undefined') {
  const sentence = document.querySelector('.sentence'), list = document.querySelector('.parts'), back = document.querySelector('#back');
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  const show = open => {
    const shown = open === null ? parts : parts[open].parts;
    sentence.replaceChildren(...parts.flatMap((p, i) => (open === null ? [[p, `k${i}`]] : i === open ? p.parts.map((q, k) => [q, `k${k}`]) : [[p, 'away']]))
      .flatMap(([p, cls]) => { const s = p.quote.trimStart(); return [p.quote.startsWith(' ') ? ' ' : '', el('span', s, cls)]; }));
    list.replaceChildren(...shown.map((p, i) => {
      const li = el('li', '', `k${i}`); const start = p.quote.trim().split(' ');
      li.append(el('i', start.slice(0, 3).join(' ') + (start.length > 3 ? '…' : '')), el('b', p.gloss));
      if (p.parts) { const b = el('button', '再拆一層'); b.type = 'button'; b.setAttribute('aria-label', `再拆一層：${p.gloss}`); b.onclick = () => { show(i); back.focus(); }; li.append(b); }
      return li;
    }));
    back.hidden = open === null;
  };
  back.onclick = () => { show(null); list.querySelector('button').focus(); };
  const meaning = document.querySelector('#meaning'), out = document.querySelector('.whole output');
  meaning.hidden = false;
  meaning.onclick = () => { const on = !out.textContent; out.textContent = on ? out.dataset.text : ''; meaning.textContent = on ? '收起整句意思' : '讀完再看：整句意思'; meaning.setAttribute('aria-expanded', on); };
  show(null);
}

// The citations: a number shows the sentence it came from.
const cites=[...document.querySelectorAll('.a button')];
const cite=(b,focus)=>{
  for(const x of cites){const on=x===b;x.setAttribute('aria-pressed',on);document.getElementById(x.dataset.to).classList.toggle('on',on);}
  const m=document.getElementById(b.dataset.to);
  if(focus){m.focus({preventScroll:true});m.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});}
};
for(const b of cites)b.onclick=()=>cite(b,true);
if(cites.length)cite(cites[0],false);

// A topic's points light up the sources they came from.
const points=[...document.querySelectorAll('.points button')];
const light=b=>{for(const x of points)x.setAttribute('aria-pressed',x===b);const on=b.dataset.src.split(' ');for(const li of document.querySelectorAll('.from li'))li.classList.toggle('on',on.includes(li.dataset.id));};
for(const b of points)b.onclick=()=>light(b);
if(points.length)light(points[0]);

// Scrolling sinks what floats above the water. Nothing moves for readers who asked for less motion.
const sky=document.querySelector('.sky');
if(sky&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
  let due=false;
  const sink=()=>{due=false;sky.style.setProperty('--s',Math.min(1,Math.max(0,scrollY/sky.offsetHeight)).toFixed(4));};
  addEventListener('scroll',()=>{if(!due){due=true;requestAnimationFrame(sink);}},{passive:true});sink();
}

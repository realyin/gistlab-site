// On a phone the table shows ReadWhale and one other tool. Without this script all three stay, and the table scrolls sideways.
const table = document.querySelector('.versus'), group = document.querySelector('.choose'), buttons = [...group.querySelectorAll('button')];
const show = (tool) => { table.dataset.tool = tool; for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.tool === tool)); };
const asked = () => buttons.find((b) => b.dataset.tool === location.hash.slice(1))?.dataset.tool;
for (const b of buttons) b.addEventListener('click', () => show(b.dataset.tool));
// The two old pages lead here with the tool's name after the #: choose it, and stop at the heading, not at a cell of the table.
const arrive = () => { const tool = asked(); if (!tool) return; show(tool); document.querySelector('#table').scrollIntoView(); };
addEventListener('hashchange', arrive);
group.hidden = false; show('cubox'); arrive();
// Seven rows show at first; without this script all twelve do.
const rest = document.querySelector('.all-rows'); table.classList.add('short'); rest.hidden = false;
rest.addEventListener('click', () => { table.classList.remove('short'); rest.hidden = true; const row = table.querySelector('.rest th'); row.tabIndex = -1; row.focus({ preventScroll: true }); });

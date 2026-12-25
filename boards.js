const q = document.getElementById('q');
const groups = [...document.querySelectorAll('.group')].map(g => [g, [...g.querySelectorAll('li')].map(li => [li, li.textContent.toLowerCase()])]);
const count = document.getElementById('count');
function update() {
    const s = q.value.trim().toLowerCase();
    let shown = 0;
    for (const [g, items] of groups) {
        let here = 0;
        for (const [li, t] of items) { li.hidden = !t.includes(s); if (!li.hidden) here++; }
        g.hidden = here === 0;
        shown += here;
    }
    count.textContent = `${shown} job ${shown === 1 ? 'board' : 'boards'}`;
    document.getElementById('empty').hidden = shown > 0;
}
q.addEventListener('input', update);
update();

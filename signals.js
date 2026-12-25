const $ = id => document.getElementById(id);
const body = document.querySelector('tbody');
const rows = [...body.rows];
const n = (r, k) => Number(r.dataset[k]);
const hire = { paid: r => n(r, 'paid') > 0, new: r => n(r, 'new') > 0, any: r => n(r, 'open') !== 0 };
const ads = { live: r => r.dataset.ads === '1', quiet: r => r.dataset.ads === '0', any: () => true };

function update() {
    const by = $('sort').value;
    rows.sort((a, b) => (by === 'name' ? 0 : n(b, by) - n(a, by)) || a.dataset.name.localeCompare(b.dataset.name));
    let shown = 0;
    for (const r of rows) {
        r.hidden = !(hire[$('f-hire').value](r) && ads[$('f-ads').value](r));
        if (!r.hidden) shown++;
    }
    body.append(...rows);
    $('count').innerHTML = `<strong>${shown}</strong> ${shown === 1 ? 'company matches' : 'companies match'}`;
    $('empty').hidden = shown > 0;
    document.querySelector('table').hidden = shown === 0;
    $('csv').disabled = shown === 0;
}

$('csv').addEventListener('click', () => {
    const cell = v => {
        let s = String(v ?? '');
        if (/^[=+\-@]/.test(s)) s = "'" + s; // keep spreadsheets from reading it as a formula
        return '"' + s.replace(/"/g, '""') + '"';
    };
    const lines = [['company', 'domain', 'paid_marketing_roles', 'sample_titles', 'open_jobs', 'new_jobs_30_days', 'google_ads_last_seen', 'own_ad_account_found', 'job_board', 'ad_archive']];
    for (const r of rows.filter(r => !r.hidden)) {
        const link = i => r.cells[i].querySelector('a')?.href ?? '';
        const num = k => (n(r, k) < 0 ? '' : n(r, k));
        lines.push([r.querySelector('.co').textContent, r.querySelector('.dom').textContent, n(r, 'paid'),
            [...r.querySelectorAll('.roles li')].map(li => li.textContent).join('; '), num('open'), num('new'), r.dataset.last, r.dataset.own === '1' ? 'yes' : 'no', link(2), link(3)]);
    }
    const url = URL.createObjectURL(new Blob(['\ufeff' + lines.map(l => l.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }));
    Object.assign(document.createElement('a'), { href: url, download: 'companies.csv' }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
});
for (const id of ['f-hire', 'f-ads', 'sort']) $(id).addEventListener('change', update);
update();

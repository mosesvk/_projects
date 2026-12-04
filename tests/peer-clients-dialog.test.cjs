const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const apps = ['07_international', '08_higherEducation', '05_cfhi_comp'];
const source = app => fs.readFileSync(path.join(__dirname, '..', app, 'src', 'Api.js'), 'utf8');
const component = app => '// BEGIN PEER CLIENTS DIALOG' + source(app).split('// BEGIN PEER CLIENTS DIALOG')[1].split('// END PEER CLIENTS DIALOG')[0];
function fixture(app) {
  const elements = {};
  class Element {
    constructor() { this.value = ''; this.textContent = ''; this.children = []; this.hidden = true; this.attributes = {}; }
    replaceChildren() { this.children = []; }
    append(...children) { this.children.push(...children); }
    setAttribute(key, value) { this.attributes[key] = value; }
    closest() { return this; }
    showModal() { this.open = true; }
    close() { this.open = false; }
    focus() {}
  }
  const get = id => elements[id] ||= new Element();
  const events = {};
  let copied;
  const ctx = vm.createContext({window:{uniqueClientsByYear:{
    2020:new Set(['Zulu', 'Alpha', '<School & College>', '\u00c9cole']),
    2021:new Set(['Alpha', 'Beta']),
    2022:new Set(),
    2023:new Set(['Outside range', '=Example'])
  }, suppressedYears:new Set(['2022'])}, Intl, document:{getElementById:get, createElement:()=>new Element(), addEventListener:(event, fn)=>{events[event]=fn;}}, navigator:{clipboard:{writeText:async text=>{copied=text;}}}});
  vm.runInContext(component(app).replace(/\}\)\(\);\s*$/, 'window.testDialog = { open, getView, copy };})();'), ctx);
  ctx.window.testDialog.open();
  return {get, ctx, events, api:ctx.window.testDialog, copied:()=>copied};
}
for (const app of apps) {
  test(app + ': year range, name filtering, sorting and empty years', () => {
    const f = fixture(app);
    f.get('clientsByYearTo').value = '2022';
    assert.equal(f.api.getView().rows.length, 7);
    assert.equal(f.api.getView().rows.some(row => row.year === '2023'), false);
    assert.equal(f.api.getView().counts.find(item => item.year === '2022').count, 0);
    f.get('clientsByYearSort').value = 'name-desc';
    assert.equal(f.api.getView().rows[0].name, 'Zulu');
    f.get('clientsByYearSearch').value = ' ALPHA ';
    assert.deepEqual(Array.from(f.api.getView().rows, row => row.year), ['2020', '2021']);
    f.get('clientsByYearSearch').value = 'no match';
    assert.equal(f.api.getView().rows.length, 0);
    f.get('clientsByYearSearch').value = '';
    f.get('clientsByYearSort').value = 'year-desc';
    assert.equal(f.api.getView().rows[0].year, '2022');
  });
  test(app + ': viewed copy versus full copy, Unicode, and failure feedback', async () => {
    const f = fixture(app);
    f.get('clientsByYearTo').value = '2021';
    f.get('clientsByYearSearch').value = 'alpha';
    await f.api.copy(false);
    assert.equal(f.copied(), 'Year\tOrganization\tChart status\n2020\tAlpha\t\n2021\tAlpha\t');
    await f.api.copy(true);
    assert.match(f.copied(), /2023\tOutside range/);
    assert.match(f.copied(), /\u00c9cole/);
    assert.match(f.copied(), /<School & College>/);
    assert.match(f.copied(), /2023\t'=Example/);
    assert.match(f.copied(), /Below minimum - excluded from charts/);
    f.ctx.navigator.clipboard.writeText=async()=>{throw Error('Denied');};
    await f.api.copy(false);
    assert.match(f.get('clientsByYearStatus').textContent, /Clipboard access was blocked/);
  });
  test(app + ': safe rendered names, range correction and refreshed presentation', () => {
    const f = fixture(app);
    assert.ok(f.get('clientsByYearBody').children.some(tr => tr.children[1]?.textContent === '<School & College>'));
    f.get('clientsByYearFrom').value = '2023';
    f.get('clientsByYearTo').value = '2020';
    f.events.change({target:{id:'clientsByYearFrom'}});
    assert.equal(f.get('clientsByYearTo').value, '2023');
    f.ctx.window.uniqueClientsByYear = {2025:new Set(['New presentation'])};
    f.api.open();
    assert.equal(f.api.getView().rows.length, 1);
    assert.equal(f.api.getView().rows[0].name, 'New presentation');
    f.ctx.window.uniqueClientsByYear = {};
    f.api.open();
    assert.equal(f.api.getView().rows.length, 0);
    assert.equal(f.get('clientsByYearFrom').disabled, true);
  });
}
test('All apps deploy identical dialog markup, styles and behavior', () => {
  const index = apps.map(app => fs.readFileSync(path.join(__dirname, '..', app, 'src', app === '08_higherEducation' ? 'index.html' : 'Index.html'), 'utf8'));
  for (const app of apps.slice(1)) assert.equal(component(apps[0]), component(app));
  const dialog = text => text.match(/<dialog id="clientsByYearModal"[\s\S]*?<\/dialog>/)[0];
  const styles = text => text.match(/<style id="peerClientsDialogStyles">[\s\S]*?<\/style>/)[0];
  for (const html of index.slice(1)) {
    assert.equal(dialog(index[0]), dialog(html));
    assert.equal(styles(index[0]), styles(html));
  }
  assert.equal(/[^\x00-\x7f]/.test(component(apps[0]) + dialog(index[0])), false, 'UI text and SVG icons do not depend on transport encoding');
  for (const html of index) {
    const ids = Array.from(dialog(html).matchAll(/\bid="([^"]+)"/g), match => match[1]);
    assert.equal(new Set(ids).size, ids.length);
  }
});

test('Comprehensive uses its own warehouse fields and preserves existing counts', () => {
  const api = source('05_cfhi_comp');
  const code = api.slice(api.indexOf('function countUniqueClients(records)'), api.indexOf('// BEGIN PEER CLIENTS DIALOG'));
  const modal = {open:true,close(){this.open=false;}};
  const ctx=vm.createContext({window:{selectedClients_Array:new Set(['First Church','Second Church'])}, document:{getElementById:id=>id==='clientsByYearModal'?modal:{textContent:''}}, getSelectedYearsFromLocalStorage:()=>['2020','2021','2022'],createToastWarning:()=>{},console:{log(){},error(){},table(){}}});
  vm.runInContext(code,ctx);
  const record=(name,year)=>({querySelector:field=>({textContent:({'client___merged_client_name':name,'s52_formatted_year':year})[field] || ''})});
  ctx.countUniqueClients([record(' First Church ','2020'),record('First Church','2020'),record('Second Church','2021'),record('Unselected','2021')]);
  assert.equal(modal.open,false);
  assert.deepEqual(Array.from(ctx.window.uniqueClientsByYear['2020']),['First Church']);
  assert.deepEqual(Array.from(ctx.window.uniqueClientsByYear['2021']),['Second Church']);
  assert.equal(ctx.window.uniqueClientsByYear['2022'].length,0);
  assert.equal(ctx.window.uniqueClientsPerYearMap['2020'],1);
  assert.equal(ctx.window.uniqueClientSize,2);
  assert.equal(ctx.window.uniqueClientsByYear,ctx.window.uniqueClientsNamesPerYearMap);
  ctx.resetPeerClientsDialog(['2023']);
  assert.deepEqual(Object.keys(ctx.window.uniqueClientsByYear),['2023']);
  assert.equal(ctx.window.uniqueClientsByYear['2023'].length,0);
});

/* 表示設定（PC・プロジェクター用）：幅、板書スペース、文字サイズ。言語や進み具合とは別に保存する。 */
(() => {
  const KEY = 'ds-stats-view';
  const D = { wide: false, side: 'none', size: 35, color: 'white', zoom: 100 };
  let v = { ...D };
  try { v = { ...D, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} };

  const board = document.createElement('div'); board.id = 'board'; document.body.appendChild(board);
  const apply = () => {
    const b = document.body.classList;
    b.toggle('v-wide', v.wide);
    b.toggle('v-left', v.side === 'left'); b.toggle('v-right', v.side === 'right');
    b.toggle('v-black', v.color === 'black');
    document.documentElement.style.setProperty('--bw', v.size + 'vw');
    document.documentElement.style.setProperty('--zoom', v.zoom / 100);
    panel.querySelectorAll('[data-k]').forEach(btn => btn.classList.toggle('on', String(v[btn.dataset.k]) === btn.dataset.v));
    panel.querySelector('#vz').textContent = v.zoom + '%';
    panel.querySelector('#vs').value = v.size;
    panel.querySelector('.v-size').style.display = v.side === 'none' ? 'none' : '';
  };

  const btn = document.createElement('button'); btn.className = 'vbtn'; btn.type = 'button'; btn.title = '表示設定'; btn.textContent = '🖥️';
  const panel = document.createElement('div'); panel.className = 'vpanel'; panel.hidden = true;
  const opt = (k, val, label, title) => `<button type="button" data-k="${k}" data-v="${val}" title="${title}">${label}</button>`;
  panel.innerHTML = `
    <div class="vrow"><span>幅</span>${opt('wide', 'false', '標準', '読みやすい幅')}${opt('wide', 'true', 'ワイド', '画面の幅に合わせる')}</div>
    <div class="vrow"><span>板書</span>${opt('side', 'none', 'なし', '板書スペースなし')}${opt('side', 'left', '◧ 左', '左に空白')}${opt('side', 'right', '右 ◨', '右に空白')}</div>
    <div class="vrow v-size"><span>広さ</span><input id="vs" type="range" min="15" max="60" step="5">
      ${opt('color', 'white', '白', '空白を白く（投影したまま書く）')}${opt('color', 'black', '黒', '空白を黒く（投影の光を当てない）')}</div>
    <div class="vrow"><span>文字</span><button type="button" data-z="-10">A−</button><b id="vz"></b><button type="button" data-z="10">A＋</button></div>
    <div class="vrow"><span></span><button type="button" data-reset>元に戻す</button></div>`;
  const top = document.querySelector('.top');
  const holder = document.createElement('div'); holder.className = 'vhold'; holder.append(btn, panel); top.appendChild(holder);

  btn.onclick = () => { panel.hidden = !panel.hidden; };
  document.addEventListener('click', e => { if (!holder.contains(e.target)) panel.hidden = true; });
  panel.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.k) { const k = t.dataset.k; v[k] = k === 'wide' ? t.dataset.v === 'true' : t.dataset.v; }
    else if (t.dataset.z) v.zoom = Math.min(200, Math.max(80, v.zoom + +t.dataset.z));
    else if ('reset' in t.dataset) v = { ...D };
    save(); apply(); window.dispatchEvent(new Event('resize'));
  });
  panel.querySelector('#vs').oninput = e => { v.size = +e.target.value; save(); apply(); };
  apply();
})();

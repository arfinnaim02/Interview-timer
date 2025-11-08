// v4
(function () {
  function pad(n){ return n.toString().padStart(2,'0'); }

  // tiny beep without external file
  function beep(ms=350, freq=880){
    try{
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type='sine'; o.frequency.value=freq; o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(0.001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.4, ctx.currentTime + 0.02);
      o.start();
      setTimeout(()=>{ g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.02); o.stop(); ctx.close(); }, ms);
    } catch(e){}
  }

  // ---- Checklist logic ----
  const CHECKBOX_IDS = ['chk-internet','chk-resume','chk-gear','chk-stories'];
  const STORAGE_KEY = 'interview_checklist_v1';

  function loadChecklist(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    }catch(e){ return {}; }
  }
  function saveChecklist(state){
    try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }catch(e){}
  }
  function updateChecklistUI(){
    const leftCount = document.getElementById('leftCount');
    const allSet = document.getElementById('allSet');
    const warn = document.getElementById('warn');
    const remaining = CHECKBOX_IDS.filter(id => !document.getElementById(id).checked).length;

    if (leftCount) leftCount.textContent = remaining === 0 ? '(All done)' : `(${remaining} left)`;
    if (allSet)   allSet.style.display = remaining === 0 ? 'block' : 'none';
    if (warn)     warn.classList.remove('show');

    // Enable/disable Join button
    const btn = document.getElementById('joinBtn');
    if (btn) btn.setAttribute('aria-disabled', remaining === 0 ? 'false' : 'true');
  }
  function initChecklist(){
    const state = loadChecklist();
    // apply saved state
    CHECKBOX_IDS.forEach(id=>{
      const el = document.getElementById(id);
      if (!el) return;
      if (state[id] === true) el.checked = true;
      el.addEventListener('change', ()=>{
        const s = loadChecklist();
        s[id] = el.checked;
        saveChecklist(s);
        updateChecklistUI();
      });
    });
    updateChecklistUI();

    // Gate the Join button until checklist complete
    const btn = document.getElementById('joinBtn');
    if (btn){
      btn.addEventListener('click', (e)=>{
        const remaining = CHECKBOX_IDS.filter(id => !document.getElementById(id).checked).length;
        if (remaining > 0){
          e.preventDefault();
          const warn = document.getElementById('warn');
          warn.classList.add('show');
          document.getElementById('checklistCard').scrollIntoView({behavior:'smooth', block:'center'});
          beep(250, 600);
        }
      });
    }
  }

  // ---- Countdown logic ----
  function initCountdown(){
    const root = document.getElementById('cd');
    if (!root) return;

    const target = new Date(root.getAttribute('data-target'));
    const D = document.getElementById('d');
    const H = document.getElementById('h');
    const M = document.getElementById('m');
    const S = document.getElementById('s');
    const grid = document.getElementById('cd-grid');
    const done = document.getElementById('done');
    const joinBtn = document.getElementById('joinBtn');
    const progress = document.getElementById('progressBar');

    const startTime = Date.now();
    grid.hidden = false;

    function pulseJoin(diff){
      const imminent = diff > 0 && diff <= 5 * 60 * 1000; // last 5 mins
      if (joinBtn) joinBtn.classList.toggle('pulse', imminent);
    }
    function setTitle(d,h,m,s){
      document.title = (d>0 ? `${d}d ` : '') + `${pad(h)}:${pad(m)}:${pad(s)} · Interview Countdown`;
    }

    function tick(){
      const diff = target.getTime() - Date.now();
      pulseJoin(diff);

      if (diff <= 0) {
        clearInterval(t);
        grid.hidden = true;
        done.hidden = false;
        if (joinBtn) joinBtn.textContent = 'Join now';
        document.title = 'Interview time — Join now!';
        beep();
        return;
      }

      const sec = Math.floor(diff / 1000);
      const d = Math.floor(sec / 86400);
      const h = Math.floor((sec % 86400) / 3600);
      const m = Math.floor((sec % 3600) / 60);
      const s = sec % 60;

      D.textContent = d; H.textContent = pad(h); M.textContent = pad(m); S.textContent = pad(s);
      setTitle(d,h,m,s);

      if (progress){
        const total = target.getTime() - startTime;
        const elapsed = total - diff;
        const pct = Math.max(0, Math.min(100, (elapsed / total) * 100));
        progress.style.width = pct + "%";
      }
    }

    tick();
    const t = setInterval(tick, 1000);
  }

  // init
  document.addEventListener('DOMContentLoaded', ()=>{
    initChecklist();
    initCountdown();
  });
})();

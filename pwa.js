(() => {
  const release = '2.0.1-beta.1';
  let promptEvent;
  const standalone = () => navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  function buttons() {
    document.querySelectorAll('[data-fv-install]').forEach(b => {
      b.hidden = !promptEvent || standalone();
    });
  }
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    promptEvent = e;
    buttons();
  });
  window.addEventListener('appinstalled', () => { promptEvent = null; buttons(); });
  document.addEventListener('click', async e => {
    if (!e.target.closest('[data-fv-install]') || !promptEvent) return;
    const ask = promptEvent;
    promptEvent = null;
    buttons();
    try { await ask.prompt(); await ask.userChoice; } catch { /* Instalação cancelada */ }
  });
  document.addEventListener('DOMContentLoaded', () => {
    const offline = document.createElement('dialog');
    offline.id = 'fv-offline';
    offline.setAttribute('aria-labelledby','fv-off-title');
    offline.innerHTML = '<h2 id="fv-off-title">Sem conexão</h2><p>Lançamentos pausados. Não há envio automático. Ao voltar, confira se a última operação foi salva antes de repetir.</p><button type="button" class="btn primary">Verificar conexão</button>';
    offline.oncancel = e => e.preventDefault();
    const update = document.createElement('aside');
    update.id = 'fv-update';
    update.hidden = true;
    update.setAttribute('role','status');
    update.innerHTML = 'Nova versão disponível. Salve seu trabalho antes de atualizar. <button type="button" class="btn">Atualizar</button>';
    update.querySelector('button').onclick = () => {
      if (navigator.onLine && confirm('Recarregar agora? Alterações não salvas serão perdidas.')) location.reload();
    };
    document.body.append(offline,update);
    function pause() { if (!offline.open) offline.showModal(); }
    async function resume() {
      if (!navigator.onLine) return pause();
      try {
        const r = await fetch('./manifest.webmanifest',{cache:'no-store',credentials:'omit'});
        if (r.ok && (await r.json()).display === 'standalone' && navigator.onLine) offline.close();
      } catch { pause(); }
    }
    offline.querySelector('button').onclick = resume;
    window.addEventListener('offline',pause);
    window.addEventListener('online', () => {
      for (const ms of [500, 2000, 5000]) {
        setTimeout(() => { if (offline.open && navigator.onLine) resume(); }, ms);
      }
    });
    if (!navigator.onLine) pause();
    buttons();
    new MutationObserver(buttons).observe(document.querySelector('#app') || document.body,{childList:true,subtree:true});
    if (!('serviceWorker' in navigator)) return;
    const sw = navigator.serviceWorker;
    const check = () => sw.controller?.postMessage('version');
    sw.addEventListener('controllerchange',check);
    sw.addEventListener('message',e => {
      if (e.source === sw.controller && e.data?.release) update.hidden = e.data.release === release;
    });
    sw.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(reg => {
      check();
      let last = Date.now();
      const refresh = () => {
        if (!document.hidden && navigator.onLine && Date.now()-last > 60000) {
          last = Date.now();
          reg.update().catch(()=>{});
        }
      };
      document.addEventListener('visibilitychange',refresh);
      setInterval(refresh, 15*60*1000);
    }).catch(()=>console.warn('Instalação indisponível neste navegador.'));
  });
})();

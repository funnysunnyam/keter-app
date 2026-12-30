// העמוד הזה רק פותח את המערכת ומאפשר להתקין אותה. אין בו נתונים, סיסמאות או קוד של המערכת.
(function () {
  'use strict';
  const SYSTEM = 'https://script.google.com/macros/s/AKfycbzrhWEo8Y4WgIrlY9vv-8ykouYpaKZUjqnvLS0LyFDldigMR8UOOasXQL3up0c-y4UP/exec';
  const $ = id => document.getElementById(id);
  const mem = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };

  // העמוד לא נפתח בתוך אתר אחר
  if (window.top !== window) { $('msg').textContent = 'המערכת נפתחת רק מהכתובת הרשמית שלה.'; return; }

  /* המערכת */
  const frame = document.createElement('iframe');
  frame.src = SYSTEM; frame.title = 'כתר השיער'; frame.allow = 'clipboard-write'; $('direct').href = SYSTEM;
  let ready = false;
  addEventListener('message', e => {
    if (e.data !== 'keter-ready' || !/^https:\/\/([a-z0-9-]+\.)*(googleusercontent|google)\.com$/.test(e.origin)) return;
    ready = true; $('splash').hidden = true; e.source.postMessage('keter-ok', e.origin);
  });
  $('app').append(frame);
  setTimeout(() => { if (!ready) { $('msg').textContent = navigator.onLine ? 'הטעינה לוקחת יותר מהרגיל.' : 'אין חיבור לאינטרנט. המערכת תיפתח כשהחיבור יחזור.'; $('direct').hidden = !navigator.onLine; } }, 15000);
  addEventListener('online', () => { if (!ready) location.reload(); });

  /* התקנה */
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
  const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  // דפדפן פנימי של אפליקציה אחרת, למשל קורא PDF. אי אפשר להתקין ממנו. לא כל דפדפן פנימי מזדהה, ולכן יש הסבר גם בהוראות הרגילות
  const inApp = (android && /; wv\)|\bFB(AN|AV)|Instagram/.test(ua)) || (ios && !/Safari\//.test(ua) && !installed());
  const HERE = location.origin + location.pathname;
  let native = null;
  const hide = () => { $('install').hidden = true; };
  // ההצעה מופיעה פעם ביום למי שלא התקין. מי שסימן "אל תציג לי שוב" לא יראה אותה יותר בדפדפן הזה
  const today = () => new Date().toLocaleDateString('en-CA');
  const later = () => { mem.set('keter-closed', today()); if ($('never').checked) mem.set('keter-never', '1'); };
  const offer = () => { if (inApp || installed() || mem.get('keter-installed') || mem.get('keter-never') || mem.get('keter-closed') === today()) return; $('install').hidden = false; };
  // בכרום ובאדג' הדפדפן מודיע שאפשר להתקין, ואז הכפתור פותח את חלון ההתקנה שלו
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); native = e; mem.set('keter-installed', ''); if (inApp) return; ['how', 'open', 'copy', 'url'].forEach(i => { $(i).hidden = true; }); $('yes').hidden = false; offer(); });
  addEventListener('appinstalled', () => { mem.set('keter-installed', '1'); hide(); });
  $('no').onclick = () => { later(); hide(); };
  $('yes').onclick = async () => {
    if (native) { const p = native; native = null; p.prompt(); const c = await p.userChoice; if (c.outcome !== 'accepted') later(); hide(); return; }
    // באייפון, ובדפדפנים בלי חלון התקנה, מציגים איך עושים את זה
    const steps = ios ? ['לוחצים על כפתור השיתוף של הדפדפן: ריבוע עם חץ למעלה.', 'גוללים ובוחרים "הוספה למסך הבית".', 'לוחצים "הוספה".', 'האפשרות לא מופיעה? מעתיקים את הקישור ופותחים אותו ב-Safari.']
      : android ? ['פותחים את תפריט הדפדפן: שלוש נקודות.', 'בוחרים "התקנת האפליקציה" או "הוספה למסך הבית", ומאשרים.', 'האפשרות לא מופיעה? לוחצים כאן "פתיחה ב-Chrome", או מעתיקים את הקישור ומדביקים אותו ב-Chrome.']
      : ['פותחים את העמוד ב-Chrome או ב-Edge.', 'לוחצים על סמל ההתקנה בקצה שורת הכתובת, או בוחרים "התקנה" בתפריט הדפדפן.', 'מאשרים.'];
    showSteps(steps); $('no').textContent = 'סגירה';
  };
  function showSteps(steps) {
    $('how').replaceChildren(...steps.map(t => Object.assign(document.createElement('li'), { textContent: t })));
    $('how').hidden = false; $('yes').hidden = true; $('copy').hidden = false; $('open').hidden = !android;
  }
  // באנדרואיד הקישור הזה מבקש מהמכשיר לפתוח את העמוד ב-Chrome עצמו
  $('open').href = 'intent://' + location.host + location.pathname + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(HERE) + ';end';
  $('copy').onclick = async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(HERE); ok = true; } catch (e) {}
    if (!ok) { $('url').value = HERE; $('url').hidden = false; $('url').focus(); $('url').select(); try { ok = document.execCommand('copy'); } catch (e) {} }
    $('copy').textContent = ok ? 'הקישור הועתק' : 'סמנו את הכתובת והעתיקו';
    if (ok) $('url').hidden = true;
  };
  if (inApp && !mem.get('keter-never')) {
    $('it').textContent = 'כדי להתקין, פתחו בדפדפן'; $('is').textContent = 'העמוד נפתח בתוך אפליקציה אחרת, ומכאן אי אפשר להתקין.'; $('no').textContent = 'המשך כאן';
    showSteps(android ? ['לוחצים "פתיחה ב-Chrome".', 'לא נפתח? מעתיקים את הקישור ומדביקים אותו ב-Chrome.'] : ['לוחצים "העתקת הקישור".', 'פותחים את Safari ומדביקים בשורת הכתובת.', 'ההסבר להתקנה יופיע שם.']);
    setTimeout(() => { $('install').hidden = false; }, 1200);
  }
  setTimeout(offer, 3500);

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();

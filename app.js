// העמוד הזה רק פותח את המערכת ומאפשר להתקין אותה. אין בו נתונים, סיסמאות או קוד של המערכת.
(function () {
  'use strict';
  const SYSTEM = 'https://script.google.com/macros/s/AKfycbzrhWEo8Y4WgIrlY9vv-8ykouYpaKZUjqnvLS0LyFDldigMR8UOOasXQL3up0c-y4UP/exec';
  const LATER_DAYS = 7;   // אחרי "לא עכשיו" ההצעה חוזרת כעבור שבוע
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
  let native = null;
  const hide = () => { $('install').hidden = true; };
  const offer = () => { if (installed() || mem.get('keter-installed') || Date.now() < Number(mem.get('keter-later') || 0)) return; $('install').hidden = false; };
  // בכרום ובאדג' הדפדפן מודיע שאפשר להתקין, ואז הכפתור פותח את חלון ההתקנה שלו
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); native = e; mem.set('keter-installed', ''); $('how').hidden = true; $('yes').hidden = false; offer(); });
  addEventListener('appinstalled', () => { mem.set('keter-installed', '1'); hide(); });
  $('no').onclick = () => { mem.set('keter-later', Date.now() + LATER_DAYS * 864e5); hide(); };
  $('yes').onclick = async () => {
    if (native) { const p = native; native = null; p.prompt(); const c = await p.userChoice; if (c.outcome !== 'accepted') mem.set('keter-later', Date.now() + LATER_DAYS * 864e5); hide(); return; }
    // באייפון, ובדפדפנים בלי חלון התקנה, מציגים איך עושים את זה
    const steps = ios ? ['לוחצים על כפתור השיתוף של הדפדפן: ריבוע עם חץ למעלה.', 'גוללים ובוחרים "הוספה למסך הבית".', 'לוחצים "הוספה".']
      : android ? ['פותחים את תפריט הדפדפן: שלוש נקודות.', 'בוחרים "התקנת האפליקציה" או "הוספה למסך הבית".', 'מאשרים.']
      : ['פותחים את העמוד ב-Chrome או ב-Edge.', 'לוחצים על סמל ההתקנה בקצה שורת הכתובת, או בוחרים "התקנה" בתפריט הדפדפן.', 'מאשרים.'];
    $('how').replaceChildren(...steps.map(t => Object.assign(document.createElement('li'), { textContent: t }))); $('how').hidden = false; $('yes').hidden = true; $('no').textContent = 'סגירה';
  };
  setTimeout(offer, 3500);

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();

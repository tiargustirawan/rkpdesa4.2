// ===== GANTI dengan konfigurasi dari Firebase Console =====
const FB_CONFIG = { apiKey: 'AIzaSyCcTqpRgvS8gWEoCmGI8bBOBg-jO6k6Y94', projectId: 'webapprkp-desa', messagingSenderId: '792437718136', appId: '1:792437718136:web:4437417ce59235831d418d' };
const VAPID_KEY = 'BMFxwaoms8ulpIyeFatzGjjp2Va16m_6VDnlFFUM-GOOIs88fmKoPvK4EJVFTMFb3VVWoFdHWEiTgIku73NTrhY';

(() => {
  if (VAPID_KEY === 'BMFxwaoms8ulpIyeFatzGjjp2Va16m_6VDnlFFUM-GOOIs88fmKoPvK4EJVFTMFb3VVWoFdHWEiTgIku73NTrhY') return; // Firebase belum dikonfigurasi: fitur notifikasi dimatikan
  if (!('Notification' in window) || !('serviceWorker' in navigator)) return;
  const sesi = () => { try { return JSON.parse(sessionStorage.rkp || 'null'); } catch (e) { return null; } };
  const kirim = b => fetch(API, { method: 'POST', body: JSON.stringify(b) }).then(r => r.json());
  const tombol = document.createElement('button');
  tombol.type = 'button';
  tombol.textContent = '🔔 Aktifkan notifikasi';
  tombol.style.cssText = 'position:fixed;left:12px;bottom:calc(90px + env(safe-area-inset-bottom,0px));z-index:80;padding:10px 14px;border-radius:999px;border:0;background:#1e2a78;color:#fff;font:700 12px sans-serif;box-shadow:0 4px 14px #0004;display:none';
  document.body.appendChild(tombol);
  let terdaftar = '', sibuk = false;

  async function daftar() {
    const s = sesi(); if (!s || sibuk) return;
    sibuk = true;
    try {
      const base = 'https://www.gstatic.com/firebasejs/10.12.2/';
      const [{ initializeApp, getApps, getApp }, { getMessaging, getToken }] = await Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-messaging.js')]);
      const app = getApps().length ? getApp() : initializeApp(FB_CONFIG);
      const token = await getToken(getMessaging(app), { vapidKey: VAPID_KEY, serviceWorkerRegistration: await navigator.serviceWorker.ready });
      const r = await kirim({ action: 'notifToken', u: s.u, p: s.p, token });
      if (!r.ok) throw Error(r.msg);
      localStorage.fcm = token; terdaftar = s.u;
    } catch (e) { console.error('Notifikasi:', e); terdaftar = s.u; }
    sibuk = false;
  }
  tombol.onclick = async () => { if (await Notification.requestPermission() === 'granted') daftar(); };
  setInterval(() => {
    const s = sesi();
    tombol.style.display = s && Notification.permission === 'default' ? 'block' : 'none';
    if (!s) terdaftar = '';
    else if (Notification.permission === 'granted' && terdaftar !== s.u) daftar();
  }, 2000);
  // Dipanggil saat logout agar HP ini berhenti menerima notifikasi akun tersebut.
  window.notifKeluar = (u, p) => { const token = localStorage.fcm; if (token) kirim({ action: 'notifToken', u, p, token, hapus: true }).catch(() => {}); localStorage.removeItem('fcm'); };
})();

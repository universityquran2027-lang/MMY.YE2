const { app, BrowserWindow, protocol, net, Menu, shell, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

// بروتوكول app:// يُعامل كسياق آمن (Secure Context): يدعم التشفير وlocalStorage وIndexedDB وWebAuthn
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } }
]);

const WWW = path.join(__dirname, '..', 'www');
let win;

function createWindow() {
  win = new BrowserWindow({
    width: 1366, height: 860, minWidth: 900, minHeight: 600,
    title: 'MMY.YE',
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    backgroundColor: '#060A07',
    autoHideMenuBar: true,
    show: false,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, preload: path.join(__dirname, 'preload.js') }
  });
  Menu.setApplicationMenu(null);
  // لا تُعرض النافذة إلا بعد جاهزية المحتوى (بدون وميض شاشة فارغة)
  win.once('ready-to-show', () => win.show());
  // قبل الإغلاق: اطلب من الصفحة كتابة آخر نسخة (بحد أقصى 6 ثوانٍ حتى لا يعلق الإغلاق)
  let closing = false;
  win.on('close', (e) => {
    if (closing || !ab.enabled || !ab.folder) return;
    e.preventDefault(); closing = true;
    const flush = win.webContents.executeJavaScript('window.MMYAutoBackup ? window.MMYAutoBackup.flush() : null').catch(() => null);
    Promise.race([flush, new Promise((r) => setTimeout(r, 6000))]).finally(() => { try { win.destroy(); } catch (_) {} });
  });
  win.loadURL('app://mmy/index.html');
  // الروابط الخارجية تُفتح في المتصفح وليس داخل البرنامج
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://')) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); } });
}

// حفظ ملف (نسخة احتياطية / أرشيف) بنافذة «حفظ باسم» — يمكن اختيار أي قرص أو فلاشة خارجية
ipcMain.handle('mmy:save-file', async (event, { name, data }) => {
  const url = (event.senderFrame && event.senderFrame.url) || '';
  if (!url.startsWith('app://')) throw new Error('غير مسموح');
  const safe = String(name).replace(/[\\/:*?"<>|]/g, '_');
  const ext = path.extname(safe).replace('.', '');
  const r = await dialog.showSaveDialog(win, {
    title: 'حفظ الملف',
    defaultPath: path.join(app.getPath('documents'), safe),
    filters: ext ? [{ name: ext.toUpperCase(), extensions: [ext] }, { name: 'All', extensions: ['*'] }] : undefined
  });
  if (r.canceled || !r.filePath) return { saved: false };
  await fs.promises.writeFile(r.filePath, Buffer.from(data));
  return { saved: true, path: r.filePath };
});

// ===== التقارير (v1.6.7): طباعة / PDF متجه / فتح في المتصفح الخارجي =====
function assertFromApp(event){
  const url = (event.senderFrame && event.senderFrame.url) || '';
  if (!url.startsWith('app://')) throw new Error('غير مسموح');
}
function tempReportFile(html, name) {
  const dir = path.join(app.getPath('temp'), 'mmy-reports');
  fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, String(name).replace(/[^A-Za-z0-9._-]/g, '_'));
  fs.writeFileSync(f, html, 'utf8');
  return f;
}
async function hiddenReportWindow(html) {
  if (typeof html !== 'string' || !html || html.length > 20 * 1024 * 1024) throw new Error('محتوى غير صالح');
  const file = tempReportFile(html, 'print-' + Date.now() + '.html');
  const w = new BrowserWindow({ show: false, webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, javascript: false } });
  w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  w.webContents.on('will-navigate', (e) => e.preventDefault());
  await w.loadFile(file);
  return { w, file };
}
function cleanup(h) { try { if (!h.w.isDestroyed()) h.w.destroy(); } catch (_) {} try { fs.unlinkSync(h.file); } catch (_) {} }

// PDF حقيقي (نص قابل للتحديد) ثم «حفظ باسم» لاختيار أي قرص/فلاشة
ipcMain.handle('mmy:report-save-pdf', async (event, { name, html }) => {
  assertFromApp(event);
  const h = await hiddenReportWindow(html);
  try {
    const buf = await h.w.webContents.printToPDF({ printBackground: true, preferCSSPageSize: true, pageSize: 'A4' });
    const safe = String(name || 'report.pdf').replace(/[\\/:*?"<>|]/g, '_');
    const r = await dialog.showSaveDialog(win, { title: 'حفظ التقرير PDF', defaultPath: path.join(app.getPath('documents'), safe), filters: [{ name: 'PDF', extensions: ['pdf'] }] });
    if (r.canceled || !r.filePath) return { saved: false, canceled: true };
    await fs.promises.writeFile(r.filePath, buf);
    return { saved: true, path: r.filePath };
  } finally { cleanup(h); }
});

// نافذة الطباعة الأصلية للنظام
ipcMain.handle('mmy:report-print', async (event, { html }) => {
  assertFromApp(event);
  const h = await hiddenReportWindow(html);
  return await new Promise((resolve) => {
    h.w.webContents.print({ silent: false, printBackground: true }, (success, reason) => {
      cleanup(h);
      if (success) resolve({ ok: true });
      else if (/cancel/i.test(String(reason || ''))) resolve({ ok: false, canceled: true });
      else resolve({ ok: false, error: String(reason || '') });
    });
  });
});

// فتح التقرير في المتصفح الافتراضي (للعرض والطباعة والتصدير من هناك)
ipcMain.handle('mmy:report-open-external', async (event, { name, html }) => {
  assertFromApp(event);
  if (typeof html !== 'string' || !html || html.length > 20 * 1024 * 1024) throw new Error('محتوى غير صالح');
  const file = tempReportFile(html, String(name || 'report.html').replace(/\.html?$/i, '') + '.html');
  const err = await shell.openPath(file);
  return err ? { ok: false, error: err } : { ok: true, path: file };
});

// ===== النسخ الاحتياطي التلقائي المستمر (v1.6.8) =====
// المجلد يُختار من نافذة النظام فقط ويُحفظ هنا (في مجلد بيانات البرنامج) وليس في الصفحة.
const AB_DIR = 'MMY-Backups';
const AB_KEEP_LITE = 48, AB_KEEP_FULL = 7, AB_HISTORY_MS = 30 * 60 * 1000;
const ab = { folder: '', enabled: false, lastLite: null, lastFull: null, lastError: '', lastHistory: 0 };
const abCfg = () => path.join(app.getPath('userData'), 'auto-backup.json');
function abLoad() { try { const c = JSON.parse(fs.readFileSync(abCfg(), 'utf8')); ab.folder = String(c.folder || ''); ab.enabled = !!c.enabled; ab.lastLite = c.lastLite || null; ab.lastFull = c.lastFull || null; } catch (_) {} }
function abSave() { try { fs.writeFileSync(abCfg(), JSON.stringify({ folder: ab.folder, enabled: ab.enabled, lastLite: ab.lastLite, lastFull: ab.lastFull })); } catch (_) {} }
const abDir = () => path.join(ab.folder, AB_DIR);
const pad = (n) => String(n).padStart(2, '0');
function abStamp(d = new Date()) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function abStampTime(d = new Date()) { return abStamp(d) + '_' + pad(d.getHours()) + '-' + pad(d.getMinutes()); }
async function abAtomic(file, buf) { const tmp = file + '.tmp'; await fs.promises.writeFile(tmp, buf); await fs.promises.rename(tmp, file); }
async function abRotate(prefix, ext, keep) {
  const files = (await fs.promises.readdir(abDir())).filter((f) => f.startsWith(prefix) && f.endsWith(ext)).sort();
  for (const f of files.slice(0, Math.max(0, files.length - keep))) { try { await fs.promises.unlink(path.join(abDir(), f)); } catch (_) {} }
}
function abStatus() {
  let reachable = false;
  try { reachable = !!ab.folder && fs.statSync(ab.folder).isDirectory(); } catch (_) {}
  return { supported: true, folder: ab.folder, dir: ab.folder ? abDir() : '', enabled: ab.enabled, reachable, lastLite: ab.lastLite, lastFull: ab.lastFull, lastError: ab.lastError, keepLite: AB_KEEP_LITE, keepFull: AB_KEEP_FULL };
}
ipcMain.handle('mmy:ab-status', (event) => { assertFromApp(event); return abStatus(); });
ipcMain.handle('mmy:ab-choose', async (event) => {
  assertFromApp(event);
  const r = await dialog.showOpenDialog(win, { title: 'اختر القرص أو المجلد لحفظ النسخ الاحتياطية', properties: ['openDirectory', 'createDirectory'], defaultPath: ab.folder || app.getPath('documents') });
  if (r.canceled || !r.filePaths[0]) return { ok: false, canceled: true, status: abStatus() };
  const prev = ab.folder; ab.folder = r.filePaths[0];
  try {
    await fs.promises.mkdir(abDir(), { recursive: true });
    const t = path.join(abDir(), '.write-test'); await fs.promises.writeFile(t, 'ok'); await fs.promises.unlink(t);
    ab.enabled = true; ab.lastError = ''; abSave();
    return { ok: true, status: abStatus() };
  } catch (e) { ab.folder = prev; return { ok: false, error: 'لا يمكن الكتابة في هذا المكان: ' + (e && e.message || e), status: abStatus() }; }
});
ipcMain.handle('mmy:ab-enable', (event, { enabled }) => { assertFromApp(event); ab.enabled = !!enabled && !!ab.folder; abSave(); return abStatus(); });
ipcMain.handle('mmy:ab-open', async (event) => { assertFromApp(event); if (!ab.folder) return { ok: false }; try { await fs.promises.mkdir(abDir(), { recursive: true }); } catch (_) {} const err = await shell.openPath(abDir()); return { ok: !err, error: err }; });
ipcMain.handle('mmy:ab-write', async (event, { kind, data }) => {
  assertFromApp(event);
  if (!ab.enabled || !ab.folder) return { ok: false, error: 'النسخ التلقائي غير مفعّل' };
  if (kind !== 'lite' && kind !== 'full') throw new Error('نوع غير صالح');
  const buf = Buffer.from(data);
  if (!buf.length) throw new Error('لا توجد بيانات');
  try {
    if (!fs.statSync(ab.folder).isDirectory()) throw new Error('المجلد غير موجود');
    await fs.promises.mkdir(abDir(), { recursive: true });
    const now = new Date();
    if (kind === 'lite') {
      await abAtomic(path.join(abDir(), 'MMY-latest.json'), buf);
      if (Date.now() - ab.lastHistory >= AB_HISTORY_MS) { await abAtomic(path.join(abDir(), 'lite-' + abStampTime(now) + '.json'), buf); ab.lastHistory = Date.now(); await abRotate('lite-', '.json', AB_KEEP_LITE); }
      ab.lastLite = now.toISOString();
    } else {
      await abAtomic(path.join(abDir(), 'full-' + abStamp(now) + '.zip'), buf);
      await abRotate('full-', '.zip', AB_KEEP_FULL);
      ab.lastFull = now.toISOString();
    }
    ab.lastError = ''; abSave();
    return { ok: true, status: abStatus() };
  } catch (e) {
    ab.lastError = 'تعذر الكتابة في «' + ab.folder + '» (هل القرص متصل؟): ' + (e && e.message || e);
    return { ok: false, error: ab.lastError, status: abStatus() };
  }
});
abLoad();

app.whenReady().then(() => {
  protocol.handle('app', (req) => {
    const u = new URL(req.url);
    let rel = decodeURIComponent(u.pathname);
    if (rel === '/' || rel === '') rel = '/index.html';
    const file = path.normalize(path.join(WWW, rel));
    if (!file.startsWith(WWW)) return new Response('Forbidden', { status: 403 });
    return net.fetch(pathToFileURL(file).toString());
  });
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

// نسخة واحدة فقط من البرنامج
if (!app.requestSingleInstanceLock()) app.quit();
else app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

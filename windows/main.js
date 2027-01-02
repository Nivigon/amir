// Amir als programma voor Windows: een venster met het spel erin, geladen vanaf app://amir (notities/windows.md).
'use strict';
const { app, BrowserWindow, Menu, ipcMain, net, protocol, session, shell } = require('electron');
const fs = require('fs'), path = require('path');
const { Opslag } = require('./opslag.js');

const SITE = 'https://amir.esthaan.workers.dev/';     // hier staan de updates
const THUIS = 'app://amir/';
const MAG = ['fullscreen', 'keyboardLock', 'pointerLock', 'clipboard-sanitized-write'];
const test = process.env.AMIR_TEST ? JSON.parse(process.env.AMIR_TEST) : {};   // tools/windows_test.js: { site, pak, map }

if (test.map) app.setPath('userData', test.map);
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('force_high_performance_gpu');      // een laptop met twee videokaarten: de snelle

let venster = null;
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (venster){ if (venster.isMinimized()) venster.restore(); venster.focus(); } });
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(begin);
}

function begin(){
  Menu.setApplicationMenu(null);                       // geen menubalk, en dus ook geen Ctrl+R of Ctrl+W midden in een potje
  const opslag = new Opslag(test.pak || path.join(process.resourcesPath, 'spel'), app.getPath('userData'), test.site === undefined ? SITE : test.site, (u, o) => net.fetch(u, o));
  opslag.ruimOp();
  if (process.env.AMIR_TEST) global.opslag = opslag;
  const s = session.defaultSession;
  const eerst = fs.readFileSync(path.join(__dirname, 'begin.html'));
  s.protocol.handle('app', v => new URL(v.url).pathname === '/begin.html' ? new Response(eerst, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }) : opslag.antwoord(v));
  s.setPermissionRequestHandler((w, recht, ok) => ok(MAG.includes(recht)));
  s.setPermissionCheckHandler((w, recht) => MAG.includes(recht));

  const eigen = e => e.senderFrame && e.senderFrame.url.startsWith(THUIS);
  const bij = (naam, doe) => ipcMain.handle(naam, (e, ...a) => { if (!eigen(e)) throw new Error('nee'); return doe(e, ...a); });
  bij('kijk', () => opslag.kijk());
  const deel = e => (d, totaal) => { if (!e.sender.isDestroyed()) e.sender.send('deel', d, totaal); };
  bij('haal', e => opslag.haalNieuw(deel(e)));
  bij('begin', async e => { await opslag.begin(deel(e)); venster.loadURL(THUIS + 'index.html'); });   // de eerste start (begin.html)
  bij('herstart', () => { app.relaunch(); app.quit(); });
  bij('sluit', () => app.quit());

  venster = new BrowserWindow({
    width: 1280, height: 720, minWidth: 800, minHeight: 450, show: false, backgroundColor: '#2e211d', title: 'Amir: Sun and Bone',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false,
      spellcheck: false, backgroundThrottling: false,                     // Co-op: de host denkt voor iedereen, ook als hij even naar een ander venster gaat
      devTools: !!process.env.AMIR_TEST }
  });
  venster.maximize(); venster.show();
  venster.on('page-title-updated', e => e.preventDefault());
  venster.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(THUIS)) e.preventDefault(); });
  venster.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  venster.webContents.on('render-process-gone', (e, d) => { if (d.reason !== 'clean-exit' && !test.map) venster.reload(); });
  venster.loadURL(THUIS + (opslag.genoeg() ? 'index.html' : 'begin.html'));
}

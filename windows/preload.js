// De brug tussen het spel en het programma: bijwerken, opnieuw starten en afsluiten. Meer kan de pagina niet.
'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('amirApp', {
  kijk: () => ipcRenderer.invoke('kijk'),             // { nieuw, bytes }
  haal: voortgang => {
    const hoor = (_, deel) => voortgang(deel);
    ipcRenderer.on('deel', hoor);
    return ipcRenderer.invoke('haal').finally(() => ipcRenderer.removeListener('deel', hoor));
  },
  herstart: () => ipcRenderer.invoke('herstart'),
  sluit: () => ipcRenderer.invoke('sluit')
});

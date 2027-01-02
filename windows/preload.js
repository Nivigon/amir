// De brug tussen het spel en het programma: bijwerken, opnieuw starten en afsluiten. Meer kan de pagina niet.
'use strict';
const { contextBridge, ipcRenderer } = require('electron');
function met(wat, voortgang){                          // voortgang(deel van 0 tot 1, bytes in totaal)
  const hoor = (_, deel, totaal) => voortgang(deel, totaal);
  ipcRenderer.on('deel', hoor);
  return ipcRenderer.invoke(wat).finally(() => ipcRenderer.removeListener('deel', hoor));
}
contextBridge.exposeInMainWorld('amirApp', {
  kijk: () => ipcRenderer.invoke('kijk'),             // { nieuw, bytes }
  haal: voortgang => met('haal', voortgang),
  begin: voortgang => met('begin', voortgang),        // de eerste start: het spel zelf ophalen (begin.html)
  herstart: () => ipcRenderer.invoke('herstart'),
  sluit: () => ipcRenderer.invoke('sluit')
});

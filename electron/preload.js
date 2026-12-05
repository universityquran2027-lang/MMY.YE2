const { contextBridge, ipcRenderer } = require('electron');

// واجهة محدودة جداً للصفحة: حفظ ملف في مكان يختاره المستخدم (قرص / فلاشة)
contextBridge.exposeInMainWorld('mmyDesktop', {
  saveFile: (name, data) => ipcRenderer.invoke('mmy:save-file', { name: String(name || 'file'), data }),
  saveReportPdf: (name, html) => ipcRenderer.invoke('mmy:report-save-pdf', { name: String(name || 'report.pdf'), html: String(html || '') }),
  autoBackup: {
    status: () => ipcRenderer.invoke('mmy:ab-status'),
    choose: () => ipcRenderer.invoke('mmy:ab-choose'),
    enable: (enabled) => ipcRenderer.invoke('mmy:ab-enable', { enabled: !!enabled }),
    openFolder: () => ipcRenderer.invoke('mmy:ab-open'),
    write: (kind, data) => ipcRenderer.invoke('mmy:ab-write', { kind: String(kind), data })
  },
  printReport: (html) => ipcRenderer.invoke('mmy:report-print', { html: String(html || '') }),
  openReportExternal: (name, html) => ipcRenderer.invoke('mmy:report-open-external', { name: String(name || 'report.html'), html: String(html || '') })
});

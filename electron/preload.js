const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  readDir: (dirPath) => ipcRenderer.invoke('fs:read-dir', dirPath),
  readFile: (filePath) => ipcRenderer.invoke('fs:read-file', filePath),
  writeFile: (filePath, content) => ipcRenderer.invoke('fs:write-file', filePath, content),
  createFile: (dirPath, name, type) => ipcRenderer.invoke('fs:create-file', dirPath, name, type),
  rename: (oldPath, newName) => ipcRenderer.invoke('fs:rename', oldPath, newName),
  delete: (targetPath) => ipcRenderer.invoke('fs:delete', targetPath),
  move: (sourcePath, targetDir) => ipcRenderer.invoke('fs:move', sourcePath, targetDir),
  getNotesDir: () => ipcRenderer.invoke('fs:get-notes-dir'),
  confirmDialog: (message, detail) => ipcRenderer.invoke('dialog:confirm', message, detail),
  getPlatform: () => ipcRenderer.invoke('app:get-platform'),
  onShortcut: (channel, callback) => {
    const validChannels = [
      'shortcut:new-note',
      'shortcut:new-folder',
      'shortcut:save',
      'shortcut:rename',
      'shortcut:delete',
      'shortcut:search',
      'shortcut:toggle-theme',
      'shortcut:format-bold',
      'shortcut:format-italic'
    ]
    if (validChannels.includes(channel)) {
      ipcRenderer.on(channel, callback)
      return () => ipcRenderer.removeListener(channel, callback)
    }
  }
})

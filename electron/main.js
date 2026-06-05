const { app, BrowserWindow, ipcMain, Menu, dialog, shell } = require('electron')
const path = require('path')
const fs = require('fs')
const os = require('os')

let mainWindow = null

const getNotesDir = () => {
  const notesDir = path.join(app.getPath('documents'), 'NoteMaster')
  if (!fs.existsSync(notesDir)) {
    fs.mkdirSync(notesDir, { recursive: true })
  }
  return notesDir
}

const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 600,
    titleBarStyle: 'hiddenInset',
    frame: process.platform !== 'darwin',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  })

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

const createMenu = () => {
  const template = [
    {
      label: app.name,
      submenu: [
        { role: 'about', label: '关于 NoteMaster' },
        { type: 'separator' },
        {
          label: '偏好设置',
          accelerator: 'CmdOrCtrl+,',
          click: () => {
            mainWindow.webContents.send('open-settings')
          }
        },
        { type: 'separator' },
        { role: 'hide', label: '隐藏 NoteMaster' },
        { role: 'hideOthers', label: '隐藏其他' },
        { role: 'unhide', label: '显示全部' },
        { type: 'separator' },
        { role: 'quit', label: '退出 NoteMaster' }
      ]
    },
    {
      label: '文件',
      submenu: [
        {
          label: '新建笔记',
          accelerator: 'CmdOrCtrl+N',
          click: () => {
            mainWindow.webContents.send('shortcut:new-note')
          }
        },
        {
          label: '新建文件夹',
          accelerator: 'CmdOrCtrl+Shift+N',
          click: () => {
            mainWindow.webContents.send('shortcut:new-folder')
          }
        },
        { type: 'separator' },
        {
          label: '保存',
          accelerator: 'CmdOrCtrl+S',
          click: () => {
            mainWindow.webContents.send('shortcut:save')
          }
        },
        { type: 'separator' },
        {
          label: '重命名',
          accelerator: 'CmdOrCtrl+R',
          click: () => {
            mainWindow.webContents.send('shortcut:rename')
          }
        },
        {
          label: '删除',
          accelerator: 'CmdOrCtrl+Delete',
          click: () => {
            mainWindow.webContents.send('shortcut:delete')
          }
        }
      ]
    },
    {
      label: '编辑',
      submenu: [
        { role: 'undo', label: '撤销' },
        { role: 'redo', label: '重做' },
        { type: 'separator' },
        { role: 'cut', label: '剪切' },
        { role: 'copy', label: '复制' },
        { role: 'paste', label: '粘贴' },
        { role: 'selectAll', label: '全选' },
        { type: 'separator' },
        {
          label: '加粗',
          accelerator: 'CmdOrCtrl+B',
          click: () => {
            mainWindow.webContents.send('shortcut:format-bold')
          }
        },
        {
          label: '斜体',
          accelerator: 'CmdOrCtrl+I',
          click: () => {
            mainWindow.webContents.send('shortcut:format-italic')
          }
        }
      ]
    },
    {
      label: '搜索',
      submenu: [
        {
          label: '搜索笔记',
          accelerator: 'CmdOrCtrl+F',
          click: () => {
            mainWindow.webContents.send('shortcut:search')
          }
        }
      ]
    },
    {
      label: '视图',
      submenu: [
        {
          label: '切换主题',
          accelerator: 'CmdOrCtrl+Shift+L',
          click: () => {
            mainWindow.webContents.send('shortcut:toggle-theme')
          }
        },
        { type: 'separator' },
        { role: 'reload', label: '重新加载' },
        { role: 'toggleDevTools', label: '开发者工具' },
        { type: 'separator' },
        { role: 'resetZoom', label: '实际大小' },
        { role: 'zoomIn', label: '放大' },
        { role: 'zoomOut', label: '缩小' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: '全屏' }
      ]
    },
    {
      label: '窗口',
      submenu: [
        { role: 'minimize', label: '最小化' },
        { role: 'close', label: '关闭' },
        { role: 'zoom', label: '缩放' },
        { type: 'separator' },
        { role: 'front', label: '前置所有窗口' }
      ]
    },
    {
      label: '帮助',
      submenu: [
        {
          label: '快捷键',
          click: () => {
            mainWindow.webContents.send('show-shortcuts')
          }
        },
        { type: 'separator' },
        {
          label: '打开笔记目录',
          click: () => {
            shell.openPath(getNotesDir())
          }
        }
      ]
    }
  ]

  const menu = Menu.buildFromTemplate(template)
  Menu.setApplicationMenu(menu)
}

app.whenReady().then(() => {
  createWindow()
  createMenu()
  getNotesDir()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

ipcMain.handle('fs:read-dir', async (_, dirPath) => {
  const targetPath = dirPath || getNotesDir()
  try {
    const items = fs.readdirSync(targetPath, { withFileTypes: true })
    return items.map(item => ({
      name: item.name,
      isDirectory: item.isDirectory(),
      path: path.join(targetPath, item.name),
      size: item.isDirectory() ? 0 : fs.statSync(path.join(targetPath, item.name)).size,
      mtime: fs.statSync(path.join(targetPath, item.name)).mtime
    })).sort((a, b) => {
      if (a.isDirectory && !b.isDirectory) return -1
      if (!a.isDirectory && b.isDirectory) return 1
      return b.mtime - a.mtime
    })
  } catch (error) {
    return []
  }
})

ipcMain.handle('fs:read-file', async (_, filePath) => {
  try {
    const content = fs.readFileSync(filePath, 'utf-8')
    const stat = fs.statSync(filePath)
    return {
      content,
      mtime: stat.mtime,
      size: stat.size
    }
  } catch (error) {
    return { content: '', mtime: new Date(), size: 0 }
  }
})

ipcMain.handle('fs:write-file', async (_, filePath, content) => {
  try {
    const dir = path.dirname(filePath)
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
    fs.writeFileSync(filePath, content, 'utf-8')
    return { success: true }
  } catch (error) {
    return { success: false, error: error.message }
  }
})

ipcMain.handle('fs:create-file', async (_, dirPath, name, type) => {
  try {
    let targetPath
    if (type === 'file') {
      const fileName = name.endsWith('.md') || name.endsWith('.txt') ? name : `${name}.md`
      targetPath = path.join(dirPath || getNotesDir(), fileName)
      if (!fs.existsSync(targetPath)) {
        fs.writeFileSync(targetPath, '', 'utf-8')
      }
    } else {
      targetPath = path.join(dirPath || getNotesDir(), name)
      if (!fs.existsSync(targetPath)) {
        fs.mkdirSync(targetPath, { recursive: true })
      }
    }
    return { success: true, path: targetPath }
  } catch (error) {
    return { success: false, error: error.message }
  }
})

ipcMain.handle('fs:rename', async (_, oldPath, newName) => {
  try {
    const dir = path.dirname(oldPath)
    const ext = path.extname(oldPath)
    let newPath
    if (fs.statSync(oldPath).isDirectory()) {
      newPath = path.join(dir, newName)
    } else {
      const baseName = newName.endsWith(ext) ? newName : `${newName}${ext}`
      newPath = path.join(dir, baseName)
    }
    fs.renameSync(oldPath, newPath)
    return { success: true, path: newPath }
  } catch (error) {
    return { success: false, error: error.message }
  }
})

ipcMain.handle('fs:delete', async (_, targetPath) => {
  try {
    const stat = fs.statSync(targetPath)
    if (stat.isDirectory()) {
      const deleteDirRecursive = (dirPath) => {
        if (fs.existsSync(dirPath)) {
          fs.readdirSync(dirPath).forEach(file => {
            const curPath = path.join(dirPath, file)
            if (fs.lstatSync(curPath).isDirectory()) {
              deleteDirRecursive(curPath)
            } else {
              fs.unlinkSync(curPath)
            }
          })
          fs.rmdirSync(dirPath)
        }
      }
      deleteDirRecursive(targetPath)
    } else {
      fs.unlinkSync(targetPath)
    }
    return { success: true }
  } catch (error) {
    return { success: false, error: error.message }
  }
})

ipcMain.handle('fs:move', async (_, sourcePath, targetDir) => {
  try {
    const fileName = path.basename(sourcePath)
    const destPath = path.join(targetDir, fileName)
    fs.renameSync(sourcePath, destPath)
    return { success: true, path: destPath }
  } catch (error) {
    return { success: false, error: error.message }
  }
})

ipcMain.handle('fs:get-notes-dir', async () => {
  return getNotesDir()
})

ipcMain.handle('dialog:confirm', async (_, message, detail) => {
  const result = await dialog.showMessageBox(mainWindow, {
    type: 'warning',
    buttons: ['取消', '确定'],
    defaultId: 1,
    title: '确认操作',
    message,
    detail
  })
  return result.response === 1
})

ipcMain.handle('app:get-platform', async () => {
  return process.platform
})

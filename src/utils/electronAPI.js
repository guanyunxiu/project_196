const mockNotes = [
  {
    name: '欢迎使用 NoteMaster.md',
    isDirectory: false,
    path: '/mock/welcome.md',
    size: 512,
    mtime: new Date()
  },
  {
    name: '我的笔记',
    isDirectory: true,
    path: '/mock/notes',
    size: 0,
    mtime: new Date()
  }
]

const mockFileContents = {
  '/mock/welcome.md': `# 欢迎使用 NoteMaster 🎉

这是一个功能强大的本地记事本工具。

## 主要功能

- **本地纯文本笔记** - 支持 .md 和 .txt 格式
- **文件夹管理** - 轻松组织你的笔记
- **Markdown 支持** - 支持基础富文本格式
- **暗黑模式** - 保护你的眼睛
- **快速搜索** - 秒级搜索所有笔记
- **自动保存** - 再也不用担心丢失内容

## 快捷键

| 功能 | 快捷键 |
|------|--------|
| 新建笔记 | Ctrl/Cmd + N |
| 保存 | Ctrl/Cmd + S |
| 搜索 | Ctrl/Cmd + F |
| 切换主题 | Ctrl/Cmd + Shift + L |
| 加粗 | Ctrl/Cmd + B |
| 斜体 | Ctrl/Cmd + I |

开始编写你的第一篇笔记吧！ 🚀
`
}

let mockStorage = {}

const mockAPI = {
  getNotesDir: async () => '/mock',
  getPlatform: async () => navigator.platform.toLowerCase().includes('mac') ? 'darwin' : 'win32',
  readDir: async (dirPath) => {
    if (dirPath === '/mock/notes') {
      return [
        {
          name: '工作笔记.md',
          isDirectory: false,
          path: '/mock/notes/work.md',
          size: 256,
          mtime: new Date()
        }
      ]
    }
    return mockNotes
  },
  readFile: async (filePath) => {
    if (mockFileContents[filePath]) {
      return {
        content: mockFileContents[filePath],
        mtime: new Date(),
        size: mockFileContents[filePath].length
      }
    }
    if (mockStorage[filePath]) {
      return mockStorage[filePath]
    }
    return { content: '', mtime: new Date(), size: 0 }
  },
  writeFile: async (filePath, content) => {
    mockStorage[filePath] = {
      content,
      mtime: new Date(),
      size: content.length
    }
    return { success: true }
  },
  createFile: async (dirPath, name, type) => {
    const newPath = `${dirPath}/${name}${type === 'file' ? '.md' : ''}`
    if (type === 'file') {
      mockStorage[newPath] = { content: '', mtime: new Date(), size: 0 }
      mockNotes.push({
        name: name + '.md',
        isDirectory: false,
        path: newPath,
        size: 0,
        mtime: new Date()
      })
    } else {
      mockNotes.push({
        name,
        isDirectory: true,
        path: newPath,
        size: 0,
        mtime: new Date()
      })
    }
    return { success: true, path: newPath }
  },
  rename: async (oldPath, newName) => {
    const item = mockNotes.find(n => n.path === oldPath)
    if (item) {
      const ext = item.name.match(/\.(md|txt)$/)?.[0] || ''
      item.name = item.isDirectory ? newName : newName + ext
      item.path = item.path.replace(/[^/]+$/, item.name)
    }
    return { success: true, path: item?.path || oldPath }
  },
  delete: async (targetPath) => {
    const index = mockNotes.findIndex(n => n.path === targetPath)
    if (index > -1) {
      mockNotes.splice(index, 1)
    }
    delete mockStorage[targetPath]
    return { success: true }
  },
  move: async (sourcePath, targetDir) => {
    const item = mockNotes.find(n => n.path === sourcePath)
    if (item) {
      const fileName = item.name
      item.path = `${targetDir}/${fileName}`
    }
    return { success: true, path: item?.path || sourcePath }
  },
  confirmDialog: async (message) => {
    return window.confirm(message)
  },
  onShortcut: () => {}
}

const getAPI = () => {
  if (typeof window !== 'undefined' && window.electronAPI) {
    return window.electronAPI
  }
  return mockAPI
}

export const electronAPI = {
  getNotesDir: (...args) => getAPI().getNotesDir(...args),
  getPlatform: (...args) => getAPI().getPlatform(...args),
  readDir: (...args) => getAPI().readDir(...args),
  readFile: (...args) => getAPI().readFile(...args),
  writeFile: (...args) => getAPI().writeFile(...args),
  createFile: (...args) => getAPI().createFile(...args),
  rename: (...args) => getAPI().rename(...args),
  delete: (...args) => getAPI().delete(...args),
  move: (...args) => getAPI().move(...args),
  confirmDialog: (...args) => getAPI().confirmDialog(...args),
  onShortcut: (...args) => getAPI().onShortcut(...args)
}

export default electronAPI

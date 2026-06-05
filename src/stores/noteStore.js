import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import electronAPI from '../utils/electronAPI'

export const useNoteStore = defineStore('note', () => {
  const fileTree = ref([])
  const currentFile = ref(null)
  const currentContent = ref('')
  const originalContent = ref('')
  const currentPath = ref('')
  const notesDir = ref('')
  const expandedFolders = ref(new Set())
  const searchQuery = ref('')
  const searchResults = ref([])
  const isSaving = ref(false)
  const lastSaved = ref(null)
  const theme = ref(localStorage.getItem('theme') || 'light')
  const showPreview = ref(true)
  const platform = ref('darwin')
  const contextMenuFile = ref(null)

  const isModified = computed(() => currentContent.value !== originalContent.value)
  const fileName = computed(() => {
    if (!currentFile.value) return ''
    const name = currentFile.value.name
    return name.replace(/\.(md|txt)$/, '')
  })

  const toggleTheme = () => {
    theme.value = theme.value === 'light' ? 'dark' : 'light'
    localStorage.setItem('theme', theme.value)
    applyTheme()
  }

  const applyTheme = () => {
    document.body.className = theme.value === 'dark' ? 'dark-theme' : 'light-theme'
  }

  const init = async () => {
    applyTheme()
    notesDir.value = await electronAPI.getNotesDir()
    platform.value = await electronAPI.getPlatform()
    await loadFileTree()
  }

  const loadFileTree = async (dirPath) => {
    const items = await electronAPI.readDir(dirPath || notesDir.value)
    if (!dirPath) {
      fileTree.value = items
    }
    return items
  }

  const loadFile = async (file) => {
    if (file.isDirectory) {
      if (expandedFolders.value.has(file.path)) {
        expandedFolders.value.delete(file.path)
      } else {
        expandedFolders.value.add(file.path)
      }
      return
    }

    if (isModified.value && currentFile.value) {
      const confirmed = await electronAPI.confirmDialog(
        '保存更改？',
        '当前笔记有未保存的更改，是否保存？'
      )
      if (confirmed) {
        await saveFile()
      }
    }

    const result = await electronAPI.readFile(file.path)
    currentFile.value = file
    currentPath.value = file.path
    currentContent.value = result.content
    originalContent.value = result.content
    lastSaved.value = new Date(result.mtime)
    searchQuery.value = ''
    searchResults.value = []
  }

  const saveFile = async () => {
    if (!currentFile.value || !isModified.value) return

    isSaving.value = true
    const result = await electronAPI.writeFile(currentPath.value, currentContent.value)

    if (result.success) {
      originalContent.value = currentContent.value
      lastSaved.value = new Date()
      isSaving.value = false
      await loadFileTree()
    } else {
      isSaving.value = false
      throw new Error(result.error)
    }
  }

  const autoSave = async () => {
    if (isModified.value && currentFile.value) {
      await saveFile()
    }
  }

  const createFile = async (name, type, dirPath) => {
    const result = await electronAPI.createFile(dirPath || notesDir.value, name, type)
    if (result.success) {
      await loadFileTree()
      if (type === 'file') {
        const items = await loadFileTree(dirPath || notesDir.value)
        const newFile = items.find(item => item.path === result.path)
        if (newFile) {
          await loadFile(newFile)
        }
      }
    }
    return result
  }

  const renameFile = async (oldPath, newName) => {
    const result = await electronAPI.rename(oldPath, newName)
    if (result.success) {
      if (currentPath.value === oldPath) {
        currentPath.value = result.path
        if (currentFile.value) {
          currentFile.value.path = result.path
          currentFile.value.name = newName + (currentFile.value.name.match(/\.(md|txt)$/)?.[0] || '')
        }
      }
      await loadFileTree()
    }
    return result
  }

  const deleteFile = async (targetPath) => {
    const confirmed = await electronAPI.confirmDialog(
      '确认删除？',
      '此操作无法撤销，确定要删除吗？'
    )
    if (!confirmed) return { success: false }

    const result = await electronAPI.delete(targetPath)
    if (result.success) {
      if (currentPath.value === targetPath) {
        currentFile.value = null
        currentContent.value = ''
        originalContent.value = ''
        currentPath.value = ''
      }
      await loadFileTree()
    }
    return result
  }

  const moveFile = async (sourcePath, targetDir) => {
    const result = await electronAPI.move(sourcePath, targetDir)
    if (result.success) {
      if (currentPath.value === sourcePath) {
        currentPath.value = result.path
        if (currentFile.value) {
          currentFile.value.path = result.path
        }
      }
      await loadFileTree()
    }
    return result
  }

  const searchNotes = async (query) => {
    searchQuery.value = query
    if (!query.trim()) {
      searchResults.value = []
      return []
    }

    const allNotes = []
    const scanDirectory = async (dirPath) => {
      const items = await electronAPI.readDir(dirPath)
      for (const item of items) {
        if (item.isDirectory) {
          await scanDirectory(item.path)
        } else if (item.name.match(/\.(md|txt)$/)) {
          const content = await electronAPI.readFile(item.path)
          allNotes.push({
            ...item,
            content: content.content
          })
        }
      }
    }

    await scanDirectory(notesDir.value)

    const Fuse = (await import('fuse.js')).default
    const fuse = new Fuse(allNotes, {
      keys: ['name', 'content'],
      threshold: 0.4,
      includeMatches: true,
      minMatchCharLength: 1
    })

    searchResults.value = fuse.search(query).map(result => result.item)
    return searchResults.value
  }

  const clearCurrent = () => {
    currentFile.value = null
    currentContent.value = ''
    originalContent.value = ''
    currentPath.value = ''
    searchQuery.value = ''
    searchResults.value = []
  }

  return {
    fileTree,
    currentFile,
    currentContent,
    originalContent,
    currentPath,
    notesDir,
    expandedFolders,
    searchQuery,
    searchResults,
    isSaving,
    lastSaved,
    theme,
    showPreview,
    platform,
    contextMenuFile,
    isModified,
    fileName,
    init,
    loadFileTree,
    loadFile,
    saveFile,
    autoSave,
    createFile,
    renameFile,
    deleteFile,
    moveFile,
    searchNotes,
    toggleTheme,
    clearCurrent
  }
})

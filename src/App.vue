<template>
  <div class="app-container" :class="{ 'dark-theme': store.theme === 'dark', 'light-theme': store.theme === 'light' }">
    <Sidebar />
    <EditorArea />
    <RenameModal v-if="renameModalVisible" />
    <NewItemModal v-if="newItemModalVisible" />
    <ShortcutsModal v-if="shortcutsModalVisible" />
    <SearchResults v-if="store.searchQuery" />
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { message } from 'ant-design-vue'
import { useNoteStore } from './stores/noteStore'
import electronAPI from './utils/electronAPI'
import Sidebar from './components/Sidebar.vue'
import EditorArea from './components/EditorArea.vue'
import RenameModal from './components/RenameModal.vue'
import NewItemModal from './components/NewItemModal.vue'
import ShortcutsModal from './components/ShortcutsModal.vue'
import SearchResults from './components/SearchResults.vue'

const store = useNoteStore()
const renameModalVisible = ref(false)
const newItemModalVisible = ref(false)
const newItemType = ref('file')
const newItemParentDir = ref('')
const shortcutsModalVisible = ref(false)
let autoSaveTimer = null

const openRenameModal = () => {
  if (store.currentFile) {
    renameModalVisible.value = true
  }
}

const openNewItemModal = (type, parentDir) => {
  newItemType.value = type
  newItemParentDir.value = parentDir || store.notesDir
  newItemModalVisible.value = true
}

const setupShortcuts = () => {
  const unsubscribers = []

  unsubscribers.push(
    electronAPI.onShortcut('shortcut:new-note', () => {
      openNewItemModal('file')
    })
  )

  unsubscribers.push(
    electronAPI.onShortcut('shortcut:new-folder', () => {
      openNewItemModal('folder')
    })
  )

  unsubscribers.push(
    electronAPI.onShortcut('shortcut:save', async () => {
      try {
        await store.saveFile()
        message.success('保存成功')
      } catch (error) {
        message.error('保存失败: ' + error.message)
      }
    })
  )

  unsubscribers.push(
    electronAPI.onShortcut('shortcut:rename', () => {
      openRenameModal()
    })
  )

  unsubscribers.push(
    electronAPI.onShortcut('shortcut:delete', async () => {
      if (store.currentFile) {
        const result = await store.deleteFile(store.currentPath)
        if (result.success) {
          message.success('删除成功')
        }
      }
    })
  )

  unsubscribers.push(
    electronAPI.onShortcut('shortcut:search', () => {
      const searchInput = document.querySelector('.sidebar-search input')
      if (searchInput) {
        searchInput.focus()
      }
    })
  )

  unsubscribers.push(
    electronAPI.onShortcut('shortcut:toggle-theme', () => {
      store.toggleTheme()
    })
  )

  unsubscribers.push(
    electronAPI.onShortcut('shortcut:format-bold', () => {
      formatText('bold')
    })
  )

  unsubscribers.push(
    electronAPI.onShortcut('shortcut:format-italic', () => {
      formatText('italic')
    })
  )

  return unsubscribers
}

const formatText = (type) => {
  const textarea = document.querySelector('.editor-textarea')
  if (!textarea) return

  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const selectedText = store.currentContent.substring(start, end)
  let prefix = ''
  let suffix = ''

  switch (type) {
    case 'bold':
      prefix = '**'
      suffix = '**'
      break
    case 'italic':
      prefix = '*'
      suffix = '*'
      break
  }

  const newText = prefix + (selectedText || '文本') + suffix
  store.currentContent = store.currentContent.substring(0, start) + newText + store.currentContent.substring(end)

  nextTick(() => {
    textarea.focus()
    textarea.setSelectionRange(start + prefix.length, end + prefix.length)
  })
}

onMounted(async () => {
  await store.init()

  if (electronAPI) {
    setupShortcuts()
  }

  autoSaveTimer = setInterval(() => {
    store.autoSave()
  }, 5000)
})

onBeforeUnmount(() => {
  if (autoSaveTimer) {
    clearInterval(autoSaveTimer)
  }
})

watch(() => store.currentContent, async () => {
  if (autoSaveTimer) {
    clearInterval(autoSaveTimer)
  }
  autoSaveTimer = setInterval(() => {
    store.autoSave()
  }, 5000)
})

defineExpose({
  openRenameModal,
  openNewItemModal,
  formatText
})

provide('openRenameModal', openRenameModal)
provide('openNewItemModal', openNewItemModal)
provide('formatText', formatText)
provide('renameModalVisible', renameModalVisible)
provide('newItemModalVisible', newItemModalVisible)
provide('newItemType', newItemType)
provide('newItemParentDir', newItemParentDir)
provide('shortcutsModalVisible', shortcutsModalVisible)
</script>

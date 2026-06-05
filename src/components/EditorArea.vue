<template>
  <div class="editor-area">
    <div class="editor-header" v-if="store.currentFile">
      <div class="editor-title">
        <span style="color: var(--text-secondary)">📄</span>
        <input
          class="editor-title-input"
          :value="store.fileName"
          @blur="handleTitleBlur"
          @keyup.enter="handleTitleBlur"
        />
        <span v-if="store.isModified" style="color: #faad14; font-size: 12px;">●</span>
      </div>
      <div class="editor-actions">
        <a-button type="text" size="small" @click="store.showPreview = !store.showPreview">
          {{ store.showPreview ? '👁️‍🗨️' : '👁️' }}
        </a-button>
        <a-button type="text" size="small" @click="handleSave">
          💾
        </a-button>
      </div>
    </div>

    <div class="editor-toolbar" v-if="store.currentFile">
      <button class="toolbar-btn" title="一级标题" @click="insertHeading(1)">
        <strong>H1</strong>
      </button>
      <button class="toolbar-btn" title="二级标题" @click="insertHeading(2)">
        <strong>H2</strong>
      </button>
      <button class="toolbar-btn" title="三级标题" @click="insertHeading(3)">
        <strong>H3</strong>
      </button>
      <div class="toolbar-divider"></div>
      <button class="toolbar-btn" title="加粗 (Ctrl+B)" @click="formatText('bold')">
        <strong>B</strong>
      </button>
      <button class="toolbar-btn" title="斜体 (Ctrl+I)" @click="formatText('italic')">
        <em>I</em>
      </button>
      <div class="toolbar-divider"></div>
      <button class="toolbar-btn" title="无序列表" @click="insertList('ul')">
        •
      </button>
      <button class="toolbar-btn" title="有序列表" @click="insertList('ol')">
        1.
      </button>
      <div class="toolbar-divider"></div>
      <button class="toolbar-btn" title="链接" @click="insertLink">
        🔗
      </button>
      <button class="toolbar-btn" title="代码" @click="insertCode">
        <code>&lt;/&gt;</code>
      </button>
      <button class="toolbar-btn" title="引用" @click="insertQuote">
        ❝
      </button>
    </div>

    <div class="editor-content">
      <div v-if="store.currentFile" class="editor-input">
        <textarea
          ref="textareaRef"
          class="editor-textarea"
          v-model="store.currentContent"
          placeholder="开始编写你的笔记..."
          spellcheck="false"
        ></textarea>
      </div>

      <div v-if="store.currentFile && store.showPreview" class="editor-preview">
        <div class="preview-content" v-html="renderedContent"></div>
      </div>

      <div v-if="!store.currentFile" class="empty-state">
        <div class="empty-state-icon">📝</div>
        <div class="empty-state-text">选择一个笔记开始编辑</div>
        <div class="empty-state-text" style="font-size: 12px; opacity: 0.7;">
          或使用 Ctrl+N 新建笔记
        </div>
      </div>
    </div>

    <div class="editor-status" v-if="store.currentFile">
      <div class="save-status">
        <template v-if="store.isSaving">
          ⏳ 保存中...
        </template>
        <template v-else-if="store.isModified">
          ✏️ 未保存
        </template>
        <template v-else>
          <span style="color: #52c41a;">✅</span> 已保存
        </template>
      </div>
      <div>
        {{ wordCount }} 字 · {{ store.currentFile.size }} 字节
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick } from 'vue'
import { useNoteStore } from '../stores/noteStore'
import { message } from 'ant-design-vue'
import { marked } from 'marked'
import hljs from 'highlight.js'

const store = useNoteStore()
const textareaRef = ref(null)
const formatText = inject('formatText')

const wordCount = computed(() => {
  return store.currentContent.replace(/\s/g, '').length
})

const renderedContent = computed(() => {
  marked.setOptions({
    highlight: function(code, lang) {
      if (lang && hljs.getLanguage(lang)) {
        try {
          return hljs.highlight(code, { language: lang }).value
        } catch (e) {}
      }
      return code
    },
    breaks: true,
    gfm: true
  })
  return marked(store.currentContent)
})

const handleSave = async () => {
  try {
    await store.saveFile()
    message.success('保存成功')
  } catch (error) {
    message.error('保存失败: ' + error.message)
  }
}

const handleTitleBlur = async (e) => {
  const newName = e.target.value.trim()
  if (newName && newName !== store.fileName) {
    const result = await store.renameFile(store.currentPath, newName)
    if (result.success) {
      message.success('重命名成功')
    } else {
      message.error('重命名失败')
      e.target.value = store.fileName
    }
  } else {
    e.target.value = store.fileName
  }
}

const insertHeading = (level) => {
  const textarea = textareaRef.value
  if (!textarea) return

  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const lines = store.currentContent.split('\n')
  let lineIndex = 0
  let charCount = 0

  for (let i = 0; i < lines.length; i++) {
    const lineLength = lines[i].length + 1
    if (start < charCount + lineLength) {
      lineIndex = i
      break
    }
    charCount += lineLength
  }

  const prefix = '#'.repeat(level) + ' '
  const currentLine = lines[lineIndex]
  const hasHeading = /^#+\s/.test(currentLine)

  if (hasHeading) {
    lines[lineIndex] = currentLine.replace(/^#+\s/, prefix)
  } else {
    lines[lineIndex] = prefix + currentLine
  }

  store.currentContent = lines.join('\n')

  nextTick(() => {
    textarea.focus()
  })
}

const insertList = (type) => {
  const textarea = textareaRef.value
  if (!textarea) return

  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const selectedText = store.currentContent.substring(start, end)
  const prefix = type === 'ul' ? '- ' : '1. '
  const newText = prefix + (selectedText || '列表项')

  store.currentContent = store.currentContent.substring(0, start) + newText + store.currentContent.substring(end)

  nextTick(() => {
    textarea.focus()
    textarea.setSelectionRange(start + prefix.length, start + prefix.length + (selectedText || '列表项').length)
  })
}

const insertLink = () => {
  const textarea = textareaRef.value
  if (!textarea) return

  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const selectedText = store.currentContent.substring(start, end)
  const newText = '[' + (selectedText || '链接文本') + '](url)'

  store.currentContent = store.currentContent.substring(0, start) + newText + store.currentContent.substring(end)

  nextTick(() => {
    textarea.focus()
    const urlStart = start + newText.indexOf('(') + 1
    const urlEnd = start + newText.indexOf(')')
    textarea.setSelectionRange(urlStart, urlEnd)
  })
}

const insertCode = () => {
  const textarea = textareaRef.value
  if (!textarea) return

  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const selectedText = store.currentContent.substring(start, end)
  const newText = '`' + (selectedText || 'code') + '`'

  store.currentContent = store.currentContent.substring(0, start) + newText + store.currentContent.substring(end)

  nextTick(() => {
    textarea.focus()
    textarea.setSelectionRange(start + 1, end + 1)
  })
}

const insertQuote = () => {
  const textarea = textareaRef.value
  if (!textarea) return

  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const lines = store.currentContent.split('\n')
  let lineIndex = 0
  let charCount = 0

  for (let i = 0; i < lines.length; i++) {
    const lineLength = lines[i].length + 1
    if (start < charCount + lineLength) {
      lineIndex = i
      break
    }
    charCount += lineLength
  }

  const currentLine = lines[lineIndex]
  const hasQuote = /^>\s/.test(currentLine)

  if (hasQuote) {
    lines[lineIndex] = currentLine.replace(/^>\s/, '')
  } else {
    lines[lineIndex] = '> ' + currentLine
  }

  store.currentContent = lines.join('\n')

  nextTick(() => {
    textarea.focus()
  })
}
</script>

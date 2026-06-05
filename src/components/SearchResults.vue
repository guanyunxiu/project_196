<template>
  <div
    v-if="store.searchResults.length > 0"
    style="position: fixed; top: 60px; left: 280px; right: 0; bottom: 0; background: var(--bg-primary); z-index: 100; overflow-y: auto;"
  >
    <div style="padding: 24px;">
      <h2 style="margin-bottom: 16px; color: var(--text-primary);">
        搜索结果: "{{ store.searchQuery }}" ({{ store.searchResults.length }})
      </h2>
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <div
          v-for="item in store.searchResults"
          :key="item.path"
          @click="handleClick(item)"
          style="padding: 16px; background: var(--bg-secondary); border-radius: 8px; cursor: pointer; border: 1px solid var(--border-light); transition: all 0.2s;"
          :style="{ borderColor: store.currentPath === item.path ? '#1890ff' : 'var(--border-light)' }"
        >
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
            <FileTextOutlined style="color: #1890ff;" />
            <span style="font-weight: 600; color: var(--text-primary);">{{ item.name }}</span>
          </div>
          <div style="font-size: 13px; color: var(--text-secondary); line-height: 1.6;">
            {{ getPreview(item.content) }}
          </div>
          <div style="margin-top: 8px; font-size: 12px; color: var(--text-tertiary);">
            {{ item.path }}
          </div>
        </div>
      </div>
    </div>
  </div>
  <div
    v-else-if="store.searchQuery"
    style="position: fixed; top: 60px; left: 280px; right: 0; bottom: 0; background: var(--bg-primary); z-index: 100; display: flex; align-items: center; justify-content: center;"
  >
    <div style="text-align: center; color: var(--text-tertiary);">
      <div style="font-size: 48px; margin-bottom: 16px; opacity: 0.3;">🔍</div>
      <div>未找到包含 "{{ store.searchQuery }}" 的笔记</div>
    </div>
  </div>
</template>

<script setup>
import { FileTextOutlined } from '@ant-design/icons-vue'
import { useNoteStore } from '../stores/noteStore'

const store = useNoteStore()

const getPreview = (content) => {
  const query = store.searchQuery.toLowerCase()
  const lowerContent = content.toLowerCase()
  const index = lowerContent.indexOf(query)

  if (index === -1) {
    return content.substring(0, 200) + (content.length > 200 ? '...' : '')
  }

  const start = Math.max(0, index - 50)
  const end = Math.min(content.length, index + query.length + 50)
  let preview = content.substring(start, end)

  if (start > 0) preview = '...' + preview
  if (end < content.length) preview = preview + '...'

  return preview
}

const handleClick = async (item) => {
  await store.loadFile(item)
  store.searchQuery = ''
  store.searchResults = []
}
</script>

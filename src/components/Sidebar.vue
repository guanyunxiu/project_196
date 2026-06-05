<template>
  <div class="sidebar">
    <div class="sidebar-header">
      <h1>📝 NoteMaster</h1>
      <div class="sidebar-actions">
        <a-button type="text" size="small" @click="openNewItemModal('folder')">
          <FolderAddOutlined />
        </a-button>
        <a-button type="text" size="small" @click="openNewItemModal('file')">
          <FileAddOutlined />
        </a-button>
        <a-button type="text" size="small" @click="store.toggleTheme()">
          {{ store.theme === 'dark' ? '☀️' : '🌙' }}
        </a-button>
      </div>
    </div>

    <div class="sidebar-search">
      <a-input
        v-model:value="searchInput"
        placeholder="搜索笔记..."
        :prefix-icon="SearchOutlined"
        @input="handleSearch"
        allow-clear
      />
    </div>

    <div class="sidebar-tree">
      <div
        v-if="store.searchQuery && store.searchResults.length > 0"
        class="search-results-section"
      >
        <div class="tree-section-title">搜索结果</div>
        <div
          v-for="item in store.searchResults"
          :key="'search-' + item.path"
          class="tree-node"
          :class="{ active: store.currentPath === item.path }"
          @click="store.loadFile(item)"
        >
          <span class="tree-node-icon">
            <FileTextOutlined />
          </span>
          <span class="tree-node-title">{{ item.name }}</span>
        </div>
      </div>

      <div v-if="!store.searchQuery">
        <TreeNode
          v-for="item in store.fileTree"
          :key="item.path"
          :item="item"
          :level="0"
        />
      </div>

      <div v-if="store.fileTree.length === 0 && !store.searchQuery" class="empty-state">
        <div class="empty-state-icon">📁</div>
        <div class="empty-state-text">暂无笔记</div>
        <a-button type="primary" size="small" @click="openNewItemModal('file')">
          新建笔记
        </a-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import {
  FolderAddOutlined,
  FileAddOutlined,
  SearchOutlined,
  FileTextOutlined
} from '@ant-design/icons-vue'
import { useNoteStore } from '../stores/noteStore'
import TreeNode from './TreeNode.vue'

const store = useNoteStore()
const searchInput = ref('')

const openNewItemModal = inject('openNewItemModal')

const handleSearch = async (e) => {
  const query = e.target.value
  if (query.trim()) {
    await store.searchNotes(query)
  } else {
    store.searchQuery = ''
    store.searchResults = []
  }
}
</script>

<style scoped>
.tree-section-title {
  font-size: 11px;
  color: var(--text-tertiary);
  padding: 8px 12px 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
</style>

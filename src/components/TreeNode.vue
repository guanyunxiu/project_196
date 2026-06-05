<template>
  <div>
    <div
      class="tree-node"
      :class="{ active: !item.isDirectory && store.currentPath === item.path }"
      @click="handleClick"
      @contextmenu.prevent="handleContextMenu"
    >
      <span class="tree-node-icon">
        <component :is="getIcon()" />
      </span>
      <span class="tree-node-title">{{ item.name }}</span>
      <a-dropdown
        v-if="!renaming"
        :trigger="['click']"
        @click.stop
      >
        <template #overlay>
          <a-menu @click="handleMenuClick">
            <a-menu-item key="rename" v-if="!item.isDirectory">
              <EditOutlined /> 重命名
            </a-menu-item>
            <a-menu-item key="new-file" v-if="item.isDirectory">
              <FileAddOutlined /> 新建笔记
            </a-menu-item>
            <a-menu-item key="new-folder" v-if="item.isDirectory">
              <FolderAddOutlined /> 新建文件夹
            </a-menu-item>
            <a-menu-divider />
            <a-menu-item key="delete" danger>
              <DeleteOutlined /> 删除
            </a-menu-item>
          </a-menu>
        </template>
        <button class="toolbar-btn" style="width: 24px; height: 24px; font-size: 12px; opacity: 0" @click.stop>
          <MoreOutlined />
        </button>
      </a-dropdown>
    </div>

    <div
      v-if="item.isDirectory && store.expandedFolders.has(item.path)"
      class="tree-node-children"
    >
      <TreeNode
        v-for="child in children"
        :key="child.path"
        :item="child"
        :level="level + 1"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import {
  FolderOutlined,
  FolderOpenOutlined,
  FileTextOutlined,
  MoreOutlined,
  EditOutlined,
  DeleteOutlined,
  FileAddOutlined,
  FolderAddOutlined
} from '@ant-design/icons-vue'
import { useNoteStore } from '../stores/noteStore'
import { message } from 'ant-design-vue'

const props = defineProps({
  item: {
    type: Object,
    required: true
  },
  level: {
    type: Number,
    default: 0
  }
})

const store = useNoteStore()
const children = ref([])
const renaming = ref(false)

const openNewItemModal = inject('openNewItemModal')
const openRenameModal = inject('openRenameModal')
const renameModalVisible = inject('renameModalVisible')

const getIcon = () => {
  if (props.item.isDirectory) {
    return store.expandedFolders.has(props.item.path) ? FolderOpenOutlined : FolderOutlined
  }
  return FileTextOutlined
}

const handleClick = () => {
  if (props.item.isDirectory) {
    loadChildren()
  }
  store.loadFile(props.item)
}

const loadChildren = async () => {
  if (!store.expandedFolders.has(props.item.path)) {
    children.value = await store.loadFileTree(props.item.path)
  }
}

const handleContextMenu = (e) => {
  e.preventDefault()
  store.contextMenuFile = props.item
}

const handleMenuClick = async ({ key }) => {
  switch (key) {
    case 'rename':
      store.contextMenuFile = props.item
      renameModalVisible.value = true
      break
    case 'new-file':
      openNewItemModal('file', props.item.path)
      break
    case 'new-folder':
      openNewItemModal('folder', props.item.path)
      break
    case 'delete':
      const result = await store.deleteFile(props.item.path)
      if (result.success) {
        message.success('删除成功')
      }
      break
  }
}

onMounted(async () => {
  if (props.item.isDirectory && store.expandedFolders.has(props.item.path)) {
    children.value = await store.loadFileTree(props.item.path)
  }
})
</script>

<style scoped>
.tree-node:hover .toolbar-btn {
  opacity: 1 !important;
}
</style>

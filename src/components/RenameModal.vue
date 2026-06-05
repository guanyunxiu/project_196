<template>
  <a-modal
    v-model:open="visible"
    title="重命名"
    @ok="handleOk"
    @cancel="handleCancel"
    :confirm-loading="loading"
    ok-text="确定"
    cancel-text="取消"
  >
    <a-input
      v-model:value="newName"
      placeholder="请输入新名称"
      @keyup.enter="handleOk"
      ref="inputRef"
    />
  </a-modal>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'
import { message } from 'ant-design-vue'
import { useNoteStore } from '../stores/noteStore'

const store = useNoteStore()
const renameModalVisible = inject('renameModalVisible')

const visible = computed({
  get: () => renameModalVisible.value,
  set: (val) => { renameModalVisible.value = val }
})

const newName = ref('')
const loading = ref(false)
const inputRef = ref(null)

watch(visible, (val) => {
  if (val && store.contextMenuFile) {
    const name = store.contextMenuFile.name
    if (store.contextMenuFile.isDirectory) {
      newName.value = name
    } else {
      newName.value = name.replace(/\.(md|txt)$/, '')
    }
    nextTick(() => {
      if (inputRef.value) {
        inputRef.value.focus()
        inputRef.value.select()
      }
    })
  }
})

const handleOk = async () => {
  if (!newName.value.trim()) {
    message.warning('请输入名称')
    return
  }

  loading.value = true
  try {
    const result = await store.renameFile(store.contextMenuFile.path, newName.value.trim())
    if (result.success) {
      message.success('重命名成功')
      visible.value = false
    } else {
      message.error('重命名失败: ' + result.error)
    }
  } finally {
    loading.value = false
  }
}

const handleCancel = () => {
  visible.value = false
  store.contextMenuFile = null
}
</script>

<template>
  <a-modal
    v-model:open="visible"
    :title="newItemType === 'file' ? '新建笔记' : '新建文件夹'"
    @ok="handleOk"
    @cancel="handleCancel"
    :confirm-loading="loading"
    ok-text="创建"
    cancel-text="取消"
  >
    <a-input
      v-model:value="name"
      :placeholder="newItemType === 'file' ? '请输入笔记名称' : '请输入文件夹名称'"
      @keyup.enter="handleOk"
      ref="inputRef"
    />
    <div v-if="newItemType === 'file'" style="margin-top: 8px; font-size: 12px; color: var(--text-tertiary);">
      支持 .md 和 .txt 格式，默认使用 .md
    </div>
  </a-modal>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'
import { message } from 'ant-design-vue'
import { useNoteStore } from '../stores/noteStore'

const store = useNoteStore()
const newItemModalVisible = inject('newItemModalVisible')
const newItemType = inject('newItemType')
const newItemParentDir = inject('newItemParentDir')

const visible = computed({
  get: () => newItemModalVisible.value,
  set: (val) => { newItemModalVisible.value = val }
})

const name = ref('')
const loading = ref(false)
const inputRef = ref(null)

watch(visible, (val) => {
  if (val) {
    name.value = ''
    nextTick(() => {
      if (inputRef.value) {
        inputRef.value.focus()
      }
    })
  }
})

const handleOk = async () => {
  if (!name.value.trim()) {
    message.warning('请输入名称')
    return
  }

  loading.value = true
  try {
    const result = await store.createFile(name.value.trim(), newItemType.value, newItemParentDir.value)
    if (result.success) {
      message.success(newItemType.value === 'file' ? '笔记创建成功' : '文件夹创建成功')
      visible.value = false
    } else {
      message.error('创建失败: ' + result.error)
    }
  } finally {
    loading.value = false
  }
}

const handleCancel = () => {
  visible.value = false
}
</script>

<template>
  <a-modal
    v-model:open="visible"
    title="快捷键"
    @cancel="handleCancel"
    :footer="null"
    width="480px"
  >
    <div style="display: flex; flex-direction: column; gap: 16px;">
      <div>
        <h4 style="margin-bottom: 8px; color: var(--text-primary);">文件操作</h4>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--text-secondary);">新建笔记</span>
            <kbd style="background: var(--bg-tertiary); padding: 2px 8px; border-radius: 4px; font-family: monospace;">{{ modKey }} + N</kbd>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--text-secondary);">新建文件夹</span>
            <kbd style="background: var(--bg-tertiary); padding: 2px 8px; border-radius: 4px; font-family: monospace;">{{ modKey }} + Shift + N</kbd>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--text-secondary);">保存</span>
            <kbd style="background: var(--bg-tertiary); padding: 2px 8px; border-radius: 4px; font-family: monospace;">{{ modKey }} + S</kbd>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--text-secondary);">重命名</span>
            <kbd style="background: var(--bg-tertiary); padding: 2px 8px; border-radius: 4px; font-family: monospace;">{{ modKey }} + R</kbd>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--text-secondary);">删除</span>
            <kbd style="background: var(--bg-tertiary); padding: 2px 8px; border-radius: 4px; font-family: monospace;">{{ modKey }} + Delete</kbd>
          </div>
        </div>
      </div>

      <div>
        <h4 style="margin-bottom: 8px; color: var(--text-primary);">编辑</h4>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--text-secondary);">加粗</span>
            <kbd style="background: var(--bg-tertiary); padding: 2px 8px; border-radius: 4px; font-family: monospace;">{{ modKey }} + B</kbd>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--text-secondary);">斜体</span>
            <kbd style="background: var(--bg-tertiary); padding: 2px 8px; border-radius: 4px; font-family: monospace;">{{ modKey }} + I</kbd>
          </div>
        </div>
      </div>

      <div>
        <h4 style="margin-bottom: 8px; color: var(--text-primary);">视图</h4>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--text-secondary);">搜索笔记</span>
            <kbd style="background: var(--bg-tertiary); padding: 2px 8px; border-radius: 4px; font-family: monospace;">{{ modKey }} + F</kbd>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--text-secondary);">切换主题</span>
            <kbd style="background: var(--bg-tertiary); padding: 2px 8px; border-radius: 4px; font-family: monospace;">{{ modKey }} + Shift + L</kbd>
          </div>
        </div>
      </div>
    </div>
  </a-modal>
</template>

<script setup>
import { computed } from 'vue'
import { useNoteStore } from '../stores/noteStore'

const store = useNoteStore()
const shortcutsModalVisible = inject('shortcutsModalVisible')

const visible = computed({
  get: () => shortcutsModalVisible.value,
  set: (val) => { shortcutsModalVisible.value = val }
})

const modKey = computed(() => store.platform === 'darwin' ? '⌘' : 'Ctrl')

const handleCancel = () => {
  visible.value = false
}
</script>

<template>
  <a-modal :title="title" :maskClosable="maskClosable" :footer="footer" v-model:open="open" @ok="handleOk" @cancel="handleOk">
    <!-- 默认插槽，内容 -->
    <slot name="centent"></slot>
  </a-modal>
</template>

<script setup>
import { ref } from 'vue'
const emit = defineEmits(['onCloseVal'])
// 定义组件接收的props
const props = defineProps({
  // 弹窗方向（top/bottom/center/;left）
  // 底部
  footer: {
    type: String,
    default: ''
  },
  title: {
    type: String,
    default: ''
  },
  maskClosable: {
    type: Boolean,
    default: true
  },
})

const open = ref(false)

const showModal = () => {
  open.value = true
}

const handleOk = (e) => {
  open.value = false
  emit('onCloseVal', open.value)
}

// 暴露方法给父组件
defineExpose({
  showModal,
  handleOk
})
</script>

<template>
  <a-drawer
    :width="width"
    :title="title"
    :placement="placement"
    :maskClosable="maskClosable"
    :open="open"
    @close="onClose"
  >
    <template #extra v-if="rightBut">
      <a-button style="margin-right: 8px" @click="onClose">取消</a-button>
      <a-button type="primary" @click="onClose">确认</a-button>
    </template>
    <!-- 默认插槽，内容 -->
    <slot name="centent"></slot>
  </a-drawer>
</template>
<script setup>
import { ref } from 'vue'
// 定义自定义事件，用于向父组件传递
const emit = defineEmits(['onCloseVal'])
// 定义组件接收的props
const props = defineProps({
  // 弹窗方向（top/bottom/center/;left）
  placement: {
    type: String,
    default: 'right'
  },
  title: {
    type: String,
    default: ''
  },
  width: {
    type: String,
    default: '500'
  },
  maskClosable: {
    type: Boolean,
    default: false
  },
  rightBut: {
    type: Boolean,
    default: false
  }
})

const open = ref(false)
const showDrawer = () => {
  open.value = true
}
const onClose = () => {
  console.log('first--关闭了')
  open.value = false
  emit('onCloseVal', open.value)
}

// 暴露方法给父组件
defineExpose({
  showDrawer,
  onClose
})
</script>

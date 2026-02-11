<template>
  <ConfigProvider :getPopupContainer="getPopupContainer">
    <router-view />
  </ConfigProvider>
</template>

<script setup>
import { ConfigProvider, px2remTransformer, StyleProvider } from 'ant-design-vue'
const getPopupContainer = (el, dialogContext) => {
  if (dialogContext) {
    return dialogContext.getDialogWrap()
  } else {
    return document.body
  }
}
</script>
<style>
* {
  /* 设置可以拖动 */
  /* -webkit-app-region: drag; */
  /* -webkit-app-region: no-drag; */
}
</style>

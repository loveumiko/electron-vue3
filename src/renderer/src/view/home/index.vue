<template>
  <menuVersions
    ><div class="pages">
      <a-card hoverable>
        <template #cover>
          <div class="a-card-col">
            <img :src="logonIcon" style="width: 64px; height: 64px" />
            <h2>欢迎来到 《桌面端》</h2>
            <h5>{{ handleTips() }}</h5>
          </div>
        </template>
      </a-card>
      <br />
      <Time></Time></div
  ></menuVersions>
</template>
<script setup>
import { onMounted, nextTick, ref, h } from 'vue'
import { handleTips } from '../../common/utils.js'
import menuVersions from '../../components/menuVersions.vue'
import Time from '../../components/time.vue'
import logonIcon from '@renderer/assets/images/icon.png?asset'
onMounted(() => {
  nextTick(() => {
    window.api.window.setSize(900, 670)
  })
})
</script>

<style lang="scss" scoped>
.pages {
  padding: 10px 10px 10px 0;
}
.a-card-col {
  width: 100%;
  text-align: center;
  padding-bottom: 20px;
  img {
    vertical-align: bottom;
    margin: 20px 0 10px 0;
    -webkit-user-drag: none;
    will-change: filter;
    transition: filter 300ms;
    border-radius: 50%;
    &:hover {
      filter: drop-shadow(0 0 1.2em #6988e6aa);
    }
  }
  h2 {
    font-size: 22px;
    font-weight: normal;
    display: flex;
    align-items: center;
    justify-content: center;

    background: -webkit-linear-gradient(315deg, #1acf7e 25%, #647eff);
    background-clip: text;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    font-weight: 700;
  }
  h5 {
    margin-top: 10px;
    color: #666;
    font-size: 16px;
    font-weight: normal;
  }
}
</style>

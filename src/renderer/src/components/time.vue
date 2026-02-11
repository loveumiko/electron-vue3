<template>
  <a-card hoverable  shadow="hover" header="时间" class="center">
    <div class="time">
      <h2>{{ state.time }}</h2>
      <p>{{ state.day }}</p>
    </div>
  </a-card>
</template>

<script lang="ts" setup>
  import { onMounted, reactive } from 'vue'
  import { dateFormat } from '../common/utils'

  interface RuleForm {
    time: string
    day: string
    title: string
    icon: string
    description: string
  }

  const state = reactive<RuleForm>({
    time: "",
    day: "",
    title: "时间",
    icon: "el-icon-clock",
    description: "演示部件效果",
  })

  onMounted(() => {
    showTime()
    setInterval(() => {
      showTime()
    }, 1000)
  })

  const showTime = () => {
    state.time = dateFormat(new Date(), "hh:mm:ss");
    state.day = dateFormat(new Date(), "yyyy年MM月dd日");
  }
</script>

<style scoped>
  .center {
    text-align: center;
    color: #fff;
    background: linear-gradient(to right, #8e54e9, #4776e6);
  }
  .time h2 {
    font-size: 40px;
  }
  .time p {
    font-size: 14px;
    margin-top: 13px;
    opacity: 0.7;
  }


</style>

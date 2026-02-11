<template>
  <a-spin :spinning="spinning">
    <div class="page">
      <div class="imgcard">
        <a-image style="border-radius: 50%" :width="100" :src="Icon1" :preview="false" />
      </div>
      <a-form
        class="form-card"
        :model="formState"
        autocomplete="off"
        @finish="onFinish"
        @finishFailed="onFinishFailed"
      >
        <a-form-item name="username" :rules="[{ required: true, message: '请输入账号!' }]">
          <a-input v-model:value="formState.username" placeholder="请输入账号" />
        </a-form-item>

        <a-form-item name="password" :rules="[{ required: true, message: '请输入密码!' }]">
          <a-input-password v-model:value="formState.password" placeholder="请输入密码" />
        </a-form-item>

        <a-form-item name="remember">
          <a-checkbox v-model:checked="formState.remember">记住密码</a-checkbox>
        </a-form-item>

        <a-form-item>
          <a-button type="primary" html-type="submit" style="width: 100%">登录</a-button>
        </a-form-item>
      </a-form>
    </div>
  </a-spin>
</template>

<script setup>
import { reactive, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message, notification } from 'ant-design-vue'
import { cmSetStore, cmGetStore } from '../../common/utils.js'
import Icon1 from '../../assets/images/zm_logo2.png'
const router = useRouter()
const formState = reactive({
  username: '',
  password: '',
  remember: false
})
const spinning = ref(false)
const onFinish = (values) => {
  console.log('Success:', values)
  if (formState.remember) {
    cmSetStore('username', formState.username)
    cmSetStore('password', formState.password)
  } else {
    cmSetStore('username', '')
    cmSetStore('password', '')
  }
  message.success('登录成功', 0.5)

  setTimeout(() => {
    router.push({
      path: '/home'
    })
  }, 500)
}
const onFinishFailed = (errorInfo) => {
  console.log('Failed:', errorInfo)
}

onMounted(() => {
  //
  window.api.window.setSize(350, 450)
  formState.username = cmGetStore('username') ?? ''
  formState.password = cmGetStore('password') ?? ''
  formState.remember = cmGetStore('password') ? true : false
  setTimeout(() => {
    spinning.value = false
  }, 300)
})
</script>


<style lang="scss" scoped>
.page {
  .imgcard {
    width: 100%;
    text-align: center;
    padding: 40px 20px 20px 20px;
  }
  .form-card {
    padding: 0 20px;
  }
}
</style>

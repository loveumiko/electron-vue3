import { createRouter, createWebHashHistory } from 'vue-router'
import { cmGetStore } from '../common/utils.js'

// 引入所有页面组件
import Login from '@renderer/view/my/login.vue'
import Home from '@renderer/view/home/index.vue'
import My from '@renderer/view/my/index.vue'
import WeiXin from '@renderer/view/weiXin/index.vue'
import WinFolder from '@renderer/view/winFolder/index.vue'
import Note from '@renderer/view/note/index.vue'
import SaveLog from '@renderer/view/my/saveLog.vue'

// 路由守卫：验证登录状态
const authGuard = (to, from, next) => {
  // 未登录则跳转到登录页
  cmGetStore('username') ? next() : next('/login')
}

// 路由规则
const routes = [
  {
    path: '',
    redirect: '/login' // 默认跳登录页
  },
  {
    path: '/login',
    name: 'Login',
    component: Login
  },
  {
    path: '/home',
    name: 'Home',
    component: Home
  },
  {
    path: '/my',
    name: 'My',
    component: My,
    // beforeEnter: authGuard // 需登录才能访问
  },
  {
    path: '/weiXin',
    name: 'WeiXin',
    component: WeiXin,
    // beforeEnter: authGuard // 需登录才能访问
  }, {
    path: '/winFolder',
    name: 'WinFolder',
    component: WinFolder,
    // beforeEnter: authGuard // 需登录才能访问
  }, {
    path: '/note',
    name: 'Note',
    component: Note,
    // beforeEnter: authGuard // 需登录才能访问
  }, {
    path: '/saveLog',
    name: 'SaveLog',
    component: SaveLog,
    // beforeEnter: authGuard // 需登录才能访问
  }
]

// 创建路由实例
const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router

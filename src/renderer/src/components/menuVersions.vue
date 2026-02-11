<template>
  <!-- <a-spin :spinning="spinning"> -->
  <div class="home-box">
    <!-- 左侧菜单 -->
    <div v-if="menu" class="menu-card" :class="{ 'm-width': state.collapsed }">
      <a-menu
        v-model:openKeys="state.openKeys"
        v-model:selectedKeys="state.selectedKeys"
        mode="inline"
        theme="dark"
        :inlineCollapsed="state.collapsed"
        :items="menuList"
        @click="handleMenuClick"
      ></a-menu>
    </div>

    <!-- 右侧内容区 -->
    <div class="centent">
      <!-- 顶部导航 -->
      <div class="heaber" v-if="menu">
        <a-button type="primary" @click="toggleCollapsed" size="small">
          <MenuUnfoldOutlined v-if="state.collapsed" />
          <MenuFoldOutlined v-else />
        </a-button>
        <div class="right">
          <div class="time">{{ time }}</div>
          <!-- <Notice /> -->
          <a-dropdown arrow>
            <div class="icon">
              <img :src="userinfo" alt="用户头像" />
            </div>
            <template #overlay>
              <a-menu @click="handleMenuClicks">
                <a-menu-item key="1">关于软件</a-menu-item>
                <a-menu-item key="2">退出登录</a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>
      </div>

      <!-- 主内容区 -->
      <a-spin :spinning="spinning">
        <div class="center-box">
          <slot></slot>
        </div>
      </a-spin>
    </div>
  </div>
  <!-- </a-spin> -->
  <mModal ref="mModelRef">
    <template #centent>
      <div class="model-centent">
        <div class="title">关于软件</div>
        <div class="model-card">
          <div class="left">
            <img :src="logonIcon" style="width: 60px; height: 60px; margin: 0 0 10px 0" />
            <p style="padding-top: 2px">智能小助手 v{{ pkg.version }}</p>
            <!-- <a-button type="primary" @click="onUpdateds()">检查更新</a-button> -->
              <p @click="handleEvent()" class="p">下载日志</p>
          </div>
          <div class="right">
            <div class="core-con">
              <p>内核版本：</p>
              <p>
                <img :src="imgElectron" alt="" width="20" />
                <span
                  >Electron <span></span
                  >{{ versions ? 'v' + versions.electron : '请在Electron中查看' }}</span
                >
              </p>
              <p>
                <img :src="imgChrome" alt="" width="20" />
                <span
                  >chrome <span></span
                  >{{ versions ? 'v' + versions.chrome : '请在Electron中查看' }}</span
                >
              </p>
              <p>
                <img :src="imgNodejs" alt="" width="20" />
                <span
                  >Node.js <span></span
                  >{{ versions ? 'v' + versions.node : '请在Electron中查看' }}</span
                >
              </p>
            </div>
          </div>
        </div>
      </div>
    </template>
  </mModal>
</template>

<script setup>
import { reactive, ref, onMounted, onUnmounted, h, watch, onUpdated } from 'vue'
import { dateFormat, cmRemoveStore } from '../common/utils'
import {
  PieChartOutlined,
  MailOutlined,
  DesktopOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  WechatOutlined,
  ForkOutlined,
  ExceptionOutlined,
  InsertRowLeftOutlined,
  ToolOutlined,
  BellOutlined
} from '@ant-design/icons-vue'
import { useRouter, useRoute } from 'vue-router'
import { cmSetStore, cmGetStore } from '../common/utils.js'
import mModal from './m-modal.vue'
// import Notice from './notice.vue'
import pkg from '../../../../package.json'
import imgElectron from '@renderer/assets/images/electron.svg'
import imgChrome from '@renderer/assets/images/chrome.svg'
import imgNodejs from '@renderer/assets/images/nodejs.svg'
import logonIcon from '@renderer/assets/images/icon.png?asset'
import userinfo from '@renderer/assets/images/userinfo.png'
// import { generateMenus } from '../common/menu.js'

const router = useRouter()
const route = useRoute()

const mModelRef = ref('')
const spinning = ref(true)

const props = defineProps({
  // 弹窗方向（top/bottom/center/;left）
  menu: {
    type: Boolean,
    default: true
  }
})

// 状态管理
const state = reactive({
  collapsed: false,
  selectedKeys: ['1'],
  openKeys: ['sub1'],
  preOpenKeys: ['sub1']
})

// 跳转日志
const handleEvent = () => {
  router.push({
    path: '/saveLog'
  })
  mModelRef.value.handleOk()
}

// const menuList = ref([])

// 菜单配置 - 建立路由与菜单key的映射关系
const toolbarChildren = [
  {
    icon: () => h(WechatOutlined),
    key: '4',
    label: '+微信',
    title: '+微信',
    router: '/weiXin'
  },
  {
    icon: () => h(ExceptionOutlined),
    key: '7',
    label: '文件管理',
    title: '文件管理',
    router: '/winFolder'
  },
  {
    icon: () => h(InsertRowLeftOutlined),
    key: '8',
    label: '便签随记',
    title: '便签随记',
    router: '/note'
  },
  // ...(cmGetStore('username') === '管理员'
  //   ? [
  //       {
  //         icon: () => h(ExceptionOutlined),
  //         key: '6',
  //         label: '功能测试页面',
  //         title: '功能测试页面',
  //         router: '/demo'
  //       }
  //     ]
  //   : []),
  // {
  //   icon: () => h(ForkOutlined),
  //   key: '5',
  //   label: '版本号',
  //   title: '版本号',
  //   router: '/version'
  // }
]
const menuList = ref([
  {
    key: '1',
    icon: () => h(PieChartOutlined),
    label: '首页',
    title: '首页',
    router: '/home'
  },
  {
    key: '2',
    icon: () => h(DesktopOutlined),
    label: '趣味答题',
    title: '趣味答题',
    router: '/my'
  },
  {
    key: '3',
    icon: () => h(ToolOutlined),
    label: '工具箱',
    title: '工具箱',
    children: toolbarChildren
  }
])

// Electron 版本信息
const versions = window.electron ? window.electron.process.versions : null

// 时间显示
const time = ref('')
let timer = null

// 处理菜单点击
const handleMenuClick = (e) => {
  // 从事件对象中获取菜单项配置
  const menuItem = findMenuItem(e.key)

  // 更新选中状态
  state.selectedKeys = [e.key]

  // 路由跳转
  if (menuItem?.router && menuItem.router !== route.path) {
    router.push(menuItem.router)
  }
}

// 查找菜单项
const findMenuItem = (key) => {
  // 先在顶级菜单查找
  let item = menuList.value.find((item) => item.key === key)
  if (item) return item

  // 再在子菜单查找
  for (const parent of menuList.value) {
    if (parent.children) {
      item = parent.children.find((child) => child.key === key)
      if (item) return item
    }
  }
  return null
}

// 切换菜单折叠状态
const toggleCollapsed = () => {
  state.collapsed = !state.collapsed
  state.preOpenKeys = [...state.openKeys] // 保存当前展开状态
  state.openKeys = state.collapsed ? [] : state.preOpenKeys
}

const handleMenuClicks = (e) => {
  console.log(e, 'e')
  if (e.key == '1') {
    mModelRef.value.showModal()
  } else {
    cmRemoveStore('')
    router.push({
      path: '/login'
    })
  }
}

// 时间更新函数
const updateTime = () => {
  time.value = dateFormat(new Date(), 'yyyy年MM月dd日 周E hh:mm:ss')
}

// 监听路由变化，同步菜单选中状态
watch(
  () => route.path,
  (newPath) => {
    // 根据当前路由找到对应的菜单key
    let matchedKey = '1' // 默认首页

    // 查找匹配当前路由的菜单项
    for (const item of menuList.value) {
      if (item.router === newPath) {
        matchedKey = item.key
        break
      }
      if (item.children) {
        const childItem = item.children.find((child) => child.router === newPath)
        if (childItem) {
          matchedKey = childItem.key
          state.openKeys = [item.key] // 展开父菜单
          break
        }
      }
    }

    // 更新选中状态
    state.selectedKeys = [matchedKey]
  },
  { immediate: true } // 初始化时立即执行
)

// 检查更新
const showCheck = ref(false)
const onUpdateds = () => {
  showCheck.value = true
  console.log('info')
  window.api.window.checkUpdate()
  window.api.window.updateAvailable((event, info) => {
    console.log(info, 'info')
    alert(`检测到新版本：${info.version}，当前版本为：${pkg.version}`)
    let isUpdate = confirm('是否下载新版本？')
    if (isUpdate) {
      window.api.window.download()
      window.api.window.downloadProgress((event, info) => {
        console.log(info)
      })
      window.api.window.updateDownloaded(() => {
        let isInstall = confirm('下载完成！是否立即关闭程序，进行更新？')
        if (isInstall) {
          window.api.window.quitAndInstall()
        } else {
          alert('程序关闭后，将自动进行更新。')
        }
      })
    }
  })
  window.api.window.updateNotAvailable((event, info) => {
    alert(`当前已是最新版本：${info.version}`)
  })
  window.api.window.updateError((event, error) => {
    alert(`更新出错了！${error}`)
  })
}

// 组件生命周期
onMounted(() => {
  setTimeout(() => {
    spinning.value = false
    // menuList.value = generateMenus([cmGetStore('username')])
    // console.log(menuList.value, '===')
  }, 200)
  updateTime()
  timer = setInterval(updateTime, 1000)
})

onUnmounted(() => {
  // 清除定时器，防止内存泄漏
  if (timer) clearInterval(timer)
})
</script>

<style lang="scss" scoped>
/* 隐藏浏览器默认滚动条（兼容 Chrome、Safari） */
::-webkit-scrollbar {
  display: none; /* 直接隐藏滚动条 */
}

/* 兼容 Firefox */
html {
  scrollbar-width: none; /* 隐藏滚动条 */
}

/* 兼容 IE/Edge */
body {
  -ms-overflow-style: none; /* 隐藏滚动条 */
}
/* 样式保持不变 */
.home-box {
  display: flex;
  height: 100vh;
  overflow: hidden;

  .menu-card {
    width: 156px;
    height: 100%;
    transition: width 0.3s cubic-bezier(0.2, 0, 0, 1);

    :global(.ant-menu) {
      height: 100%;
      border-right: none;
    }
  }

  .m-width {
    width: 76px;
  }

  .centent {
    flex: 1;
    height: 100%;
    width: calc(100% - 156px);
    display: flex;
    flex-direction: column;

    .heaber {
      display: flex;
      align-items: center;
      padding: 12px 15px 12px 15px;
      background: #fff;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
      margin-bottom: 10px;

      .right {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        flex: 1;
        gap: 15px;

        .time {
          font-weight: 600;
          letter-spacing: 0.5px;
          color: #333;
        }

        .icon {
          // margin-left: 20px;
          cursor: pointer;

          img {
            width: 30px;
            height: 30px;
            border-radius: 50%;
            object-fit: cover;
            -webkit-user-drag: none;
            will-change: filter;
            transition: filter 300ms;
            border-radius: 50%;
            &:hover {
              filter: drop-shadow(0 0 1.2em #f5c91baa);
            }
          }
        }
      }
    }
    .center-box {
      flex: 1;
      padding-right: 10px;
      padding-left: 10px;
      overflow: auto;
    }
    .ant-spin-nested-loading {
      overflow: auto;
    }
  }
}
.model-centent {
  .title {
    text-align: center;
    font-size: 20px;
    padding: 20px 0 30px 0;
  }
  .model-card {
    display: flex;
    align-items: center;
    justify-content: space-around;
    .left {
      text-align: center;
    }
    .right {
      p {
        display: flex;
        align-items: center;
        span {
          padding-left: 6px;
        }
      }
    }
    .p {
      color: #4096ff;
      font-size: 12px;
      margin: 6px 0 0 0;
      cursor: pointer;
    }
  }
}
</style>

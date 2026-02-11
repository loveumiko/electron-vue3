<template>
  <menuVersions>
    <div class="pages">
      <h2>微信多开工具</h2>
      <div class="ul">
        <a-card hoverable class="li add-li" @click="addWeiXin()" v-if="!data?.data?.list.length">
          <div class="add">
            <PlusCircleOutlined class="icon" :class="{ active: drawerActive }" />
          </div>
        </a-card>
        <a-card
          hoverable
          class="li"
          v-for="(item, index) in data?.data?.list"
          :key="index"
          @click="handleOpenBat(item)"
        >
          <div class="item">
            <WechatOutlined class="icon" style="color: #07c160" /><br />
            <div>{{ item.name }}</div>
            <DeleteOutlined @click.stop="hydrateOnDel(item)" class="del" />
          </div>
        </a-card>
      </div>
    </div>
    <drawerCard ref="drawerCardRef" width="600" title="创建微信路径" @onCloseVal="onCloseVal">
      <template #centent>
        <AddApp :menu="false" :resetForms="!drawerActive" />
      </template>
    </drawerCard>
  </menuVersions>
</template>
<script setup>
import { ref, watch, h, onMounted } from 'vue'
import menuVersions from '../../components/menuVersions.vue'
import {
  PlusCircleOutlined,
  WechatOutlined,
  DeleteOutlined,
} from '@ant-design/icons-vue'
import drawerCard from './components/drawer-card.vue'
import AddApp from './components/addApp.vue'
import { deleFile } from '../../common/deleFileTool.js'

const drawerCardRef = ref(null)
const drawerActive = ref(false)
const csjsPath = ref('')
const data = ref('')

onMounted(async () => {
  init()
})

const init = async () => {
  let res = await window?.api.window.getPath()
  csjsPath.value = res?.path.replace(/\\/g, '/')
  const readResult = await window.api.window.readFile({ path: csjsPath.value })
  // 解析 JSON
  data.value = JSON.parse(readResult?.content?.trim())
}

const addWeiXin = () => {
  drawerCardRef.value.showDrawer()
  drawerActive.value = true
}

const onCloseVal = (e) => {
  drawerActive.value = e
  init()
}

// 像双击一样运行
const handleOpenBat = async (item) => {
  // console.log(item,'item')
  const res = await window.api.window.openBatFile(item.fullPath)
}

// 删除
const hydrateOnDel = async (item) => {
  console.log(item)
  // 删除--公共方法调用
  let res = await deleFile(item)
  console.log(res)
  init()
}
</script>


<style lang="scss" scoped>
.pages {
  padding: 10px 10px 10px 0;
  .ul {
    display: flex;
    flex-direction: row;
    box-sizing: border-box;
    flex-wrap: wrap;
    .add {
      cursor: pointer;

      .icon {
        font-size: 30px;
        color: '#333333';
      }
    }
    .add-li {
      &:hover {
        .icon {
          font-size: 40px;
          color: #07c160 !important;
        }
      }
    }
    .active {
      color: #07c160 !important;
    }
    .li {
      min-width: 100px;
      height: 100px;
      display: flex;
      text-align: center;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      margin: 0 10px 10px 0;
      .icon {
        font-size: 30px;
        color: '#07c160';
      }
      .del {
        position: absolute;
        right: 10px;
        top: 10px;
        color: '#334';
        &:hover {
          font-size: 18px;
          color: red;
        }
      }
    }
  }
}
</style>

<template>
  <div class="notes-grid" :class="{ 'grid-box': !switchShowBg }">
    <div
      v-for="(note, index) in dataSource"
      :key="index"
      class="note-card"
      :style="{ backgroundColor: note.bgColor }"
    >
      <!-- @mouseenter="note.isHover = true" -->
      <!-- @mouseleave="note.isHover = false" -->
      <div class="right-btn">
        <!-- @mouseenter="imgHover = true" -->
        <!-- @mouseleave="imgHover = false" -->
        <!-- <img -->
        <!-- width="20px" -->
        <!-- @click="onPinTop(note, index)" -->
        <!-- style="margin-right: 20px; cursor: pointer" -->
        <!-- class="ding" -->
        <!-- :src="note.itemPinTop ? guding_1 : guding_0" -->
        <!-- /> -->
        <span
          :style="{ padding: `${note.id < 10 ? '0' : '1.5px'} ${note.id < 10 ? '4px' : '2.5px'}` }"
          class="suIndex"
          >{{ note.id }}</span
        >
        <span v-if="note.radioValue == '4'" class="radioValue">🏠</span>
        <span v-if="note.radioValue == '5'" class="radioValue">🎂</span>
        <PushpinOutlined
          class="ding"
          :class="note.itemPinTop ? 'dingActive' : ''"
          @click="onPinTop(note, index)"
        />
        <CloseCircleOutlined class="icon" @click="onDelItem(note)" />
      </div>
      <h3 class="note-title top" :style="{ color: note.titleColor }" @click="openModal(note)">
        {{ note.title }}
      </h3>
      <p
        v-if="note.content"
        class="note-content text-ellipsis6"
        :style="{ color: note.contentColor }"
        @click="openModal(note)"
      >
        {{ note.content }}
      </p>
      <div class="time" :style="{ color: note.contentColor }">{{ note.createTime }}</div>

      <!-- 颜色选择器（hover时显示） -->
      <div class="color-picker">
        <div
          v-for="(itemc, colorIn) in presetColors"
          :key="colorIn"
          :style="{ backgroundColor: itemc.bgColor }"
          class="color-option"
          :class="{ 'color-picker_hover': true }"
          @click.stop="setNoteColor(index, itemc)"
        ></div>
      </div>
    </div>
    <button class="add-note-btn" @click="addNote"><PlusOutlined /></button>
    <button class="add-note-btn export" @click="onExport()"><DownloadOutlined /></button>
    <!-- 表单提交 -->
    <mModal
      ref="mModelRef"
      title="便签与简便"
      style="top: 20%; left: 5%"
      :maskClosable="false"
      @onCloseVal="onCloseVal"
    >
      <template #centent>
        <div class="modal-note-card" :style="{ backgroundColor: noteItem.bgColor }">
          <!-- 设置为通知、待办、消息 -->
          <!-- <span class="name-type">便签类型：</span> -->
          <a-radio-group v-model:value="noteItem.radioValue">
            <a-radio value="1">通知</a-radio>
            <a-radio value="2">待办</a-radio>
            <a-radio value="3">消息</a-radio>
            <a-radio value="4">主页</a-radio>
            <a-radio value="5">生日</a-radio>
            <a-radio value="0">无</a-radio>
          </a-radio-group>
          <a-textarea
            class="note-title note-margin"
            :style="{ color: noteItem.titleColor == '#FFFFFF' ? '#212121' : noteItem.titleColor }"
            v-model:value="noteItem.title"
            placeholder="标题"
            autoSize
          />
          <a-textarea
            class="textarea-css"
            bordered
            :style="{ color: noteItem.contentColor }"
            v-model:value="noteItem.content"
            :placeholder="noteItem.radioValue == 5 ? mrList : '文字注入灵魂...'"
          />
        </div>
      </template>
    </mModal>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, createVNode, nextTick } from 'vue'
import {
  PlusOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  DownloadOutlined,
  PushpinOutlined
} from '@ant-design/icons-vue'
import { message, Modal } from 'ant-design-vue'
import { onSetExport, cmGetStore, cmSetStore } from '../../../common/utils.js'
import mModal from '@renderer/components/m-modal.vue'
import guding_0 from '@renderer/assets/images/guding_0.png'
import guding_1 from '@renderer/assets/images/guding_1.png'
import { deleFile } from '../../../common/deleFileTool.js'
import { modifyFile } from '../../../common/modifyTool.js'

const mrList = '小明生日，2025/11/20\n小甜生日，2025/11/23\n小强生日，2025/12/29\n'

const mModelRef = ref('')
const noteItem = ref('')
const switchShowBg = ref(false)

// 写入json文件定义
const data = ref('')
const fithJsonPath = ref('')
const localJson = ref('')

// 修改
const isModify = ref(false)

// 预设便签颜色（与图片风格匹配）
const presetColors = [
  { bgColor: '#FFE066', titColor: '#222222', cenColor: '#222222' }, // 黄色
  { bgColor: '#66D2A0', titColor: '#ffffff', cenColor: '#ffffff' }, // 绿色
  { bgColor: '#66C2D2', titColor: '#222222', cenColor: '#222222' }, // 青色
  { bgColor: '#6699D2', titColor: '#ffffff', cenColor: '#ffffff' }, // 蓝色
  { bgColor: '#A366D2', titColor: '#ffffff', cenColor: '#ffffff' }, // 紫色
  { bgColor: '#D26666', titColor: '#ffffff', cenColor: '#ffffff' }, // 红色
  { bgColor: '#ffffff', titColor: '#000000', cenColor: '#000000' } // 红色
]

const dataSource = computed(() => {
  const list = data.value?.data?.list || []
  return [...list.filter((item) => item.itemPinTop), ...list.filter((item) => !item.itemPinTop)]
  // return data.value?.data?.list.map((item) => {
  //   return item
  // })
})
// 新增数据
const addNote = async () => {
  const colorsList = [
    { bg: '#FFE066', title: '#212121', content: '#616161' },
    { bg: '#66D2A0', title: '#FFFFFF', content: '#E0F7FA' },
    { bg: '#6699D2', title: '#FFFFFF', content: '#E0F7FA' },
    { bg: '#FF80AB', title: '#212121', content: '#FCE4EC' }
  ]
  const randomColor = colorsList[Math.floor(Math.random() * colorsList.length)]
  let obj = {
    bgColor: '#ffffff' || randomColor.bg,
    titleColor: '#000000' || randomColor.title,
    contentColor: '#000000' || randomColor.content,
    radioValue: '0',
    title: '新便签',
    content: '文字注入灵魂...'
  }
  // 新增：（创建成功 + .json插入结果）
  const csjsResult = await insertToCsjs(obj)
  console.log(csjsResult, 'csjsResult')
  if (csjsResult.success) {
    message.success(`添加成功` + csjsResult.message)
    init(1)
  }
}

// 新增：2. 向.json插入包含fullPath的对象
const insertToCsjs = async (obj) => {
  try {
    // 1. 读取 JSON 文件内容
    const readResult = await window.api.window.readFile({ path: fithJsonPath.value })
    // 没有获取到文件夹时，再次写入文件夹
    if (!readResult.success) {
      insertToCsjs()
      throw new Error(`读取${localJson.value}失败: ${readResult.message}`)
    }
    let jsonData
    const fileContentJson = readResult.content.trim()

    // 2. 处理空文件情况
    if (!fileContentJson) {
      // 文件是空的，设置默认结构
      jsonData = { data: { list: [] } }
    } else {
      // 解析 JSON
      jsonData = JSON.parse(fileContentJson)
    }

    // 3. 确保 data.list 存在
    if (!jsonData.data) jsonData.data = {}
    if (!jsonData.data.list || !Array.isArray(jsonData.data.list)) {
      jsonData.data.list = []
    }

    // 4. 新增一条记录
    const newItem = {
      ...obj,
      path: fithJsonPath.value,
      id: jsonData.data.list.length + 1,
      createTime: new Date().toLocaleString()
    }
    // 验证id是否已存在，如果存在则自增直至唯一
    while (jsonData.data.list.some((item) => item.id === newItem.id)) {
      newItem.id++
    }
    jsonData.data.list.push(newItem)

    // 5. 转成 JSON 字符串（格式化，缩进2空格）
    const newContent = JSON.stringify(jsonData, null, 2)
    // 6. 写回文件
    const writeResult = await window.api.window.writeFile({
      path: fithJsonPath.value,
      content: newContent
    })

    if (!writeResult.success) throw new Error(`写入${localJson.value}失败: ${writeResult.message}`)

    return {
      success: true,
      message: `新增记录（共${jsonData.data.list.length}条）`
    }
  } catch (error) {
    return { success: false, message: error.message }
  }
}

// 设置便签颜色
const setNoteColor = (index, color) => {
  isModify.value = true
  dataSource.value[index].bgColor = color.bgColor
  dataSource.value[index].titleColor = color.titColor
  dataSource.value[index].contentColor = color.cenColor
  noteItem.value = dataSource.value[index]
  onModify()
}

// 置顶
const onPinTop = (item, index) => {
  isModify.value = true
  item.itemPinTop = !item.itemPinTop
  noteItem.value = item
  onModify()
}

// 打开弹出
const openModal = async (e) => {
  console.log(e, 'data.value')
  isModify.value = true
  noteItem.value = e
  noteItem.value.content = e.content == '文字注入灵魂...' ? '' : e.content
  mModelRef.value.showModal()
}

// 关闭弹窗
const onCloseVal = () => {
  console.log('关闭弹窗')
  onModify()
}

// 修改内容，触发场景，关闭弹窗触发
const onModify = async () => {
  if (isModify.value) {
    noteItem.value.createTime = new Date().toLocaleString()
    const result = await modifyFile(noteItem.value)
    console.log(result, '修改')
    init()
    isModify.value = false
  }
}

// 删除
const onDelItem = async (e) => {
  showDeleteConfirm(e)
  console.log(e, '删除')
}

const showDeleteConfirm = async (e) => {
  Modal.confirm({
    title: '您确定要删除此便签吗?',
    icon: createVNode(ExclamationCircleOutlined),
    content: e.title,
    okText: '确认',
    okType: 'danger',
    cancelText: '取消',
    async onOk() {
      console.log('OK')
      // 删除--公共方法调用
      let res = await deleFile(e, true)
      console.log(res)
      init()
    },
    onCancel() {
      console.log('Cancel')
    }
  })
}

// 导出数据
const onExport = () => {
  onSetExport(dataSource.value, localJson.value)
  // 保存到日志
  cmSetStore('noteModeLogList', { name: fithJsonPath.value, time: new Date().toLocaleString() })
}

const init = async (e) => {
  const readResult = await window.api.window.readFile({ path: fithJsonPath.value })
  // 解析 JSON
  console.log(readResult, 'readResult')
  if (!readResult.success) return
  data.value = JSON.parse(readResult.content?.trim())
  console.log(data.value, '：返回数据')
  if (e == 1) {
    // 新增便签时打开
    openModal(dataSource.value[dataSource.value.length - 1])
  }
}
onMounted(async () => {
  nextTick(() => {
    switchShowBg.value = JSON.parse(cmGetStore('switchShowBgWatch'))
  })
  if (await window?.api.window.nevIsPackaged()) {
    localJson.value = 'noteModePathJson.json'
  } else {
    localJson.value = 'D:/1208/vue3-electron-vite/src/renderer/src/file/noteModePathJson.json'
  }
  let res = await window?.api.window.getPath(localJson.value)
  console.log(res, 'res')
  fithJsonPath.value = res?.path.replace(/\\/g, '/')
  console.log(fithJsonPath.value, ' fithJsonPath')
  init()
})
</script>

<style scoped lang="scss">
.grid-box {
  /* 网格背景（浅色线条，模拟图片中的网格效果） */
  background-image:
    linear-gradient(#ebebeb 1px, transparent 1px),
    linear-gradient(90deg, #ebebeb 1px, transparent 1px);
  background-size: 60px 60px; /* 网格大小，可调整密度 */
  background-color: #fafafa; /* 容器底色，接近白色 */
}
.notes-grid {
  overflow: hidden;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 20px;
  padding: 10px;
  /* background-color: #f5f5f5; */
  min-height: calc(100vh - 80px);
  .note-card {
    position: relative;
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    transition: transform 0.2s ease;
  }

  .note-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 4px 12px rgba(239, 185, 255, 0.753); /* 阴影加深，提升交互感 */
    .color-picker {
      opacity: 1;
    }
  }
  .right-btn {
    position: absolute;
    width: 100%;
    left: 0;
    right: 8px;
    top: 8px;
    font-size: 16px;
    cursor: pointer;
    .suIndex {
      color: #891003;
      font-size: 12px;
      position: absolute;
      left: 10px;
      background: #ffffff;
      border-radius: 50%;
      filter: drop-shadow(0 0 5px #9a9a9aaa);
    }
    .radioValue {
      font-size: 16px;
      position: absolute;
      left: 36px;
      top: -5px;
    }
    .ding {
      position: absolute;
      right: 32px;
      margin-right: 20px;
      cursor: pointer;
      -webkit-user-drag: none;
      will-change: filter;
      transition: filter 300ms;
      color: #141414;
      &:hover {
        font-size: 16px;
        color: #1c1fee;
        font-weight: bold;
      }
    }
    .dingActive {
      color: #891003;
      filter: drop-shadow(0 0 5px #3e3e3eaa);
    }
    .icon {
      position: absolute;
      right: 16px;
      color: #141414;
      &:hover {
        font-size: 16px;
        color: #1c1fee;
        font-weight: bold;
      }
    }
  }

  .note-content {
    margin-bottom: 15px;
    font-size: 0.9rem;
    line-height: 1.5;
    // height: 76%;
    white-space: pre-line;
    word-break: break-all;
  }

  .add-note-btn {
    position: fixed;
    bottom: 20px;
    right: 20px;
    width: 50px;
    height: 50px;
    border-radius: 50%;
    background-color: #ff80ab;
    color: white;
    font-size: 24px;
    border: none;
    cursor: pointer;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
    transition: transform 0.2s;
    &:hover {
      transform: scale(1.1);
      filter: drop-shadow(0 0 1.2em #d70048);
    }
  }
  .export {
    bottom: 90px;
    background-color: #1677ff;
    &:hover {
      filter: drop-shadow(0 0 1.2em #0865e9);
    }
  }

  /* 颜色选择器（hover时显示在底部） */
  .color-picker {
    position: absolute;
    bottom: 10px;
    left: 10px;
    display: flex;
    gap: 5px;
    transition: transform 0.2s;
    opacity: 0;
  }

  .color-option {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    cursor: pointer;
    border: 1px solid rgba(255, 255, 255, 0.8);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
  }
  .color-picker_hover:hover {
    transform: scale(1.1);
  }
}
.time {
  position: absolute;
  right: 10px;
  bottom: 8px;
  text-align: right;
  color: #666666;
}
.note-title {
  margin-top: 0;
  margin-bottom: 10px;
  font-size: 1.2rem;
}
.note-margin {
  margin: 20px 0 20px 0;
}
.top {
  padding-top: 10px;
}
.textarea-css {
  min-height: 183px;
  background: transparent;
  border: none;
  padding: 0;
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.5;
  margin-bottom: 0;
}

.modal-note-card {
  min-height: calc(60vh);
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  .note-title {
    background: transparent;
  }
  .name-type {
    font-weight: 600;
    padding-right: 20px;
  }
}
</style>

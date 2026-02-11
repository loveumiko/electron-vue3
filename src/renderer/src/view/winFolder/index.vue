<template>
  <menuVersions>
    <div class="pages">
      <!-- 表头 -->
      <div class="table-operations">
        <a-button type="primary" :icon="h(PlusCircleOutlined)" @click="handleAdd()">文件</a-button>
        <a-button
          type="primary"
          :icon="h(DownloadOutlined)"
          style="margin-left: 20px"
          @click="onExport()"
          >导出</a-button
        >
      </div>
      <!-- 表列表 -->
      <a-table
        :data-source="dataSource"
        :columns="columns$"
        :scroll="{ x: '100%' }"
        bordered
        class="table"
        size="middle"
        table-layout="fixed"
        :pagination="false"
      >
        <template #bodyCell="{ column, text, record }">
          <template v-if="column.dataIndex === 'folder'">
            <a-tag color="green" style="cursor: pointer" @click="onOpenFolder(record)">
              {{ record.folder }}
            </a-tag>
          </template>
          <template v-if="column.dataIndex === 'content'">
            <a-tooltip :title="record.content">{{ record.content }}</a-tooltip>
          </template>
          <template v-if="column.dataIndex === 'action'">
            <a-button
              type="primary"
              size="small"
              style="font-size: 12px"
              @click="onOpenFolder(record)"
              >打开</a-button
            >
            <a-button
              type="primary"
              class="btns"
              size="small"
              style="font-size: 12px; margin: 0 10px"
              @click="onModify(record)"
              >修改</a-button
            >
            <a-button
              type="dashed"
              danger
              size="small"
              style="font-size: 12px"
              @click="onDelItem(record)"
              >删除</a-button
            >
          </template>
        </template>
      </a-table>
    </div>
    <!-- 表单提交 -->
    <mModal ref="mModelRef" title="新增表单" :mask-closable="false" @on-close-val="onCloseVal">
      <template #centent>
        <div class="row-forms">
          <a-form ref="formRef" name="custom-validation" :model="formState" :rules="rules">
            <a-form-item label="项目名称" name="name">
              <a-input v-model:value="formState.name" />
            </a-form-item>
            <a-form-item label="选择文件类型" name="selectFile">
              <a-radio-group v-model:value="formState.selectFile" @change="onRadioChange">
                <!-- <a-radio-button :value="false">文件夹</a-radio-button> -->
                <!-- <a-radio-button :value="true">文件目录</a-radio-button> -->
                <a-radio-button value="文件夹">文件夹</a-radio-button>
                <a-radio-button value="文件目录">文件目录</a-radio-button>
              </a-radio-group>
            </a-form-item>
            <a-form-item has-feedback label="" name="fullPath">
              <div class="col-card">
                <a-button size="middle" type="primary" @click="selectCsjsFile"
                  >选择文件类型...</a-button
                >
                <a-input
                  v-model:value="formState.fullPath"
                  class="row-input"
                  placeholder="选择文件,不限制文件类型"
                  readonly
                  size="middle"
                />
              </div>
            </a-form-item>
            <a-form-item label="备注">
              <a-textarea v-model:value="formState.content" />
            </a-form-item>
            <!-- style="text-align: center;" -->
            <a-form-item>
              <a-button type="primary" style="width: 20%" @click="onSubmit">提交</a-button>
              <a-button style="width: 20%; margin-left: 20px" @click="resetForm">重置</a-button>
            </a-form-item>
          </a-form>
        </div>
      </template>
    </mModal>
  </menuVersions>
</template>
<script setup>
import { reactive, computed, ref, h, onMounted, toRaw } from 'vue'
import { message } from 'ant-design-vue'
import menuVersions from '../../components/menuVersions.vue'
import { PlusCircleOutlined, DownloadOutlined } from '@ant-design/icons-vue'
import mModal from '../../components/m-modal.vue'
import { COLUMNS } from './columns.js'
import { deleFile } from '../../common/deleFileTool.js'
import { modifyFile } from '../../common/modifyTool.js'
import { onSetExport } from '../../common/utils.js'

const formRef = ref()
const mModelRef = ref('')
// const selectFile = ref(false)
const fithJsonPath = ref('') // 定义默认存入的.json文件数据
const localJson = ref('')

const data = ref('')
const isModify = ref(false)

// 表单提交
const formState = reactive({
  name: '',
  fullPath: '', // 路径
  folder: '', // 根路径
  content: '',
  selectFile: '文件夹'
})
const onRadioChange = (e) => {
  formState.fullPath = ''
}
const rules = {
  name: [
    {
      required: true,
      message: '请输入项目名称',
      trigger: 'change'
    },
    {
      min: 3,
      max: 20,
      message: '长度应为3至20',
      trigger: 'blur'
    }
  ],
  fullPath: [
    {
      required: true,
      message: '请选择路径',
      trigger: 'change'
    }
  ],
  selectFile: [
    {
      required: true,
      message: '请选择文件类型',
      trigger: 'change'
    }
  ]
}

const dataSource = computed(() => {
  return data.value?.data?.list.map((item) => {
    if (item.content == '') {
      item.content = '--'
    }
    return item
  })
})
// 表格
const columns$ = computed(() => {
  return COLUMNS
})

// 新增：选择文件的方法
const selectCsjsFile = async () => {
  try {
    // 调用主进程的文件选择对话框，完全不限制文件类型
    const result = await window?.api.window.selectFileJs({
      properties:
        formState.selectFile == '文件目录' ? ['openFile'] : ['openDirectory', 'multiSelections']
    })
    if (!result.canceled && result.filePaths.length > 0) {
      formState.fullPath = result.filePaths[0].replace(/\\/g, '/') // 获取用户选择的cs.js路径
      // 获取根路径
      const match = formState.fullPath.match(/^[A-Za-z]/)
      formState.folder = `${match[0]}盘`
      console.log(match[0], '获取根路径') // 输出: E:\
    }
  } catch (error) {
    showMessage(`选择cs.js失败: ${error.message}`, 'error')
  }
}

// 新增：2. 向.json插入包含fullPath的对象
const insertToCsjs = async () => {
  try {
    // 1. 读取 JSON 文件内容
    console.log(fithJsonPath.value, 'fithJsonPath.value---tijaio')
    const readResult = await window.api.window.readFile({ path: fithJsonPath.value })
    console.log(readResult, 'readResult')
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
      ...formState,
      path: fithJsonPath.value,
      id: jsonData.data.list.length + 1,
      createTime: new Date().toLocaleString(),
      selectFile: formState.selectFile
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

const onSubmit = () => {
  formRef.value
    .validate()
    .then(async () => {
      console.log('values', formState, toRaw(formState))
      // 4. 新增：创建成功后，向cs.js插入包含fullPath的对象
      if (isModify.value) {
        const result = await modifyFile(formState)
        console.log(result, '修改')
        mModelRef.value.handleOk()
        init()
        isModify.value = false
      } else {
        const csjsResult = await insertToCsjs()
        console.log(csjsResult, 'csjsResult')
        // 5. 显示综合结果（创建成功 + cs.js插入结果）
        if (csjsResult.success) {
          message.success(`添加成功` + csjsResult.message)
          mModelRef.value.handleOk()
          init()
        }
      }
    })
    .catch((error) => {
      console.log('error', error)
    })
}
const resetForm = () => {
  formRef.value.resetFields()
}

const onCloseVal = () => {
  isModify.value = false
  resetForm()
}

// 导出数据
const onExport = () => {
  console.log('onExport')
  onSetExport(dataSource.value, localJson.value)
}

const handleAdd = () => {
  mModelRef.value.showModal()
  formState.name = ''
  formState.fullPath = ''
  formState.folder = ''
  formState.id = ''
  formState.selectFile = '文件夹'
  formState.createTime = ''
  formState.content = ''
}

// 打开文件
const onOpenFolder = async (e) => {
  console.log(e, '打开')
  const result = await window?.api.window.openFolder(e.fullPath)
  console.log(result)
}
// 修改
const onModify = async (e) => {
  handleAdd()
  console.log(e, 'e')
  formState.name = e.name
  formState.fullPath = e.fullPath
  formState.folder = e.folder
  formState.id = e.id
  formState.selectFile = e.selectFile
  formState.createTime = e.createTime
  formState.content = e.content
  formState.path = e.path
  isModify.value = true
  init()
}
// 删除
const onDelItem = async (e) => {
  console.log(e, '删除')
  // 删除--公共方法调用
  let res = await deleFile(e)
  console.log(res)
  // message.success(res.message)
  init()
}

const init = async () => {
  // let res = await window?.api.window.getPath(localJson.value)
  // fithJsonPath.value = res?.path.replace(/\\/g, '/')
  const readResult = await window.api.window.readFile({ path: fithJsonPath.value })
  // 解析 JSON
  console.log(readResult, 'readResult')
  if (!readResult.success) return
  data.value = JSON.parse(readResult.content?.trim())
  console.log(data.value, '：返回数据')
}

onMounted(async () => {
  console.log(await window?.api.window.nevIsPackaged(), '版本环境区分')
  if (await window?.api.window.nevIsPackaged()) {
    localJson.value = 'winFolderPathJson.json'
  } else {
    localJson.value = 'D:/1208/vue3-electron-vite/src/renderer/src/file/winFolderPathJson.json'
  }
  let res = await window?.api.window.getPath(localJson.value)
  console.log(res, 'res')
  fithJsonPath.value = res?.path.replace(/\\/g, '/')
  console.log(fithJsonPath.value, ' fithJsonPath')
  init()
})
</script>

<style lang="scss" scoped>
.pages {
  padding: 10px 10px 10px 0;
  .table-operations {
    padding-bottom: 20px;
  }
  .table {
    :global(.ant-table-thead > tr > th) {
      background: #f7f8fc !important;
      font-size: 14px;
      color: #3e52a0;
    }
    .green {
      color: #389e0d;
      background: #f6ffed;
      border-color: #b7eb8f;
    }
    .red {
      color: #cf1322;
      background: #fff1f0;
      border-color: #ffa39e;
    }
  }
  .btns {
    background-color: transparent;
    box-shadow: 0px 0px 3px 1px #1677ff;
    color: #0958d9;
  }
}
.row-forms {
  padding: 30px 0 0 0;
  .col-card {
    display: flex;
    align-items: center;
    gap: 10px;
    .row-input {
      flex: 1;
    }
  }
}
</style>

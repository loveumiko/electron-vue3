
<template>
  <menuVersions :menu="menu">
    <div class="create-file-container">
      <h3>创建应用 <QuestionCircleOutlined class="icon" @click="onTips()" /></h3>

      <div class="input-group">
        <label>文件保存位置:</label>
        <div class="path-selector">
          <input v-model="fileLocation" readonly placeholder="选择文件保存位置" />
          <button @click="selectLocation" class="browse-btn">浏览文件...</button>
        </div>
      </div>

      <div class="input-group">
        <label>文件名:</label>
        <div class="filename-input">
          <input
            v-model="fileName"
            @keyup.enter="handleCreate"
            placeholder="输入文件名（不含扩展名）"
          />
          <select v-model="fileExtension" class="extension-select">
            <option value=".bat">.bat (应用程序)</option>
            <!-- <option value=".txt">.txt (文本文件)</option> -->
            <!-- <option value=".md">.md (Markdown)</option> -->
            <!-- <option value=".doc">.doc (Word文档)</option> -->
            <!-- <option value=".vue">.vue (Vue组件)</option> -->
            <!-- <option value=".js">.js (JavaScript)</option> -->
            <!-- <option value=".html">.html (网页文件)</option> -->
            <!-- <option value=".json">.json (JSON文件)</option> -->
          </select>
        </div>
      </div>

      <div class="input-group">
        <label>内容 (可选):</label>
        <div class="label-in">(写入多个表示打开多个微信)</div>
        <textarea
          v-model="fileContent"
          rows="4"
          style="min-height: 100px; max-height: 200px"
          placeholder="示例 start E:\packagen\Weixin\Weixin.exe"
        ></textarea>
      </div>
      <div class="button-group" v-if="batShow">
        <button @click="handleCreateOpen" class="create-btn">
          打开目录（可将创建的文件剪切到桌面，方便后续打开）
        </button>
      </div>

      <div class="button-group">
        <button
          @click="handleCreate"
          class="create-btn"
          :disabled="!fileLocation || !fileName || !fileContent"
        >
          创建文件
        </button>
        <button @click="resetForm" class="cancel-btn">取消</button>
      </div>

      <!-- 操作结果提示 -->
      <div v-if="message" class="message" :class="messageType">
        {{ message }}
      </div>
    </div>
    <!-- 弹窗说明 -->
    <drawerCard ref="drawerCardRef" title="说明" width="400">
      <template #centent>
        <ul>
          <h3>一、文件保存位置说明：</h3>
          <li>自定义选择需要保存的文件夹路径</li>
          <br />
          <h3>二、文件名称说明：</h3>
          <li>不限制</li>
          <br />
          <h3>三、内容说明：</h3>
          <li>此电脑必须是已安装微信</li>
          <li>
            <span class="index">①</span> <span>start 必填</span> 前缀后必须输入
            <span>加一个空格</span>
          </li>
          <li>
            <span class="index">②</span><text>E:\packagen\Weixin\Weixin.exe</text>：<span
              >指微信原始路径</span
            >
          </li>
          <li>
            <span class="index">③</span>查找方式：左键微信图标 -> 选择属性 -> 快捷方式 -> 目标 ->
            复制内容
          </li>
          <li class="flex">
            <a-image width="50%" :src="icon01" />
            <a-image width="50%" :src="icon02" />
          </li>
          <h4>示例：</h4>
          <li>start E:\packagen\Weixin\Weixin.exe</li>
          <li>start E:\packagen\Weixin\Weixin.exe</li>
          <br />
          <h3>四、创建成功说明：</h3>
          <li>
            <span class="index">①</span>打开目录（可将创建的文件复制桌面，方便后续打开），每次<span
              >双击打开</span
            >
          </li>
          <li>
            <span class="index">②</span>双击打开闪一闪或者失败，<span
              >退出微信应用，重新打开创建的文件</span
            >
          </li>
        </ul>
      </template>
    </drawerCard>
  </menuVersions>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
// 导入需要使用的图标
import { QuestionCircleOutlined } from '@ant-design/icons-vue'
import menuVersions from '../../../components/menuVersions.vue'
import drawerCard from '../../weiXin/components/drawer-card.vue'
import icon01 from '../../../assets/images/anz01.png'
import icon02 from '../../../assets/images/anz02.png'

// 获取当前应用的用户数据目录
const csjsPath = ref('')
// 弹窗方向（top/bottom/center/;left）
const props = defineProps({
  menu: {
    type: Boolean,
    default: true
  },
  resetForms: {
    type: Boolean,
    default: false
  }
})

watch(
  () => props.resetForms,
  (newValue) => {
    if (newValue) {
      resetForm()
    }
  },
  { immediate: true }
)
const drawerCardRef = ref(null)

// 文件位置、名称和扩展名
const fileLocation = ref('')
const fileName = ref('')
const fileExtension = ref('.bat')
const fileContent = ref('')

// 消息提示
const message = ref('')
const messageType = ref('')

// 创建成功后选择打开按钮
const batShow = ref(false)

// 选择文件保存位置
const selectLocation = async () => {
  try {
    const result = await window?.api.window.selectFolder()
    if (!result.canceled) {
      fileLocation.value = result.path
      batShow.value = false
      clearMessage()
    }
  } catch (error) {
    showMessage(`选择位置失败: ${error.message}`, 'error')
  }
}

// 处理创建文件
const handleCreate = async () => {
  // 验证输入
  if (!fileLocation.value) {
    showMessage('请选择文件保存位置', 'error')
    return
  }

  if (!fileName.value) {
    showMessage('请输入文件名', 'error')
    return
  }

  if (!fileExtension.value) {
    showMessage('请输入内容', 'error')
    return
  }

  // 拼接完整文件路径
  const fullPath = `${fileLocation.value}/${fileName.value}${fileExtension.value}`
  console.log(fullPath, 'fullPath')
  console.log(fileContent.value)
  try {
    // 调用主进程创建文件
    const result = await window?.api.window.createFile({
      path: fullPath,
      content: fileContent.value
    })

    if (result.success) {
      showMessage(result.message, 'success')

      // 4. 新增：创建成功后，向cs.js插入包含fullPath的对象
      const csjsResult = await insertToCsjs(fullPath)
      console.log(csjsResult, 'csjsResult')
      // 5. 显示综合结果（创建成功 + cs.js插入结果）
      if (csjsResult.success) {
        showMessage(`${csjsResult.message}，${csjsResult.message}`, 'success')
      } else {
        // 即使cs.js插入失败，也不影响.bat文件创建，仅提示警告
        showMessage(`${csjsResult.message}，但${csjsResult.message}`, 'error')
      }
      // 可选项：创建后打开文件所在目录
      batShow.value = true
    } else {
      showMessage(result.message, 'error')
    }
  } catch (error) {
    showMessage(`创建失败: ${error.message}`, 'error')
  }
}

// 打开文件夹
const handleCreateOpen = async () => {
  await window?.api.window.openFolder(fileLocation.value)
}

// 重置表单
const resetForm = () => {
  fileLocation.value = ''
  fileName.value = ''
  fileContent.value = ''
  batShow.value = false
  clearMessage()
}

// 显示消息提示
const showMessage = (text, type) => {
  message.value = text
  messageType.value = type
  setTimeout(clearMessage, 3000)
}

// 清除消息
const clearMessage = () => {
  message.value = ''
  messageType.value = ''
}

// 弹窗说明
const onTips = () => {
  drawerCardRef.value.showDrawer()
}

// 新增：2. 向cs.json插入包含fullPath的对象
const insertToCsjs = async () => {
  try {
    // 1. 读取 JSON 文件内容
    console.log(csjsPath.value, 'csjsPath.value---tijaio')
    const readResult = await window.api.window.readFile({ path: csjsPath.value })
    // const readResult = await window.api.window.readFile({ path: '' })
    if (!readResult.success) {
      insertToCsjs()
      throw new Error(`读取cs.json失败: ${readResult.message}`)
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

    const fullPath = `${fileLocation.value}/${fileName.value}${fileExtension.value}`
    // 4. 新增一条记录
    const newItem = {
      name: fileName.value,
      fullPath: fullPath,
      createTime: new Date().toLocaleString(),
      type: fileExtension.value,
      content: fileContent.value.replace(/\\/g, '/'),
      path: csjsPath.value,
      del: true
    }
    jsonData.data.list.push(newItem)

    // 5. 转成 JSON 字符串（格式化，缩进2空格）
    const newContent = JSON.stringify(jsonData, null, 2)
    // 6. 写回文件
    const writeResult = await window.api.window.writeFile({
      path: csjsPath.value,
      content: newContent
    })
    if (!writeResult.success) throw new Error(`写入cs.json失败: ${writeResult.message}`)

    return {
      success: true,
      message: `已向cs.json新增文件记录（共${jsonData.data.list.length}条）`
    }
  } catch (error) {
    return { success: false, message: error.message }
  }
}

onMounted(async () => {
  let res = await window?.api.window.getPath()
  console.log(res, 'res')
  csjsPath.value = res?.path.replace(/\\/g, '/')
})
</script>

<style scoped lang="scss">
.create-file-container {
  overflow: auto;
  padding: 20px;
  max-width: 600px;
  margin: 0 auto;
  .icon {
    cursor: pointer;
    color: #1677ff;
    font-weight: bold;
    &:hover {
      color: #07c160;
      font-weight: bold;
      font-size: 16px;
    }
  }
}

.input-group {
  margin-top: 5px;
  margin-bottom: 15px;
  .label-in {
    font-size: 12px;
    color: #1677ff;
    margin-bottom: 8px;
  }
}

label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
}

input,
textarea,
select {
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  box-sizing: border-box;
}

.path-selector {
  display: flex;
  gap: 10px;
}

.path-selector input {
  flex: 1;
}

.filename-input {
  display: flex;
  gap: 10px;
}

.filename-input input {
  flex: 3;
}

.extension-select {
  flex: 1;
}

textarea {
  width: 100%;
  resize: vertical;
}

.browse-btn {
  padding: 8px 12px;
  background-color: #f0f0f0;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
}

.button-group {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}

.create-btn {
  flex: 1;
  padding: 10px;
  background-color: #07c160;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.create-btn:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.cancel-btn {
  flex: 1;
  padding: 10px;
  background-color: #f0f0f0;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
}

.message {
  margin-top: 15px;
  padding: 10px;
  border-radius: 4px;
  text-align: center;
}

.success {
  background-color: #e6f7ee;
  color: #00875a;
  border: 1px solid #b7eb8f;
}

.error {
  background-color: #fff2f0;
  color: #f5222d;
  border: 1px solid #ffccc7;
}
ul {
  padding: 0;
  li {
    font-size: 16px;
    padding: 6px 0 5px 20px;
    span {
      color: #f5222d;
    }
    .index {
      color: #333333;
      font-size: 20px;
      margin-right: 5px;
    }
  }
  h3 {
    padding: 0 0 10px 0;
  }
  h4 {
    padding: 15px 0 0px 0;
  }
  text {
    border-bottom: 1px solid red;
  }
  .flex {
    display: flex;
    align-items: center;
    // img {
    //   width: 50%;
    //   height: 50%;
    // }
  }
}
</style>

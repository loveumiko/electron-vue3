// 删除文件方法

import { message } from 'ant-design-vue'
/**
 * 删除 JSON 文件中 data.list 里 name 匹配的项
 * @param {string} path - JSON 文件路径
 * @param {string} name - 要删除的项的 name
 */
export const deleFile = async (ctx, customize = null) => {
  try {
    // 1. 获取本地文件
    const jsonPath =
      ctx.path.replace(/\\/g, '/') ||
      window?.api.window.resolve(__dirname, ctx.path.replace(/\\/g, '/'))

    // 2. 读取文件
    const readResult = await window.api.window.readFile({ path: jsonPath })
    if (!readResult.success) throw new Error(`读取cs.json失败: ${readResult.message}`)

    // 3. 解析 JSON
    let jsonData = readResult ? JSON.parse(readResult.content) : { data: { list: [] } }

    // 4. 确保数据结构存在
    if (!jsonData.data || !Array.isArray(jsonData.data.list)) {
      jsonData.data = { list: [] }
    }

    // 5. 过滤掉 name 匹配的项
    const oldLength = jsonData.data.list.length
    if (customize) {
      jsonData.data.list = jsonData.data.list.filter((item) => item.id !== ctx.id)
    } else {
      jsonData.data.list = jsonData.data.list.filter((item) => item.name !== ctx.name)
    }

    // 6. 如果数据有变化，写回文件
    if (jsonData.data.list.length !== oldLength) {
      // 7. 写回文件
      const writeResult = await window.api.window.writeFile({
        path: jsonPath,
        content: JSON.stringify(jsonData, null, 2),
        typeDelUrl: ctx.del ? ctx.fullPath.replace(/\\/g, '/') : ''
      })
      if (!writeResult.success) throw new Error(`写入cs.json失败: ${writeResult.message}`)
      // writeResult.message,
      message.success(writeResult.message + `  为 "${ctx.name ?? ctx.title}" 的记录`)
      return { success: true, message: `已删除 name 为 "${ctx.name ?? ctx.title}" 的记录` }
    } else {
      return { success: false, message: `未找到 name 为 "${ctx.name ?? ctx.title}" 的记录` }
    }
  } catch (error) {
    return { success: false, message: `删除失败: ${error.message}` }
  }
}

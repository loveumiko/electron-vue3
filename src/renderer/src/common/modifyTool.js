// 修改文件方法
import { message } from 'ant-design-vue'
/**
 * 修改 JSON 文件中 data.list 里 name 匹配的项
 * @param {string} path - JSON 文件路径
 * @param {string} name - 要修改的项的 name
 */
export const modifyFile = async (ctx) => {
  console.log(ctx, 'ctx')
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

    // 5. 找到并修改匹配项
    const itemIndex = jsonData.data.list.findIndex((item) => item.id === ctx.id)
    console.log(itemIndex, 'itemIndex')
    if (itemIndex !== -1) {
      // 这里根据你的需求修改字段，例如：
      jsonData.data.list[itemIndex] = {
        ...ctx
        // 在这里添加或修改你需要更新的字段
        // 例如: status: 'updated',
        // 或者直接使用传入的新数据: ...ctx.newData
      }
    } else {
      // 如果找不到匹配项，可以选择添加新项
      // jsonData.data.list.push({ name: ctx.name, /* 其他字段 */ })
    }

    // 6. 直接写回文件
    const writeResult = await window.api.window.writeFile({
      path: jsonPath,
      content: JSON.stringify(jsonData, null, 2),
      typeDelUrl: ''
    })
    if (!writeResult.success) throw new Error(`写入.json失败: ${writeResult.message}`)
    // writeResult.message,
    message.success(`数据已修改`)
    return { success: true, message: `已修改 name 为 "${ctx.name}" 的记录` }
  } catch (error) {
    return { success: false, message: `修改失败: ${error.message}` }
  }
}

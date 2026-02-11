import { APP_NAME } from './config'
import { message } from 'ant-design-vue'

/**
 * 存储localStorage
 */
export const cmSetStore = (name, content) => {
  if (!name) return
  if (typeof content !== 'string') {
    content = JSON.stringify(content)
  }
  window.localStorage.setItem(name, content)
}

/**
 * 获取localStorage
 */
export const cmGetStore = (name) => {
  if (!name) return
  return window.localStorage.getItem(name)
}

export const cmGetStore1 = (name) => {
  if (!name) return
  return JSON.parse(window.localStorage.getItem(name))
}

/**
 * 删除localStorage
 */
export const cmRemoveStore = (name) => {
  if (!name) return
  window.localStorage.removeItem(name)
}

/**
 * 日期时间格式化
 * yyyy年MM月dd日
 * hh:mm:ss
 */

export const dateFormat1 = function (date, fmt = 'yyyy-MM-dd hh:mm:ss') {
  date = new Date(date)
  var o = {
    'M+': date.getMonth() + 1, //月份
    'd+': date.getDate(), //日
    'h+': date.getHours(), //小时
    'm+': date.getMinutes(), //分
    's+': date.getSeconds(), //秒
    'q+': Math.floor((date.getMonth() + 3) / 3), //季度
    S: date.getMilliseconds(), //毫秒
  }
  if (/(y+)/.test(fmt)) {
    fmt = fmt.replace(RegExp.$1, (date.getFullYear() + '').substr(4 - RegExp.$1.length))
  }
  for (var k in o) {
    if (new RegExp('(' + k + ')').test(fmt)) {
      fmt = fmt.replace(
        RegExp.$1,
        RegExp.$1.length == 1 ? o[k] : ('00' + o[k]).substr(('' + o[k]).length)
      )
    }
  }
  return fmt
}

/**
 * 日期时间格式化
 * yyyy年MM月dd日
 * 星期一
 * hh:mm:ss
 */

export const dateFormat = function (date, fmt = 'yyyy-MM-dd hh:mm:ss') {
  date = new Date(date)
  var o = {
    'M+': date.getMonth() + 1, //月份
    'd+': date.getDate(), //日
    'h+': date.getHours(), //小时
    'm+': date.getMinutes(), //分
    's+': date.getSeconds(), //秒
    'q+': Math.floor((date.getMonth() + 3) / 3), //季度
    S: date.getMilliseconds(), //毫秒
    'E+': date.getDay() //星期(0-6)
  }

  // 处理年份
  if (/(y+)/.test(fmt)) {
    fmt = fmt.replace(RegExp.$1, (date.getFullYear() + '').substr(4 - RegExp.$1.length))
  }

  // 处理星期
  if (/(E+)/.test(fmt)) {
    const weekDays = ['日', '一', '二', '三', '四', '五', '六']
    fmt = fmt.replace(RegExp.$1, match => {
      const day = o['E+']
      return match.length === 1 ? weekDays[day] : `星期${weekDays[day]}`
    })
  }

  // 处理其他格式
  for (var k in o) {
    if (new RegExp('(' + k + ')').test(fmt) && k !== 'E+') {
      fmt = fmt.replace(
        RegExp.$1,
        RegExp.$1.length == 1 ? o[k] : ('00' + o[k]).substr(('' + o[k]).length)
      )
    }
  }

  return fmt
}

export const handleTips = () => {
  const hour = new Date().getHours()
  let username = cmGetStore('username')
  const title = username ? username : '超级管理员'
  if (hour >= 5 && hour < 12) {
    return `👨‍💻 早上好！【${title ? title : APP_NAME}】，又是元气满满的一天！`
  }
  if (hour >= 12 && hour < 13) {
    return `🔆中午好！ 【${title ? title : APP_NAME}】，忙碌了一上午，记得吃午饭哦！`
  }
  if (hour >= 13 && hour < 18) {
    return `🌔 下午好！ 【${title ? title : APP_NAME}】，你一定有些累了，喝杯咖啡提提神！`
  }
  if (hour >= 18 && hour < 24) {
    return `🌜 晚上好！ 【${title ? title : APP_NAME}】，愿你天黑有灯，下雨有伞！`
  }
  return `【${title ? title : APP_NAME}】 凌晨好 🌛`
}


// 导出数据
export const onSetExport = (data, suffix) => {
  try {
    // 提取路径中的文件名（包含扩展名）
    const getFileName = (path) => {
      // 处理不同系统的路径分隔符（/ 或 \）
      const separator = path.includes('\\') ? '\\' : '/'
      // 按分隔符拆分路径，取最后一部分
      const parts = path.split(separator)
      return parts[parts.length - 1]
    }

    // 1. 将 JSON 转为字符串（第三个参数为格式化缩进，可选）
    const jsonStr = JSON.stringify(data, null, 2)
    // 2. 创建 Blob 对象
    const blob = new Blob([jsonStr], { type: 'application/json' })

    // 3. 生成临时下载链接
    const url = URL.createObjectURL(blob)

    // 4. 创建 a 标签并触发下载
    const a = document.createElement('a')
    a.href = url
    a.download = getFileName(suffix) // 下载的文件名
    document.body.appendChild(a)
    a.click()
    // 5. 清理临时资源
    document.body.removeChild(a)
    URL.revokeObjectURL(url) // 释放 URL 对象
    message.success(`导出成功`)
  } catch (error) {
    console.error('导出 JSON 失败：', error)
  }
}

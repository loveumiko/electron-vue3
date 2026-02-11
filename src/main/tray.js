import { app, Tray, Menu, ipcRenderer } from 'electron'
import path from 'path'
import { fileURLToPath } from 'url'

export function tray(win) {
  let systemTray = null

  // 初始化系统托盘
  if (!app.isPackaged) {
    // 开发环境
    systemTray = new Tray(
      path.join(path.dirname(fileURLToPath(import.meta.url)), '../../public/icon.ico')
    )
  } else {
    // 生产环境
    systemTray = new Tray(
      path.join(path.dirname(fileURLToPath(import.meta.url)), '../../public/icon.ico')
    )
  }

  // 初始化托盘菜单
  const contextMenu = Menu.buildFromTemplate([
    {
      label: '打开工具',
      click: () => {
        // 窗口是否对用户可见
        if (win.isVisible()) {
          // 聚焦窗口
          win.focus()
        } else {
          // 显示窗口
          win.show()
        }
      }
    },
    {
      label: '退出工具',
      click: () => {
        // 由于 win.close() 默认事件被修改，使用 win.destroy() 强制关闭窗口
        win.destroy()
        // 退出程序
        app.quit()
      }
    }
  ])

  // 设置托盘菜单
  systemTray.setContextMenu(contextMenu)

  // 设置鼠标移入托盘显示文字
  systemTray.setToolTip('工具')

  // 单击托盘事件
  systemTray.on('click', () => {
    // 窗口是否对用户可见
    if (win.isVisible()) {
      // 最小化窗口
      win.minimize()
    } else {
      // 显示窗口
      win.show()
    }
  })
}

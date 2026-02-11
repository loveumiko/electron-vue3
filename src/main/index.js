import { app, shell, BrowserWindow, dialog, ipcMain } from 'electron'
import { join } from 'path'
// 获取本地路径处理模块
const path = require('path')

import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { tray } from './tray.js'
// 用于检查路径是否存在
const fs = require('fs').promises
const fsSync = require('fs')

let mainWindow = null

function createWindow() {
  // Create the browser window.
  mainWindow = new BrowserWindow({
    width: 350, //900,
    height: 450, //670,
    show: false,
    center: true, // 窗口居中
    // frame: false, // 设置无边模式
    // resizable: false, // 设置禁止缩放
    // transparent: true, // 透明背景
    // alwaysOnTop: true, // 永远置顶
    // skipTaskbar: true, // 不在任务栏显示
    frame: true, // 窗口边框
    autoHideMenuBar: true,
    icon,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      // sandbox: false,
      nodeIntegration: true, // 允许渲染进程直接访问 Node.js API。
      // enableRemoteModule: true, // 允许渲染进程通过 remote 模块访问主进程的对象 / 方法
      contextIsolation: false // 关闭 “上下文隔离”，允许渲染进程的 直接访问 Electron/Node.js 暴露的 API。
      // 关闭同源策略
      // webSecurity: false,
      // 允许渲染进程使用 Node.js API
      // nodeIntegration: true,
      // // 关闭上下文隔离（与 nodeIntegration 配合使用）
      // contextIsolation: false,
      // 注意：Electron 12+ 后 enableRemoteModule 已废弃，无需设置
      // 禁用自动填充相关功能
      // autofill: false,
      // 其他 webPreferences 配置
    }
  })

  // 自定义模块api方法
  tray(mainWindow)

  // 改变 win.close() 默认事件
  // 重写窗口关闭事件（核心：关闭窗口不退出应用）
  mainWindow.on('close', (event) => {
    // mainWindow.close()
    // 阻止默认关闭行为（避免应用直接退出）
    event.preventDefault()
    // 隐藏主窗口，应用常驻托盘
    mainWindow.hide()
  })

  // 1、默认打开窗口
  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  // 2、监听窗口关闭事件
  ipcMain.on('window-close', () => {
    if (mainWindow) {
      mainWindow.close()
      mainWindow.destroy()
      // 退出程序
      app.quit()
    }
  })

  // 3、设置窗口大小
  ipcMain.handle('window-size', (_, width, height) => {
    console.log(width, height, 'width, height')
    mainWindow.setSize(width, height)
    mainWindow.center()
    mainWindow.setResizable(true)
  })

  // 4、监听渲染进程的"打开文件夹"请求
  ipcMain.handle('open-folder', async (_, targetPath) => {
    try {
      // 1. 验证路径是否存在
      await fs.access(targetPath)

      // 2. 调用系统shell打开文件夹（支持定位到文件）
      // 如果targetPath是文件路径，会自动打开其所在文件夹并选中该文件
      const success = await shell.openPath(targetPath)

      // 3. 返回结果（Windows系统成功时返回空字符串，macOS/Linux返回路径）
      if (success === '' || success === targetPath) {
        return { success: true, message: '已打开文件夹' }
      } else {
        return { success: false, message: '打开失败，系统返回：' + success }
      }
    } catch (err) {
      console.error('打开文件夹失败：', err)
      return { success: false, message: '路径不存在或无权限：' + err.message }
    }
  })

  // 6.1、解决打包后不能获取路径处理（区分开发和生产环境）
  ipcMain.handle('get-path', async (_, folderPath) => {
    try {
      // 获取当前应用的用户数据目录
      const userDataPath = app.getPath('userData')
      let jsonPath = ''
      if (app.isPackaged) {
        // 打包后 → 用 userData 目录()生产环境
        jsonPath = path.join(userDataPath, folderPath ?? 'wechatConfig.json')
      } else {
        // 开发环境
        jsonPath = path.resolve(
          __dirname,
          folderPath ?? 'D:/1208/vue3-electron-vite/src/renderer/src/file/wechatConfig.json'
        )
      }
      return {
        path: jsonPath
      }
    } catch (error) {
      console.log(error)
    }
  })
  // 6、封装“读取文件”API（供渲染进程调用）
  ipcMain.handle('read-file', async (_, { path: filePath }) => {
    try {
      // 验证文件是否存在
      await fs.access(filePath)
      // 读取文件内容（utf-8编码）
      const content = await fs.readFile(filePath, 'utf8')
      return { success: true, content, message: '文件读取成功' }
    } catch (error) {
      // 文件不存在，创建并写入默认内容
      await fs.writeFile(filePath, JSON.stringify({ data: { list: [] } }, null, 2), 'utf8')
      return { success: false, message: error.message }
    }
  })

  // 7、封装“写入文件”API（供渲染进程调用）
  ipcMain.handle('write-file', async (_, { path: filePath, content, typeDelUrl = '' }) => {
    try {
      // 确保文件所在目录存在（若不存在则创建）
      const dirPath = path.dirname(filePath)
      await fs.mkdir(dirPath, { recursive: true })
      // 写入文件内容（覆盖原有内容，utf-8编码）
      await fs.writeFile(filePath, content, 'utf8')
      // 删除本地文件
      if (typeDelUrl) {
        // 标准化路径
        let fullPath = path.normalize(typeDelUrl).replace(/\\/g, '/')
        await fs.unlink(fullPath)
        // console.log(`已删除本地文件: ${fullPath}`)
        return { success: true, message: '已删除' }
      }
      return { success: true, message: '已删除' } // 文件写入成功
    } catch (error) {
      return { success: false, message: error.message }
    }
  })

  // 8、处理选择文件夹路径请求
  ipcMain.handle('select-folder', async () => {
    // openDirectory：限制对话框只能选择文件夹（而非文件）
    // createDirectory：允许用户在对话框中直接创建新文件夹
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openDirectory', 'createDirectory'],
      title: '选择文件夹创建位置'
    })

    if (result.canceled) {
      return { canceled: true }
    }

    return {
      canceled: false,
      path: result.filePaths[0]
    }
  })

  // 9、选择js 文件（后续可以改为动态文件打开示例：js、json...）
  ipcMain.handle('select-file-js', async (_, batPath) => {
    if (batPath) {
      return await dialog.showOpenDialog(batPath)
      // filters: [{ name: 'JavaScript文件', extensions: ['js', 'vue'] }],
      // 允许多种文件类型
      // filters: [
      //   { name: 'All Files', extensions: ['*'] },
      //   { name: 'JS Files', extensions: ['js'] },
      //   { name: 'HTML Files', extensions: ['html'] },
      //   { name: 'CSS Files', extensions: ['css'] }
      // ],
      // properties: ['openFile'] // 完全不限制文件类型
      // properties: ['openDirectory'] // 允许选择文件夹
    } else {
      return await dialog.showOpenDialog({
        filters: [{ name: 'JS Files', extensions: ['js'] }],
        properties: ['openFile']
      })
    }
  })

  // 10、打开带 .bat 的程序
  ipcMain.handle('open-bat-file', async (_, batPath) => {
    // 让渲染进程调用打开 .bat 文件
    try {
      // await openBatFile(batPath)
      shell.openPath(batPath)
      return { success: true, message: '已用默认方式打开 .bat 文件' }
    } catch (err) {
      return { success: false, message: err.message }
    }
  })

  // 11、环境区分
  ipcMain.handle('nev-id-packaged', async () => {
    try {
      return app.isPackaged
    } catch (error) {
      console.log(error)
    }
  })

  // 13、处理文件创建请求
  ipcMain.handle('create-file', async (_, { path: filePath, content = '' }) => {
    try {
      // 检查文件是否已存在
      if (fsSync.existsSync(filePath)) {
        return {
          success: false,
          message: `文件已存在: ${path.basename(filePath)}`
        }
      }

      // 确保目录存在，如果不存在则创建
      const dirPath = path.dirname(filePath)
      if (!fsSync.existsSync(dirPath)) {
        await fs.mkdir(dirPath, { recursive: true })
      }

      // 写入文件内容
      await fs.writeFile(filePath, content, 'utf8')

      return {
        success: true,
        message: `文件创建成功: ${path.basename(filePath)}`,
        path: filePath
      }
    } catch (error) {
      console.error('创建文件失败:', error)
      return {
        success: false,
        message: `创建失败: ${error.message}`,
        error: error.code
      }
    }
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  // 请求单例锁，防止同时打开多个程序
  if (!app.requestSingleInstanceLock()) {
    app.quit()
    return
  }

  // Set app user model id for windows
  electronApp.setAppUserModelId('com.electron')

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // IPC test
  ipcMain.on('ping', () => console.log('pong'))

  createWindow()

  // 第二个程序实例被创建
  // event - 第二个程序实例触发的事件
  // argv - 第二个程序实例命令行参数的数组
  // workingDirectory - 第二个程序实例的工作目录
  // additionalData - 第二个程序实例发送过来的额外的 JSON 对象
  app.on('second-instance', (event, argv, workingDirectory, additionalData) => {
    console.log(additionalData)

    // 窗口是否对用户可见
    if (mainWindow.isVisible()) {
      // 聚焦窗口
      mainWindow.focus()
    } else {
      // 显示窗口
      mainWindow.show()
    }
  })

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.

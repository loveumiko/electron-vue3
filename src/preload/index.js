import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const api = {
  // 窗口控制相关方法（调用方式：window.api.window.setSize(xx,xx)）
  window: {
    // 添加设置窗口大小的方法
    setSize: (width, height) => {
      return ipcRenderer.invoke('window-size', width, height)
    },

    // 获取应用数据存储路径
    getPath: (path) => ipcRenderer.invoke('get-path', path),
    // 读取文件（获取已保存的微信路径）
    readFile: (args) => ipcRenderer.invoke('read-file', args),
    // 写入文件（保存微信路径到配置文件）
    writeFile: (args) => ipcRenderer.invoke('write-file', args),
    // 打开BAT文件/可执行程序（启动微信）
    openBatFile: (batPath) => ipcRenderer.invoke('open-bat-file', batPath),
    // 选择文件夹（选择微信安装目录）
    selectFolder: () => ipcRenderer.invoke('select-folder'),
    // 创建文件（自动生成配置文件）
    createFile: (fileInfo) => ipcRenderer.invoke('create-file', fileInfo),
    // 打开文件夹（调用方式：window.api.window.openFolder()）
    openFolder: (path) => ipcRenderer.invoke('open-folder', path),
    // 环境区分
    nevIsPackaged: () => ipcRenderer.invoke('nev-id-packaged'),
    // 选择文件/文件夹
    selectFileJs: (path) => ipcRenderer.invoke('select-file-js', path),
    // 解析路径
    resolve: (...args) => path.resolve(...args),
  }
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  window.electron = electronAPI
  window.api = api
}

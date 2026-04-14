import { app, BrowserWindow, Tray, Menu, nativeImage, ipcMain, nativeTheme } from 'electron'
import { join } from 'path'
import Store from 'electron-store'

const store = new Store()

let tray = null
let win = null


function createWindow() {
  win = new BrowserWindow({
    width: 420,
    height: 650,
    show: false,
    frame: false,
    resizable: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  if (process.env['ELECTRON_RENDERER_URL']) {
    win.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    win.loadFile(join(__dirname, '../renderer/index.html'))
  }

  win.webContents.on('did-finish-load', () => {
    app.focus({ steal: true })
    win.show()
    win.focus()
    win.moveTop()
  })

  win.on('blur', () => {
    if (!win.webContents.isDevToolsOpened()) {
      win.hide()
    }
  })
}

function createTray() {
  // 16x16 supersampled clock icon (crisp at standard & Retina), template for auto light/dark
  const ICON = 'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAs0lEQVR42rWTsQ3CMBBFXURCqWmZw2IGM4NlFnDFHoiSIiNBA2swAQ38SA90gE2CFL70ilz+nXPni3N/0lwEsYFAbFAzkUUnklhCIpbxVJO3IoqG2B4csYinWCRjsDqAVcT70XNnTn7oCFYN3peZBPq0WokrrMXCfHoi56l+0t48t+IkboaL2PHekzNdgVoLfZHzmBZqQ2xhcIi1ayypeI21RXo/+esilVbZw6hVnuRn+ll3ZJAtPrw1XCEAAAAASUVORK5CYII='
  const icon = nativeImage.createFromDataURL(`data:image/png;base64,${ICON}`)
  icon.setTemplateImage(true)

  tray = new Tray(icon)
  tray.setToolTip('Timezone Converter')

  tray.on('click', () => {
    toggleWindow()
  })

  tray.on('right-click', () => {
    const contextMenu = Menu.buildFromTemplate([
      { label: 'Show/Hide', click: toggleWindow },
      { type: 'separator' },
      { label: 'Quit', click: () => app.quit() }
    ])
    tray.popUpContextMenu(contextMenu)
  })
}

function toggleWindow() {
  if (!win) return

  if (win.isVisible()) {
    win.hide()
  } else {
    positionWindow()
    app.focus({ steal: true })
    win.show()
    win.focus()
    win.moveTop()
  }
}

function positionWindow() {
  const trayBounds = tray.getBounds()
  const windowBounds = win.getBounds()
  const { screen } = require('electron')
  const display = screen.getDisplayNearestPoint({ x: trayBounds.x, y: trayBounds.y })

  let x, y
  if (process.platform === 'darwin') {
    // macOS: position below tray icon
    x = Math.round(trayBounds.x + trayBounds.width / 2 - windowBounds.width / 2)
    y = Math.round(trayBounds.y + trayBounds.height + 4)
  } else {
    // Windows: position above taskbar
    x = Math.round(trayBounds.x + trayBounds.width / 2 - windowBounds.width / 2)
    y = Math.round(trayBounds.y - windowBounds.height - 4)
  }

  // Keep within screen bounds
  const screenBounds = display.workArea
  x = Math.max(screenBounds.x, Math.min(x, screenBounds.x + screenBounds.width - windowBounds.width))
  y = Math.max(screenBounds.y, Math.min(y, screenBounds.y + screenBounds.height - windowBounds.height))

  win.setPosition(x, y)
}

// IPC handlers
ipcMain.handle('store-get', (_, key, defaultValue) => {
  return store.get(key, defaultValue)
})

ipcMain.handle('store-set', (_, key, value) => {
  store.set(key, value)
})

ipcMain.handle('get-theme', () => {
  return nativeTheme.shouldUseDarkColors ? 'dark' : 'light'
})

ipcMain.on('hide-window', () => {
  win?.hide()
})

nativeTheme.on('updated', () => {
  win?.webContents.send('theme-changed', nativeTheme.shouldUseDarkColors ? 'dark' : 'light')
})

app.whenReady().then(() => {
  app.dock?.hide() // Hide dock icon on macOS
  createWindow()
  createTray()

})

app.on('window-all-closed', (e) => {
  e.preventDefault() // Keep app running in tray
})

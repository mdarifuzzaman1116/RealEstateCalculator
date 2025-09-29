import { contextBridge, ipcRenderer } from 'electron'

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  getVersion: () => ipcRenderer.invoke('get-version'),
  
  // File operations
  showSaveDialog: (options: any) => ipcRenderer.invoke('show-save-dialog', options),
  showOpenDialog: (options: any) => ipcRenderer.invoke('show-open-dialog', options),
  
  // Menu events
  onNewAnalysis: (callback: () => void) => {
    ipcRenderer.on('menu-new-analysis', callback)
    return () => ipcRenderer.removeListener('menu-new-analysis', callback)
  },
  
  onSaveAnalysis: (callback: (filePath: string) => void) => {
    ipcRenderer.on('menu-save-analysis', (event, filePath) => callback(filePath))
    return () => ipcRenderer.removeAllListeners('menu-save-analysis')
  },
  
  onLoadAnalysis: (callback: (filePath: string) => void) => {
    ipcRenderer.on('menu-load-analysis', (event, filePath) => callback(filePath))
    return () => ipcRenderer.removeAllListeners('menu-load-analysis')
  },
  
  onExportPDF: (callback: () => void) => {
    ipcRenderer.on('menu-export-pdf', callback)
    return () => ipcRenderer.removeListener('menu-export-pdf', callback)
  },
  
  // Platform info
  platform: process.platform,
  isElectron: true
})

// Types for the exposed API
export interface ElectronAPI {
  getVersion: () => Promise<string>
  showSaveDialog: (options: any) => Promise<any>
  showOpenDialog: (options: any) => Promise<any>
  onNewAnalysis: (callback: () => void) => () => void
  onSaveAnalysis: (callback: (filePath: string) => void) => () => void
  onLoadAnalysis: (callback: (filePath: string) => void) => () => void
  onExportPDF: (callback: () => void) => () => void
  platform: string
  isElectron: boolean
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}
const{contextBridge,ipcRenderer,webUtils}=require('electron');
contextBridge.exposeInMainWorld('meshFiles',{
  save:o=>ipcRenderer.invoke('board:save',o),
  open:()=>ipcRenderer.invoke('board:open'),
  reopen:p=>ipcRenderer.invoke('board:reopen',p),
  browse:(dir,q)=>ipcRenderer.invoke('board:browse',dir,q),
  read:p=>ipcRenderer.invoke('board:read',p),
  pathOf:f=>{try{return webUtils.getPathForFile(f)}catch(e){return''}},
  readMedia:p=>ipcRenderer.invoke('media:read',p),
  installUpdate:(u,h,v)=>ipcRenderer.invoke('update:install',u,h,v),
  launchFile:()=>ipcRenderer.invoke('board:launch'),
  backup:(text,name)=>ipcRenderer.invoke('board:backup',text,name),
  showBackups:()=>ipcRenderer.invoke('board:backups'),
  refOpacity:v=>ipcRenderer.send('ref:opacity',v),onOpen:cb=>ipcRenderer.on('board:opened',(_,r)=>cb(r))
});

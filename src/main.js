const{app,BrowserWindow,Menu,shell,ipcMain}=require('electron'),path=require('path'),files=require('./files');
let main;
app.setPath('userData',path.join(app.getPath('appData'),'Polyfaden'));
if(!app.requestSingleInstanceLock())app.quit();
else app.whenReady().then(()=>{
  Menu.setApplicationMenu(null);
  files.register(()=>main);
  const icon=path.join(__dirname,'icon.png');
  const splash=new BrowserWindow({width:860,height:390,useContentSize:true,frame:false,resizable:false,center:true,icon,backgroundColor:'#0a1730'});
  splash.loadFile(path.join(__dirname,'splash.html'));
  main=new BrowserWindow({width:1440,height:900,minWidth:900,minHeight:600,show:false,icon,title:'Vertexhearth',backgroundColor:'#05070b',webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,sandbox:true,nodeIntegration:false}});
  const wait=new Promise(r=>setTimeout(r,2600));
  const ready=new Promise(r=>main.once('ready-to-show',r));
  // Sprache aus dem Setup als Vorgabe
  let lang='de';try{if(require('fs').readFileSync(path.join(path.dirname(process.execPath),'lang.txt'),'utf8').trim()==='en')lang='en'}catch(e){}
  main.loadFile(path.join(__dirname,'index.html'),{query:{app:'1',lang}});
  Promise.all([wait,ready]).then(()=>{main.maximize();main.show();if(!splash.isDestroyed())splash.close()});
  let ref;
  ipcMain.on('ref:opacity',(_,v)=>{if(ref&&!ref.isDestroyed())ref.setOpacity(Math.min(1,Math.max(.3,Number(v)||1)))});
  main.webContents.on('did-create-window',w=>{ref=w;w.setAlwaysOnTop(true,'floating')});
  main.on('closed',()=>{if(ref&&!ref.isDestroyed())ref.close()});
  main.webContents.setWindowOpenHandler(({url})=>{if(url==='about:blank')return{action:'allow',overrideBrowserWindowOptions:{alwaysOnTop:true,width:520,height:620,minWidth:240,minHeight:200,autoHideMenuBar:true,icon,backgroundColor:'#101318'}};if(url.startsWith('https://')||url.startsWith('mailto:'))shell.openExternal(url);return{action:'deny'}});
  main.webContents.on('will-navigate',e=>e.preventDefault());
});
app.on('second-instance',(_,argv)=>{if(main){const board=files.fromArgs(argv);if(board)main.webContents.send('board:opened',board);if(main.isMinimized())main.restore();main.focus()}});
app.on('window-all-closed',()=>app.quit());

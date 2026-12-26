// Board-Dateien lesen und schreiben. Geschrieben wird nur in Dateien, die der Nutzer selbst gewählt hat.
const{app,dialog,ipcMain,shell,net}=require('electron'),crypto=require('crypto'),fs=require('fs'),path=require('path');
const FILTERS=[{name:'Vertexhearth-Board',extensions:['meshboard']},{name:'Alle Dateien',extensions:['*']}];
const listFile=()=>path.join(app.getPath('userData'),'dateien.json');
const backupDir=()=>path.join(app.getPath('userData'),'Sicherungen');
let approved;
function known(){if(!approved){try{approved=new Set(JSON.parse(fs.readFileSync(listFile(),'utf8')))}catch(e){approved=new Set()}}return approved}
function approve(p){known().add(p);try{fs.writeFileSync(listFile(),JSON.stringify([...approved].slice(-200)))}catch(e){}}
// Erst vollständig in eine Nebendatei schreiben, dann tauschen: ein Absturz zerstört das Board nicht
function writeSafe(file,text){const tmp=file+'.tmp';fs.writeFileSync(tmp,text,'utf8');if(fs.existsSync(file))fs.copyFileSync(file,file+'.bak');fs.renameSync(tmp,file)}
function read(file){const text=fs.readFileSync(file,'utf8');approve(file);return{path:file,name:path.basename(file),text}}
function fromArgs(argv){const f=argv.slice(1).find(a=>/\.meshboard$/i.test(a)&&fs.existsSync(a));try{return f?read(path.resolve(f)):null}catch(e){return null}}
function register(getWindow){
  ipcMain.handle('board:save',async(_,{path:target,name,text})=>{
    if(!target||!known().has(target)){
      const r=await dialog.showSaveDialog(getWindow(),{title:'Board speichern',defaultPath:path.join(app.getPath('documents'),path.basename(String(name))),filters:FILTERS});
      if(r.canceled||!r.filePath)return null;target=r.filePath;if(!path.extname(target))target+='.meshboard';
    }
    writeSafe(target,String(text));approve(target);return{path:target,name:path.basename(target)};
  });
  ipcMain.handle('board:open',async()=>{const r=await dialog.showOpenDialog(getWindow(),{title:'Board öffnen',defaultPath:app.getPath('documents'),properties:['openFile'],filters:FILTERS});return r.canceled?null:read(r.filePaths[0])});
  let launched=false;
  ipcMain.handle('board:reopen',(_,p)=>known().has(p)&&fs.existsSync(p)?read(p):null);
  // Ordner und Board-Dateien für „Öffnen“ im Startfenster anzeigen. Gelesen werden nur Board-Dateien.
  const isBoard=n=>/\.meshboard$/i.test(n);
  ipcMain.handle('board:browse',(_,target,query)=>{
    const places=[['Dokumente','documents'],['Desktop','desktop'],['Downloads','downloads']].map(([name,key])=>{try{return{name,path:app.getPath(key)}}catch(e){return null}}).filter(Boolean);
    const dir=target===':backups'?backupDir():path.resolve(String(target||app.getPath('documents'))),q=String(query||'').toLowerCase(),dirs=[],files=[];
    let seen=0;
    const walk=(d,depth)=>{let list;try{list=fs.readdirSync(d,{withFileTypes:true})}catch(e){if(!depth&&target!==':backups')throw e;return}
      for(const e of list){if(++seen>4000||files.length>=200)return;if(e.name.startsWith('.'))continue;const p=path.join(d,e.name);
        if(e.isDirectory()){if(!q)dirs.push({name:e.name,path:p});else if(depth<3&&e.name!=='node_modules')walk(p,depth+1)}
        else if(isBoard(e.name)&&e.name.toLowerCase().includes(q)){try{const s=fs.statSync(p);files.push({name:e.name,path:p,size:s.size,time:s.mtimeMs})}catch(x){}}}};
    walk(dir,0);dirs.sort((a,b)=>a.name.localeCompare(b.name));files.sort((a,b)=>b.time-a.time);
    const up=path.dirname(dir);return{dir,parent:target!==':backups'&&up!==dir?up:null,places,dirs,files};
  });
  ipcMain.handle('board:read',(_,p)=>isBoard(String(p))&&fs.existsSync(p)?read(path.resolve(String(p))):null);
  // Verknüpfte Originalbilder lesen: nur Bild-/Texturdateien, keine Netzwerkpfade
  ipcMain.handle('media:read',(_,p)=>{
    p=String(p);const ext=(/\.(png|jpe?g|webp|gif|bmp|tga|exr|tiff?|psd|hdr)$/i.exec(p)||[])[1];
    if(!ext||!path.isAbsolute(p)||/^[\\\/]{2}/.test(p)||!fs.existsSync(p)||fs.statSync(p).size>300e6)return null;
    const type={jpg:'jpeg',jpeg:'jpeg',png:'png',webp:'webp',gif:'gif',bmp:'bmp'}[ext.toLowerCase()];
    return'data:'+(type?'image/'+type:'application/octet-stream')+';base64,'+fs.readFileSync(p).toString('base64');
  });
  // Update laden, Prüfsumme vergleichen und nach Rückfrage starten
  ipcMain.handle('update:install',async(_,url,sha,version)=>{
    let u;try{u=new URL(String(url))}catch(e){return{error:true}}
    if(u.protocol!=='https:'||!/\.exe$/i.test(u.pathname)||!/^[0-9a-f]{64}$/i.test(sha)||!/^[\d.]+$/.test(version))return{error:true};
    const ask=await dialog.showMessageBox(getWindow(),{type:'question',buttons:['Installieren','Abbrechen'],defaultId:0,cancelId:1,message:'Vertexhearth '+version+' installieren?',detail:'Die Datei wird von '+u.host+' geladen. Vertexhearth schließt sich und die Installation startet.'});
    if(ask.response!==0)return{cancelled:true};
    try{const r=await net.fetch(u.href);if(!r.ok)return{error:true};const data=Buffer.from(await r.arrayBuffer());
      if(crypto.createHash('sha256').update(data).digest('hex')!==String(sha).toLowerCase())return{error:true};
      const file=path.join(app.getPath('temp'),'Vertexhearth-Setup-'+version+'.exe');fs.writeFileSync(file,data);
      const failed=await shell.openPath(file);if(failed)return{error:true};setTimeout(()=>app.quit(),800);return{ok:true};
    }catch(e){return{error:true}}
  });
  ipcMain.handle('board:launch',()=>{if(launched)return null;launched=true;return fromArgs(process.argv)});
  ipcMain.handle('board:backup',(_,text,name)=>{const dir=backupDir();fs.mkdirSync(dir,{recursive:true});
    const stamp=new Date().toISOString().replace(/[:T]/g,'-').slice(0,19),safe=String(name).replace(/[^\wäöüÄÖÜß -]/g,'').slice(0,60)||'Board';
    fs.writeFileSync(path.join(dir,stamp+' '+safe+'.meshboard'),String(text),'utf8');
    for(const old of fs.readdirSync(dir).filter(f=>f.endsWith('.meshboard')).sort().slice(0,-20))fs.unlinkSync(path.join(dir,old));});
  ipcMain.handle('board:backups',()=>{fs.mkdirSync(backupDir(),{recursive:true});return shell.openPath(backupDir())});
}
module.exports={register,fromArgs};

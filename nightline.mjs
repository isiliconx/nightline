import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
const root=dirname(fileURLToPath(import.meta.url));
const source=name=>readFileSync(join(root,name),'utf8');
const shell=source('src/shell.html');
const vendor=source('vendor/three.min.js').replace(/<\/script/gi,'<\\/script');
const script=['core','station','surface','vehicles','people','main'].map(x=>source('src/'+x+'.js')).join('\n\n');
const wrapper='try {\n'+script+'\n} catch (error) { console.error(error); const state=document.getElementById("status"); state.textContent="Nightline could not start. Try a browser with WebGL enabled."; state.style.background="#090b11"; window.nightlineError=String(error); }\n';
const html=shell.replace('/*__VENDOR__*/',()=>vendor).replace('/*__PROJECT__*/',()=>wrapper.replace(/<\/script/gi,'<\\/script'));
const out=resolve(root,'nightline.html');
if(!existsSync(out)||readFileSync(out,'utf8')!==html)writeFileSync(out,html);
if(process.argv.includes('--build')){console.log('Built '+out);process.exit(0);}
const port=Number(process.env.NIGHTLINE_PORT || 4173);
const server=createServer((req,res)=>{
 if(!['/','/nightline.html'].includes(new URL(req.url,'http://localhost').pathname)){res.writeHead(404);res.end('Not found');return;}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});res.end(html);
});
server.listen(port,'127.0.0.1',()=>{
 const url='http://127.0.0.1:'+server.address().port+'/';
 console.log('Nightline is ready: '+url+'\nOpen that URL in a WebGL-enabled browser. Ctrl+C stops the local server.');
 if(process.argv.includes('--open')){
  const cmd=process.platform==='win32'?'cmd':process.platform==='darwin'?'open':'xdg-open';
  const args=process.platform==='win32'?['/c','start','',url]:[url];const p=spawn(cmd,args,{detached:true,stdio:'ignore'});p.on('error',()=>{});p.unref();
 }
});


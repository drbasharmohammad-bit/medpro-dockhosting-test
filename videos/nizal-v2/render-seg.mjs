import fs from 'fs';import path from 'path';import {execFileSync} from 'child_process';
import {fileURLToPath} from 'url';
const HERE=path.dirname(fileURLToPath(import.meta.url));
const SEG=+process.env.SEG,START=+process.env.START,COUNT=+process.env.COUNT,FPS=30;
const puppeteer=(await import('puppeteer-core')).default;
const chrome=execFileSync('which',['google-chrome']).toString().trim();
const browser=await puppeteer.launch({headless:true,executablePath:chrome,protocolTimeout:0,timeout:180000,
 args:['--no-sandbox','--enable-unsafe-swiftshader','--allow-file-access-from-files']});
async function openPage(){const page=await browser.newPage();
 await page.setViewport({width:1080,height:1920,deviceScaleFactor:1});
 page.on('pageerror',e=>console.error('PAGEERROR',e.message));
 await page.goto('file://'+path.join(HERE,'scene.html'),{waitUntil:'load',timeout:180000});
 await page.waitForFunction('window.READY===true',{timeout:180000});
 return page}
const dir='/tmp/frames';fs.mkdirSync(dir,{recursive:true});
const pages=[];for(let i=0;i<2;i++)pages.push(await openPage());
let next=0,done=0;const t0=Date.now();
async function worker(page){while(true){const i=next++;if(i>=COUNT)return;
 const f=START+i;
 await page.evaluate(t=>window.render(t),f/FPS);
 await page.screenshot({type:'jpeg',quality:94,path:path.join(dir,`f${String(i).padStart(5,'0')}.jpg`)});
 if(++done%30===0)console.log(SEG,done,'/',COUNT,((Date.now()-t0)/1000).toFixed(0)+'s')}}
await Promise.all(pages.map(worker));
console.log('frames done',((Date.now()-t0)/1000).toFixed(0)+'s');
await browser.close();
execFileSync('ffmpeg',['-y','-v','error','-framerate',String(FPS),'-i',path.join(dir,'f%05d.jpg'),
 '-c:v','libx264','-pix_fmt','yuv420p','-r',String(FPS),'-crf','17','-preset','medium',
 '-x264-params','aq-mode=3:deblock=-1,-1',path.join(HERE,`seg${String(SEG).padStart(2,'0')}.mp4`)]);
console.log('encoded seg',SEG);

import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import net from 'node:net';
import { launchTestBrowser } from './test-browser.mjs';

const url = new URL(process.argv[2] ?? 'http://127.0.0.1:4195/');
const external = await new Promise(resolve=>{
  const socket=net.connect(443,'1.1.1.1');
  socket.once('connect',()=>{socket.destroy();resolve('connected');});
  socket.once('error',error=>resolve(error.code));
});
assert.equal(external,'EPERM');
assert.equal((await fetch(new URL('/api/health',url))).status,200);
const browser=await launchTestBrowser();
const report={externalSocket:external,tracks:[],errors:[],socketFrames:0};
const offOrigin=new Set(), socketHosts=new Set();
try {
  const a=await browser.newPage({viewport:{width:1024,height:680}});
  const b=await browser.newPage({viewport:{width:1024,height:680}});
  for(const [page,name] of [[a,'Local F40'],[b,'Local R35']]){
    page.on('pageerror',error=>report.errors.push(error.message));
    page.on('request',request=>{const host=new URL(request.url()).host;if(host&&host!==url.host)offOrigin.add(host);});
    page.on('websocket',socket=>{
      socketHosts.add(new URL(socket.url()).host);
      socket.on('framereceived',frame=>{if(String(frame.payload).startsWith('{"type":"snapshot"'))report.socketFrames++;});
    });
    await page.goto(url.href);
    await page.locator('#stage[data-ready=true]').waitFor({timeout:90_000});
    await page.locator('#play-online').click();
    await page.locator('#online-name').fill(name);
  }
  await a.locator('#online-create').click();
  await a.locator('#online-code').filter({hasText:/[A-Z2-9]{4}-[A-Z2-9]{4}/}).waitFor();
  await a.locator('#online-copy').click();
  await b.locator('#online-code-input').fill(await a.locator('#online-code').textContent());
  await b.locator('#online-join button').click();
  await b.locator('#online-vehicle').selectOption('r35');
  await b.locator('#stage[data-vehicle=r35]').waitFor();
  for (const id of ['pineglass-run-v2','alpine-proving-ground']) {
    await a.locator('#online-track').selectOption(id);
    await Promise.all([a,b].map(page=>page.locator('#stage[data-track='+id+']').waitFor({timeout:50_000})));
    for(const page of [a,b])await page.locator('#online-ready').click();
    await a.locator('#online-start').click();
    await Promise.all([a,b].map(page=>page.locator('#online-hud').filter({hasText:'On track'}).waitFor({timeout:30_000})));
    const speeds=[];
    for(const page of [a,b]){
      await page.keyboard.down('w');
      try {
        await page.waitForFunction(()=>Number(document.querySelector('#speed').textContent)>=25,null,{timeout:12_000});
        speeds.push(Number(await page.locator('#speed').textContent()));
      } finally {
        await page.keyboard.up('w');
      }
    }
    await b.waitForFunction(()=>{
      const map=document.querySelector('#minimap');
      const pixels=map.getContext('2d').getImageData(0,0,map.width,map.height).data;
      for(let i=0;i<pixels.length;i+=4)if(pixels[i]<130&&pixels[i+1]>185&&pixels[i+2]>205)return true;
      return false;
    },null,{timeout:15_000});
    report.tracks.push({id,speedsKph:speeds,partnerOnMinimap:true});
    await a.locator('#online-end').click();
    await Promise.all([a,b].map(page=>page.locator('#online-room').waitFor()));
  }
  assert.ok(report.socketFrames>100);
  assert.deepEqual([...socketHosts],[url.host]);
  assert.deepEqual([...offOrigin],[]);
  assert.deepEqual(report.errors,[]);
  await a.locator('#online-leave').click();
  await b.locator('#online-leave').click();
  console.log(JSON.stringify(report,null,2));
} finally {
  await browser.close();
  await mkdir('test-evidence/offline',{recursive:true});
  await writeFile('test-evidence/offline/lan.json',JSON.stringify(report,null,2)+'\n');
}

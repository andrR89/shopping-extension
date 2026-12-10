const fs = require('node:fs');
const cp = require('node:child_process');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const extension = path.resolve(__dirname, '..');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'shopping-test-'));
const id = [...crypto.createHash('sha256').update(extension).digest('hex').slice(0,32)].map(n => 'abcdefghijklmnop'[parseInt(n,16)]).join('');
const app = cp.spawn(process.env.CHROMIUM || 'chromium', ['--headless','--no-sandbox','--disable-gpu','--no-first-run','--mute-audio','--remote-debugging-port=0','--window-size=900,900','--user-data-dir='+profile,'--load-extension='+extension,'about:blank'], {stdio:'ignore'});
const sockets = [];
const sleep = ms => new Promise(r => setTimeout(r,ms));
async function until(fn, label='estado esperado') {
  const deadline = Date.now()+15000;
  while(Date.now()<deadline) {
    const result=await fn();
    if(result) return result;
    await sleep(100);
  }
  throw Error('Timeout: '+label);
}
async function connect(url) {
  const ws=new WebSocket(url);
  sockets.push(ws);
  await new Promise(r=>ws.addEventListener('open',r,{once:true}));
  let sequence=0;
  const send=(method,params={})=>new Promise((resolve,reject)=>{
    const id=++sequence;
    const timeout=setTimeout(()=>{ws.removeEventListener('message',receive);reject(Error(method+' timeout'));},15000);
    function receive(e) {
      const data=JSON.parse(e.data);
      if(data.id!==id)return;
      clearTimeout(timeout);
      ws.removeEventListener('message',receive);
      if(data.error)reject(Error(JSON.stringify(data.error)));else resolve(data.result);
    }
    ws.addEventListener('message',receive);
    ws.send(JSON.stringify({id,method,params}));
  });
  const evaluate=async expression=>{
    const value=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if(value.exceptionDetails)throw Error(JSON.stringify(value.exceptionDetails));
    return value.result.value;
  };
  return {ws,send,evaluate};
}
async function main() {
  const portFile=path.join(profile,'DevToolsActivePort');
  const port=await until(()=>fs.existsSync(portFile)&&fs.readFileSync(portFile,'utf8').split('\n')[0],'Chrome');
  const targets=async()=> (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  const page=await connect((await targets()).find(t=>t.type==='page').webSocketDebuggerUrl);
  const ev=page.evaluate;
  await page.send('Page.navigate',{url:'chrome-extension://'+id+'/popup.html'});
  await until(()=>ev("Boolean(document.querySelector('#enabled') && !document.querySelector('#enabled').disabled)"),'popup carregado');
  const command=(action='status',extra={})=>ev('chrome.runtime.sendMessage('+JSON.stringify({target:'background',action,...extra})+')');
  let status=await command();
  assert.equal(status.stores,38447);
  assert.equal(status.domain,null);
  await ev("document.querySelector('#volume').value=17; document.querySelector('#volume').dispatchEvent(new Event('change'))");
  await until(async()=> (await command()).settings.volume===17,'volume salvo');
  await ev("document.querySelector('[data-track=\"1\"]').click()");
  await until(async()=> (await command()).settings.track===1,'troca da faixa');
  await ev("document.querySelector('#preview').click()");
  await until(async()=> (await command()).state?.playing,'amostra tocando');
  let player=await connect((await until(async()=> (await targets()).find(t=>t.url==='chrome-extension://'+id+'/player.html'),'offscreen')).webSocketDebuggerUrl);
  assert.equal(await player.evaluate("document.querySelector('audio').volume"),.17);
  await until(()=>player.evaluate("document.querySelector('audio').currentTime > .2"),'áudio avançando');
  await until(async()=> !(await command()).state?.preview,'fim da amostra');
  assert.equal((await command()).state.playing,false);
  console.log('Amostra real de oito segundos, seleção e volume OK.');

  const shopId=await ev("chrome.tabs.create({url:'about:blank',active:true}).then(t=>t.id)");
  const shopTarget=await until(async()=> (await targets()).find(t=>t.type==='page'&&t.url==='about:blank'),'aba de teste');
  const shop=await connect(shopTarget.webSocketDebuggerUrl);
  await shop.send('Fetch.enable',{patterns:[{urlPattern:'*',resourceType:'Document',requestStage:'Request'}]});
  shop.ws.addEventListener('message',e=>{
    const data=JSON.parse(e.data);
    if(data.method==='Fetch.requestPaused')void shop.send('Fetch.fulfillRequest',{requestId:data.params.requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'text/html'}],body:Buffer.from('<!doctype html><title>Loja simulada</title><h1>Teste local</h1>').toString('base64')});
  });
  await shop.send('Page.navigate',{url:'https://www.amazon.com.br/produto'});
  await until(async()=> (await command()).domain==='amazon.com.br'&&(await command()).state.playing,'autoplay em loja');
  assert.equal((await command()).state.index,1);
  await until(()=>player.evaluate("document.querySelector('audio').currentTime > .5"),'MP3 da loja avançando');
  const before=await player.evaluate("document.querySelector('audio').currentTime");
  await shop.send('Page.navigate',{url:'https://mercadolivre.com.br/outro'});
  await until(async()=> (await command()).domain==='mercadolivre.com.br','segunda loja');
  assert.ok(await player.evaluate("document.querySelector('audio').currentTime")>=before);
  assert.equal((await targets()).filter(t=>t.url.endsWith('/player.html')).length,1);
  await command('select',{index:0});
  assert.equal((await command()).state.index,0);
  await until(()=>player.evaluate("document.querySelector('audio').readyState >= 2"),'segunda faixa pronta');
  await player.evaluate("document.querySelector('audio').currentTime=document.querySelector('audio').duration-.1");
  await until(async()=> (await command()).state.index===1 && (await command()).state.playing,'alternância no fim');
  await shop.send('Page.navigate',{url:'https://example.org/'});
  await until(async()=> !(await command()).state.playing,'pausa fora de lojas');
  console.log('Autoplay, navegação contínua, player único, duas faixas e pausa OK.');

  const checkpoint=await ev("chrome.storage.session.get('checkpoint').then(v=>v.checkpoint)");
  assert.equal(checkpoint.index,1);
  const worker=await connect((await targets()).find(t=>t.type==='service_worker').webSocketDebuggerUrl);
  await worker.evaluate("chrome.offscreen.closeDocument()");
  await shop.send('Page.navigate',{url:'https://shopee.com.br/'});
  await until(async()=> (await command()).state?.playing,'retomada após encerramento do player');
  assert.equal((await command()).state.index,1);
  await ev("document.querySelector('#enabled').click()");
  await until(async()=> !(await command()).state.playing && !(await command()).settings.enabled,'desativação');
  await page.send('Page.reload');
  await until(()=>ev("Boolean(document.querySelector('#enabled') && !document.querySelector('#enabled').disabled)"),'reabrir painel');
  assert.equal(await ev("document.querySelector('#enabled').checked"),false);
  assert.equal(await ev("document.querySelector('#volume').value"),'17');
  await ev("document.querySelector('#enabled').click()");
  await until(async()=> (await command()).state.playing,'reativação');

  await page.send('Emulation.setDeviceMetricsOverride',{width:380,height:600,deviceScaleFactor:1,mobile:false});
  assert.ok(await ev("document.documentElement.scrollWidth <= innerWidth"));
  assert.ok(await ev("document.body.scrollHeight <= 600"));
  fs.mkdirSync(path.join(extension,'dist'),{recursive:true});
  fs.writeFileSync(path.join(extension,'dist/painel.png'),Buffer.from((await page.send('Page.captureScreenshot',{format:'png'})).data,'base64'));
  await ev("document.querySelector('#preferences').open=true; document.querySelector('#storeSearch').value='www.amazon.com.br'; document.querySelector('#storeSearch').dispatchEvent(new Event('input'))");
  await until(()=>ev("document.querySelector('#searchResult').textContent.includes('está na lista')"),'busca');
  assert.ok(await ev("document.documentElement.scrollWidth <= innerWidth"));
  await ev("document.querySelector('#storeSearch').value='amazon.com.br.attacker.invalid'; document.querySelector('#storeSearch').dispatchEvent(new Event('input'))");
  await until(()=>ev("document.querySelector('#searchResult').textContent.includes('não foi encontrado')"),'busca negativa');
  assert.equal(await ev("document.querySelector('#feedback').textContent"),'');
  console.log('Retomada do player, preferências persistentes, busca e painel 380 px OK.');

  await ev("chrome.tabs.remove("+shopId+")");
  await until(async()=> !(await command()).state.playing,'fechamento da loja');
  await page.send('Page.navigate',{url:'about:blank'});
  console.log('Todos os testes de integração passaram.');
}
main().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{
  sockets.forEach(s=>s.close());
  app.kill();
  await new Promise(r=>app.once('exit',r));
  fs.rmSync(profile,{recursive:true,force:true,maxRetries:3,retryDelay:200});
});

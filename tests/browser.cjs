const {chromium} = require("playwright");
const path = require("node:path");
const assert = require("node:assert/strict");
const server = require("node:http").createServer((_,res)=>{
  res.setHeader("Content-Type","text/html; charset=utf-8");
  res.end(require("node:fs").readFileSync("demo/index.html"));
});
(async()=>{
  server.listen(0,"127.0.0.1");
  const browser = await chromium.launch({channel:"chrome",headless:true,ignoreDefaultArgs:["--disable-extensions"],args:["--enable-unsafe-extension-debugging"]});
  const fs=require("node:fs");
  const root=fs.mkdtempSync(path.join(require("node:os").tmpdir(),"consentlens-test-"));
  try {
    const session=await browser.newBrowserCDPSession();
    // Opening a popup as a tab doesn't grant the toolbar's activeTab gesture.
    fs.cpSync("extension",root,{recursive:true});
    const manifest=require("../extension/manifest.json");
    manifest.host_permissions=["http://127.0.0.1/*"];
    fs.writeFileSync(path.join(root,"manifest.json"),JSON.stringify(manifest));
    const {id}=await session.send("Extensions.loadUnpacked",{path:root});
    console.log("Loaded",id);
    const create=url=>session.send("Target.createTarget",{url});
    const popup=await create("chrome-extension://"+id+"/popup/popup.html");
    const site=await create("http://127.0.0.1:"+server.address().port+"/");
    let counter=0;
    async function connect({targetId}){
      const {sessionId}=await session.send("Target.attachToTarget",{targetId,flatten:false});
      return expression=>new Promise((resolve,reject)=>{
        const id=++counter;
        function handle(event){
          const msg=JSON.parse(event.message);
          if(msg.id!==id)return;
          session.off("Target.receivedMessageFromTarget",handle);
          if(msg.result?.exceptionDetails)reject(Error(msg.result.exceptionDetails.exception?.description));
          else resolve(msg.result?.result.value);
        }
        session.on("Target.receivedMessageFromTarget",handle);
        session.send("Target.sendMessageToTarget",{sessionId,message:JSON.stringify({id,method:"Runtime.evaluate",params:{expression,returnByValue:true,awaitPromise:true}})}).catch(reject);
      });
    }
    const ui=await connect(popup),demo=await connect(site);
    await new Promise(r=>setTimeout(r,900));
    console.log(await ui("document.body.innerText"),await demo("document.title"));
    for(const [i,risk] of ["High risk","Medium risk","Low risk","Risk unknown"].entries()){
      await demo("document.querySelectorAll('button')["+i+"].click()");
      await ui("document.querySelector('button').onclick()");
      const result=await ui("document.body.innerText");
      console.log(result);
      assert.ok(result.includes(risk));
      if(i===0){
        await ui("document.querySelector('summary').click()");
        assert.match(await ui("document.body.innerText"),/We share your browsing history with advertising partners/);
      }
    }
  }finally{
    await browser.close();
    fs.rmSync(root,{recursive:true,force:true});
  }
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());

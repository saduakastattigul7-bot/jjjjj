// Жұмыс парақтарын PDF-ке шығару: node build.js
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
(async()=>{
  const idx=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
  const a=idx.indexOf('function face('),b=idx.indexOf("$('#chars')");
  const src=fs.readFileSync(path.join(__dirname,'worksheets.html'),'utf8').replace('/*FACE*/',idx.slice(a,b));
  const tmp=path.join(__dirname,'_built.html');fs.writeFileSync(tmp,src);
  const br=await chromium.launch();const p=await br.newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+tmp);await p.waitForTimeout(800);
  if(process.argv[2])await p.screenshot({path:process.argv[2],fullPage:true});
  await p.pdf({path:path.join(__dirname,'../Enlik-Kebek_jumys_paraktary.pdf'),format:'A4',printBackground:true,preferCSSPageSize:true});
  await br.close();fs.unlinkSync(tmp);console.log(errs.join('\n')||'ok');
})();

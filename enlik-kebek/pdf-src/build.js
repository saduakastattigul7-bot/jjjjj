// PDF жасау: node pdf-src/build.js
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
(async()=>{
  const idx=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
  const face=idx.slice(idx.indexOf('function face('),idx.indexOf('/* ---------- жұптар ---------- */'));
  const stud=idx.slice(idx.indexOf('const STUD='),idx.indexOf('\n',idx.indexOf('const STUD=')));
  const br=await chromium.launch();
  for(const [src,out] of [['worksheets.html','Enlik-Kebek_jumys_paraktary.pdf'],['cards.html','Enlik-Kebek_kompozitsiya_kartochkalary.pdf'],['selfcheck.html','Enlik-Kebek_ozin-ozi_bagalau.pdf']]){
    const tmp=path.join(__dirname,'_built.html');
    fs.writeFileSync(tmp,fs.readFileSync(path.join(__dirname,src),'utf8').replace('/*FACE*/',face).replace('/*STUD*/',stud));
    const p=await br.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
    await p.goto('file://'+tmp);await p.waitForTimeout(800);
    await p.pdf({path:path.join(__dirname,'..',out),format:'A4',printBackground:true,preferCSSPageSize:true});
    fs.unlinkSync(tmp);console.log(out,errs.join(';')||'ok');
  }
  await br.close();
})();

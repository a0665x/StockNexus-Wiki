const assert=require('node:assert/strict');
module.exports=async(page,run)=>{
 const review=seat=>({seat,finding:'supported',citations:[{id:'E1',quote:'Orders rose.'}]});
 run.verdicts=[{claim:'C1',finding:'insufficient',reviews:[{...review('judge-1'),finding:'insufficient'},{...review('judge-2'),finding:'insufficient'}]}];
 await page.waitForTimeout(1300);assert.ok((await page.evaluate(()=>ArenaDiagnostics())).actors.every(a=>a.model?.clip!=='Agree'));
 run.verdicts=[{claim:'C1',finding:'supported',reviews:[review('judge-1'),review('judge-2')]}];
 await page.waitForFunction(()=>ArenaDiagnostics().actors.filter(a=>a.model?.clip==='Agree').length===2,null,{timeout:15000});
 await page.waitForFunction(()=>ArenaDiagnostics().actors.every(a=>a.model?.clip!=='Agree'),null,{timeout:20000});
 for(let i=0;i<4;i++){await page.waitForTimeout(350);assert.ok((await page.evaluate(()=>ArenaDiagnostics())).actors.every(a=>a.model?.clip!=='Agree'),'polling must not replay consensus');}
 console.log('PASS only matching final findings with valid quotes celebrate, once; insufficient evidence does not');
};

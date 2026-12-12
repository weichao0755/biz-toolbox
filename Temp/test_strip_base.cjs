const fs=require('fs'),vm=require('vm');
let pass=true;function ck(n,c){if(!c){console.log('FAIL:',n);pass=false;}else console.log('ok  :',n);}
const h=fs.readFileSync('public/tools/cross-quote/index.html','utf8');
// 提取并测试清洗函数
const s=h.indexOf('function stripBasePriceInDesc'),e=h.indexOf('\nfunction pruneState',s);
const sb={};vm.createContext(sb);new vm.Script(h.slice(s,e)+'\nglobalThis.f=stripBasePriceInDesc;').runInContext(sb);
const cases=[
  {desc:'标准售价 24000 元/年（内部底价 19888）。多一个主体加收 3000。跨境合规官定制服务：...',expect:'多一个主体加收 3000。跨境合规官定制服务：...'},
  {desc:'标准售价 6888 元/年（内部底价 5388）。无额外主体。服务内容',expect:'无额外主体。服务内容'},
  {desc:'内部底价：12888 服务',expect:' 服务'},
  {desc:'正常服务内容，没有底价',expect:'正常服务内容，没有底价'}
];
cases.forEach((c,i)=>{const o=sb.f({items:[{desc:c.desc}]});ck('clean case '+i,o.items[0].desc===c.expect,repr(o.items[0].desc));});
function repr(s){return JSON.stringify(s);}
// 默认库6档不含底价
const lines=h.split(/\r?\n/);
const libStart=lines.findIndex(l=>l.indexOf('const DEFAULT_LIB')>=0),libEnd=lines.findIndex((l,i)=>i>libStart&&l.trim()===']');
const libSrc=lines.slice(libStart,libEnd+1).join('\n')+'\nglobalThis.__lib=DEFAULT_LIB;';
const sb2={};vm.createContext(sb2);new vm.Script(libSrc).runInContext(sb2);
const off=sb2.__lib.filter(x=>x.id.indexOf('officer_')===0&&x.price>0);
ck('6档售价正确',JSON.stringify(off.map(x=>x.price))==='[15000,24000,32000,40000,60000,6888]');
ck('6档desc无底价',off.every(x=>!/底价|售价|12888|19888|28888|36888|48888|5388/.test(x.desc)));
ck('6档无basePrice字段',off.every(x=>x.basePrice===undefined));
ck('LIB_KEY v9',h.indexOf("'cross_quote_lib_v9'")>=0);
console.log(pass?'\nALL STRIP-BASE CHECKS PASSED':'\nSOME CHECKS FAILED');
process.exit(pass?0:1);

const fs=require("fs"), sharp=require("sharp");
process.chdir(__dirname);
const read=file=>fs.readFileSync(file,'utf8');
(async()=>{
let page=read("screen.html");
for(const name of ['hall','title','surfaces','mask']){
 const jpg=await sharp(name+'.png').webp({quality:name=='title'?95:91}).toBuffer()
 page=page.replace('@'+name+'@','data:image/webp;base64,'+jpg.toString("base64"));
}
const code=['stage','world','ghost','audio','game'].map(id=>read(id+'.js')).join('\n');
new Function(code);
const three=read('three.min.js');
page=page.replace('/*LIB*/',()=>'/*\n'+read('THREE-LICENSE.txt')+'\n*/\n'+three.slice(three.indexOf('/**'))).replace('/*GAME*/',()=>code);
fs.writeFileSync('../송출금지.html',page);
console.log('built',Buffer.byteLength(page));
})();

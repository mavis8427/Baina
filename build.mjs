// Inlines MQTT.js and the title font into src/index.html -> dist/index.html (one self-contained file).
import fs from 'fs';
const lib=fs.readFileSync('node_modules/mqtt/dist/mqtt.min.js','utf8'),lic=fs.readFileSync('node_modules/mqtt/LICENSE.md','utf8').replaceAll('*/','* /');
const src=fs.readFileSync('src/index.html','utf8'),mark='<!-- build:mqtt -->',fmark='<!-- build:font -->';
for(const m of[mark,fmark])if(src.split(m).length!==2)throw Error('marker missing: '+m);
const font=fs.readFileSync('src/title-font.woff2').toString('base64'),ofl=fs.readFileSync('src/title-font-OFL.txt','utf8').replaceAll('*/','* /');
if(lib.includes('</script'))throw Error('library cannot be inlined');
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/index.html',src.replace(fmark,()=>`<style>/* ZCOOL KuaiLe, subset\n${ofl}*/\n@font-face{font-family:"ZCOOL KuaiLe";src:url(data:font/woff2;base64,${font}) format("woff2")}</style>`).replace(mark,()=>`<script>/* MQTT.js\n${lic}*/\n${lib}\n</script>`));
console.log('dist/index.html');

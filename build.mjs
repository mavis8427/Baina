// Inlines MQTT.js into src/index.html -> dist/index.html (one self-contained file).
import fs from 'fs';
const lib=fs.readFileSync('node_modules/mqtt/dist/mqtt.min.js','utf8'),lic=fs.readFileSync('node_modules/mqtt/LICENSE.md','utf8').replaceAll('*/','* /');
const src=fs.readFileSync('src/index.html','utf8'),mark='<!-- build:mqtt -->';
if(src.split(mark).length!==2)throw Error('marker missing: '+mark);
if(lib.includes('</script'))throw Error('library cannot be inlined');
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/index.html',src.replace(mark,()=>`<script>/* MQTT.js\n${lic}*/\n${lib}\n</script>`));
console.log('dist/index.html');

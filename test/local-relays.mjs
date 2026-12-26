// Serves dist/ with two local MQTT relays (ports 9001, 9002) in place of the public ones.
import {Aedes} from 'aedes';import {WebSocketServer,createWebSocketStream} from 'ws';import http from 'http';import fs from 'fs';
for(const p of [9001,9002]){const a=await Aedes.createBroker();const h=http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(fs.readFileSync(new URL('../dist/index.html',import.meta.url),'utf8').replace('wss://broker.emqx.io:8084','ws://localhost:9001').replace('wss://broker.hivemq.com:8884','ws://localhost:9002'))});
new WebSocketServer({server:h,handleProtocols:()=>'mqtt'}).on('connection',(w,q)=>a.handle(createWebSocketStream(w),q));h.listen(p);if(p==9002)process.on('SIGUSR1',()=>{h.closeAllConnections();a.close();h.close();console.log('9002 down')})}

console.log('http://localhost:9001/');

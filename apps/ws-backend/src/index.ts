import { WebSocketServer } from 'ws';
import jwt from "jsonwebtoken"
const wss = new WebSocketServer({ port: 8080 });
import { JWT_SECRET } from "@repo/backend-common/config3"

wss.on('connection', function connection(ws, req) {

    const url = req.url;
    if(!url){
        return;
    }

    const queryParams = new URLSearchParams(url.split('?')[1]);
    const token = queryParams.get('token') || "";

    const decoded = jwt.verify(token, JWT_SECRET);

    if(!decoded){
        ws.close();
        return;
    }

  ws.on('message', function message(data) {
    ws.send('something');
  });


});
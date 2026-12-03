const http = require('node:http');
const {getDefaultConfig} = require('expo/metro-config');
const expoGooglePairing = require('./expoGooglePairing');
const config = getDefaultConfig(__dirname);
const previous = config.server.enhanceMiddleware;
config.server.enhanceMiddleware = (middleware, server) => {
  const next = previous ? previous(middleware, server) : middleware;
  return (req, res, done) => {
    const path = (req.url || '').replace(/^\/lingocraft-api(?=\/)/, '');
    if (path === req.url) return expoGooglePairing(req,res,()=>next(req, res, done));
    if (req.method !== 'POST' || !/^\/(explain|speech\/(daily|office|exam)|dialogue\/(turn|transcribe)|dictionary\/context|grammar\/(hint|writing)|track\/(practice|check)|editor\/(access|drafts|generate|review|published)|billing\/sync)$/.test(path)) {
      res.writeHead(404).end(); return;
    }
    const upstream = http.request({
      hostname:'127.0.0.1', port:8091, path, method:'POST',
      headers:{authorization:req.headers.authorization || '', 'content-type':req.headers['content-type'] || 'application/json'},
      timeout:115000
    }, response => {
      res.writeHead(response.statusCode || 502, {'content-type':'application/json'});
      response.pipe(res);
    });
    upstream.on('timeout',()=>upstream.destroy());
    upstream.on('error',()=>{if(!res.headersSent)res.writeHead(503);res.end();});
    res.on('close',()=>upstream.destroy());
    req.pipe(upstream);
  };
};
module.exports = config;

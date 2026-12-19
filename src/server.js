'use strict';

const http = require('node:http');
const advanced = require('./advanced.js');

function parseBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => resolve(body));
  });
}

function startServer(port) {
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://localhost:${port}`);

    if (url.pathname === '/' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>PerfScope API</title>
        <style>body{font-family:'DM Sans',sans-serif;max-width:800px;margin:2rem auto;padding:0 1rem;background:#0a0a0f;color:#e8e8f0}
        .endpoint{background:#161620;border:1px solid #2a2a3a;border-radius:8px;padding:1rem;margin:1rem 0}
        button{background:#00d4aa;color:#0a0a0f;border:none;border-radius:4px;padding:.5rem 1rem;cursor:pointer;margin-right:.5rem}</style>
      </head><body><h1>PerfScope API</h1><p>Performance analysis offline</p>
        <div class="endpoint"><h3>GET /analyze?section=...</h3>
        <p>Sections: queueing, statistics, information, formal, predictive, all</p>
        <button onclick="fetch('/analyze?section=all').then(r=>r.text()).then(t=>document.querySelector('pre').textContent=t)">Try all</button></div>
        <pre id="output" style="background:#12121a;padding:1rem;border-radius:8px;overflow:auto;">Open endpoint above</pre>
      </body></html>`);
    } else if (url.pathname === '/analyze') {
      const params = new URLSearchParams(req.method === 'GET' ? url.search : await parseBody(req));
      const section = params.get('section') || 'all';
      const latenciesStr = params.get('latencies') || '10,20,30,40,50,60,70,80,90,100';
      const latencies = latenciesStr.split(',').map(v => parseFloat(v)).filter(v => !isNaN(v));
      const throughputsStr = params.get('throughputs') || '';
      const throughputs = throughputsStr ? throughputsStr.split(',').map(v => parseFloat(v)).filter(v => !isNaN(v)) : [];
      const arrivalRate = parseFloat(params.get('arrivalRate') || '10');
      const serviceRate = parseFloat(params.get('serviceRate') || '20');
      const slaThreshold = parseFloat(params.get('slaThreshold') || '100');

      let result = '';
      if (section === 'all' || section === 'queueing') {
        result += '=== Queueing Theory ===\n';
        result += JSON.stringify(advanced.mm1Queue(arrivalRate, serviceRate), null, 2) + '\n';
        result += JSON.stringify(advanced.mmcQueue(arrivalRate, serviceRate, Math.ceil(arrivalRate / serviceRate) + 1), null, 2) + '\n';
      }
      if (section === 'all' || section === 'statistics') {
        result += '=== Statistics ===\n';
        if (latencies.length > 0) {
          result += JSON.stringify(advanced.allPercentiles(latencies), null, 2) + '\n';
          result += JSON.stringify(advanced.distributionFit(latencies), null, 2) + '\n';
          result += JSON.stringify(advanced.kneeDetection(latencies), null, 2) + '\n';
        }
      }
      if (section === 'all' || section === 'information') {
        result += '=== Information Theory ===\n';
        if (latencies.length > 0) {
          result += JSON.stringify(advanced.latencyEntropy(latencies), null, 2) + '\n';
          if (throughputs.length > 0) result += `Mutual Information: ${advanced.mutualInformation(latencies, throughputs)}\n`;
        }
      }
      if (section === 'all' || section === 'formal') {
        result += '=== Formal Methods ===\n';
        if (latencies.length > 0) {
          result += JSON.stringify(advanced.slaCompliance(latencies, slaThreshold, 99), null, 2) + '\n';
        }
      }
      if (section === 'all' || section === 'predictive') {
        result += '=== Predictive Analytics ===\n';
        if (latencies.length > 0) {
          result += JSON.stringify(advanced.performancePrediction(latencies), null, 2) + '\n';
          result += JSON.stringify(advanced.bottleneckDetection(latencies, throughputs.length > 0 ? throughputs : latencies.map(v => 100/v)), null, 2) + '\n';
        }
      }
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(result || 'No data');
    } else {
      res.writeHead(404);
      res.end('Not found');
    }
  });

  return new Promise((resolve) => {
    server.listen(port, () => {
      console.log(`PerfScope server running on http://localhost:${port}`);
      resolve(server);
    });
  });
}

module.exports = { startServer };
// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        configure: (proxy, options) => {
          // Mock data storage
          let files = [];
          
          proxy.on('proxyReq', (proxyReq, req, res) => {
            // Handle POST /api/create-file
            if (req.method === 'POST' && req.url === '/api/create-file') {
              let body = '';
              req.on('data', chunk => {
                body += chunk.toString();
              });
              req.on('end', () => {
                try {
                  const data = JSON.parse(body);
                  console.log('Creating file:', data);
                  
                  const id = Date.now();
                  const newFile = {
                    id,
                    fileName: data.fileName,
                    content: data.content,
                    type: data.type || 'json',
                    createdAt: new Date().toISOString(),
                    dataUrl: `data:text/plain;charset=utf-8,${encodeURIComponent(data.content)}`,
                    downloadName: `${data.fileName}-${id}.${data.type || 'json'}`
                  };
                  
                  files.push(newFile);
                  console.log('Files count:', files.length);
                  
                  const response = {
                    success: true,
                    message: 'File ready for download',
                    file: newFile
                  };
                  
                  res.writeHead(200, { 'Content-Type': 'application/json' });
                  res.end(JSON.stringify(response));
                } catch (err) {
                  res.writeHead(500, { 'Content-Type': 'application/json' });
                  res.end(JSON.stringify({ error: 'Invalid JSON' }));
                }
              });
              return;
            }
            
            // Handle GET /api/files
            if (req.method === 'GET' && req.url === '/api/files') {
              console.log('Getting files, count:', files.length);
              
              const response = {
                files: files
              };
              
              res.writeHead(200, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify(response));
              return;
            }
            
            // For any other API route, send 404
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'API route not found' }));
          });
        }
      }
    }
  }
})
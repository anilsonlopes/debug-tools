// Content Script (Opcional)
// Injeta na página para capturar erros e eventos em tempo real

// Armazenar erros capturados
window.consoleErrors = [];
window.networkErrors = [];

// Interceptar console.error
const originalError = console.error;
console.error = function(...args) {
  window.consoleErrors.push({
    timestamp: new Date().toISOString(),
    type: 'error',
    message: args.map(arg => 
      typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
    ).join(' ')
  });
  originalError.apply(console, args);
};

// Interceptar console.warn
const originalWarn = console.warn;
console.warn = function(...args) {
  window.consoleErrors.push({
    timestamp: new Date().toISOString(),
    type: 'warning',
    message: args.map(arg => 
      typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
    ).join(' ')
  });
  originalWarn.apply(console, args);
};

// Capturar erros não tratados
window.addEventListener('error', (event) => {
  window.consoleErrors.push({
    timestamp: new Date().toISOString(),
    type: 'uncaught_error',
    message: event.message,
    filename: event.filename,
    line: event.lineno,
    column: event.colno,
    error: event.error ? event.error.stack : null
  });
});

// Capturar promises rejeitadas
window.addEventListener('unhandledrejection', (event) => {
  window.consoleErrors.push({
    timestamp: new Date().toISOString(),
    type: 'unhandled_rejection',
    reason: event.reason,
    promise: String(event.promise)
  });
});

// Monitorar requisições de rede com falha (XMLHttpRequest)
const originalXHROpen = XMLHttpRequest.prototype.open;
const originalXHRSend = XMLHttpRequest.prototype.send;

XMLHttpRequest.prototype.open = function(method, url) {
  this._debugInfo = { method, url, timestamp: new Date().toISOString() };
  return originalXHROpen.apply(this, arguments);
};

XMLHttpRequest.prototype.send = function() {
  this.addEventListener('error', () => {
    window.networkErrors.push({
      ...this._debugInfo,
      status: 'failed',
      type: 'xhr_error'
    });
  });
  
  this.addEventListener('load', () => {
    if (this.status >= 400) {
      window.networkErrors.push({
        ...this._debugInfo,
        status: this.status,
        statusText: this.statusText,
        type: 'http_error'
      });
    }
  });
  
  return originalXHRSend.apply(this, arguments);
};

// Monitorar Fetch API
const originalFetch = window.fetch;
window.fetch = function(...args) {
  const [url, options = {}] = args;
  const startTime = new Date().toISOString();
  
  return originalFetch.apply(this, args)
    .then(response => {
      if (!response.ok) {
        window.networkErrors.push({
          timestamp: startTime,
          method: options.method || 'GET',
          url: url,
          status: response.status,
          statusText: response.statusText,
          type: 'fetch_error'
        });
      }
      return response;
    })
    .catch(error => {
      window.networkErrors.push({
        timestamp: startTime,
        method: options.method || 'GET',
        url: url,
        status: 'failed',
        error: error.message,
        type: 'fetch_network_error'
      });
      throw error;
    });
};

// Notificar que o content script foi carregado
console.log('🛠️ Debug Tool Content Script carregado');

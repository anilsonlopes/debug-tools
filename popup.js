// Elementos do DOM
const captureVisibleBtn = document.getElementById('captureVisibleBtn');
const captureFullBtn = document.getElementById('captureFullBtn');
const extractDataBtn = document.getElementById('extractDataBtn');
const postExtractActions = document.getElementById('postExtractActions');
const sendToAscBtn = document.getElementById('sendToAscBtn');
const saveLocalBtn = document.getElementById('saveLocalBtn');
const statusDiv = document.getElementById('status');
const debugInfoDiv = document.getElementById('debugInfo');
const debugContentDiv = document.getElementById('debugContent');

let collectedData = {
  screenshot: null,
  debugInfo: null,
  timestamp: null
};

// Função para mostrar status
function showStatus(message, type = 'info') {
  statusDiv.textContent = message;
  statusDiv.className = `status show ${type}`;
  setTimeout(() => {
    statusDiv.classList.remove('show');
  }, 3000);
}

// Capturar screenshot da parte visivel
captureVisibleBtn.addEventListener('click', async () => {
  await handleCapture(async (tab) => {
    const screenshot = await chrome.tabs.captureVisibleTab(null, {
      format: 'png',
      quality: 100
    });
    return { mode: 'visible', dataUrl: screenshot };
  }, 'Capturando tela visivel...');
});

// Capturar screenshot da pagina inteira
captureFullBtn.addEventListener('click', async () => {
  await handleCapture(async (tab) => {
    const screenshot = await captureFullPage(tab.id);
    return { mode: 'full', dataUrl: screenshot };
  }, 'Capturando pagina inteira...');
});

// Extrair dados de debug da página
extractDataBtn.addEventListener('click', async () => {
  try {
    showStatus('Extraindo dados...', 'info');
    
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!isAllowedUrl(tab.url)) {
      showStatus('✗ Pagina nao suportada para extracao', 'error');
      return;
    }
    
    // Injetar script para coletar dados da página
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: extractPageDebugInfo
    });
    
    const debugData = results[0].result;
    collectedData.debugInfo = debugData;
    collectedData.timestamp = new Date().toISOString();
    
    // Exibir os dados coletados
    debugContentDiv.textContent = JSON.stringify(debugData, null, 2);
    debugInfoDiv.style.display = 'block';
    postExtractActions.style.display = 'grid';
    
    showStatus('✓ Dados extraídos com sucesso!', 'success');
    checkIfCanDownloadReport();
    
  } catch (error) {
    console.error('Erro ao extrair dados:', error);
    showStatus('✗ Erro ao extrair dados', 'error');
  }
});

function isAllowedUrl(url) {
  if (!url) {
    return false;
  }

  const blockedPrefixes = [
    'chrome://',
    'edge://',
    'brave://',
    'opera://',
    'chrome-extension://',
    'moz-extension://',
    'view-source:'
  ];

  return !blockedPrefixes.some((prefix) => url.startsWith(prefix));
}

async function handleCapture(captureFn, statusMessage) {
  try {
    showStatus(statusMessage, 'info');

    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!isAllowedUrl(tab.url)) {
      showStatus('✗ Pagina nao suportada para captura', 'error');
      return;
    }

    const screenshot = await captureFn(tab);

    collectedData.screenshot = screenshot;
    collectedData.timestamp = new Date().toISOString();

    const link = document.createElement('a');
    link.href = screenshot.dataUrl;
    link.download = `screenshot-${screenshot.mode}-${Date.now()}.png`;
    link.click();

    showStatus('✓ Screenshot capturado com sucesso!', 'success');
  } catch (error) {
    console.error('Erro ao capturar tela:', error);
    showStatus('✗ Erro ao capturar tela', 'error');
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function captureFullPage(tabId) {
  const [{ result: metrics }] = await chrome.scripting.executeScript({
    target: { tabId },
    func: () => ({
      scrollHeight: document.documentElement.scrollHeight,
      innerHeight: window.innerHeight,
      innerWidth: window.innerWidth,
      devicePixelRatio: window.devicePixelRatio || 1,
      scrollY: window.scrollY
    })
  });

  const totalHeight = Math.max(metrics.scrollHeight, metrics.innerHeight);
  const viewportHeight = metrics.innerHeight;
  const positions = [];

  for (let y = 0; y < totalHeight; y += viewportHeight) {
    positions.push(y);
  }

  if (totalHeight > viewportHeight) {
    const lastPosition = totalHeight - viewportHeight;
    if (positions[positions.length - 1] !== lastPosition) {
      positions[positions.length - 1] = lastPosition;
    }
  }

  const images = [];

  for (const position of positions) {
    await chrome.scripting.executeScript({
      target: { tabId },
      func: (scrollToY) => {
        window.scrollTo(0, scrollToY);
      },
      args: [position]
    });

    await sleep(250);

    const dataUrl = await chrome.tabs.captureVisibleTab(null, {
      format: 'png',
      quality: 100
    });

    images.push({ position, dataUrl });
  }

  await chrome.scripting.executeScript({
    target: { tabId },
    func: (scrollToY) => {
      window.scrollTo(0, scrollToY);
    },
    args: [metrics.scrollY]
  });

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(metrics.innerWidth * metrics.devicePixelRatio);
  canvas.height = Math.round(totalHeight * metrics.devicePixelRatio);

  const ctx = canvas.getContext('2d');

  for (const image of images) {
    const img = await loadImage(image.dataUrl);
    const drawY = Math.round(image.position * metrics.devicePixelRatio);
    ctx.drawImage(img, 0, drawY);
  }

  return canvas.toDataURL('image/png');
}

function loadImage(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (error) => reject(error);
    img.src = dataUrl;
  });
}

// Função que roda na página para coletar dados
function extractPageDebugInfo() {
  const data = {
    url: window.location.href,
    title: document.title,
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent,
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight
    },
    screen: {
      width: window.screen.width,
      height: window.screen.height
    },
    cookies: document.cookie,
    localStorage: { ...localStorage },
    sessionStorage: { ...sessionStorage },
    
    // Dados customizados
    customData: {
      // nuxtAppConfig: window.$nuxt || null,
      // ...
      // Buscar atributos data-* relevantes
      dataAttributes: Array.from(document.querySelectorAll('[data-debug], [data-user-id], [data-session]'))
        .map(el => ({
          tag: el.tagName,
          attributes: Array.from(el.attributes)
            .filter(attr => attr.name.startsWith('data-'))
            .reduce((obj, attr) => {
              obj[attr.name] = attr.value;
              return obj;
            }, {})
        }))
    },
    
    // Console errors (se houver)
    consoleErrors: window.consoleErrors || [],
    
    // Performance metrics
    performance: {
      navigation: performance.getEntriesByType('navigation')[0] || null,
      memory: performance.memory ? {
        usedJSHeapSize: performance.memory.usedJSHeapSize,
        totalJSHeapSize: performance.memory.totalJSHeapSize,
        jsHeapSizeLimit: performance.memory.jsHeapSizeLimit
      } : null
    },
    
    // Meta tags
    metaTags: Array.from(document.querySelectorAll('meta')).map(meta => ({
      name: meta.getAttribute('name'),
      property: meta.getAttribute('property'),
      content: meta.getAttribute('content')
    }))
  };
  
  return data;
}

// Enviar dados para ASC (API simulada)
sendToAscBtn.addEventListener('click', async () => {
  try {
    showStatus('Enviando para ASC...', 'info');
    await sleep(800);
    showStatus('✓ Envio simulado com sucesso!', 'success');
  } catch (error) {
    console.error('Erro ao enviar:', error);
    showStatus('✗ Erro ao enviar', 'error');
  }
});

// Salvar arquivo local com dados coletados
saveLocalBtn.addEventListener('click', () => {
  const report = {
    ...collectedData,
    generatedAt: new Date().toISOString()
  };

  const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `debug-report-${Date.now()}.json`;
  link.click();
  URL.revokeObjectURL(url);

  showStatus('✓ Arquivo salvo!', 'success');
});

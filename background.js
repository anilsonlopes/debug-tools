// Background Service Worker

// Instalar extensão
chrome.runtime.onInstalled.addListener((details) => {
  console.log('Extensão instalada:', details);
  
  if (details.reason === 'install') {
    console.log('Primeira instalação da extensão');
    // Configurações iniciais se necessário
  } else if (details.reason === 'update') {
    console.log('Extensão atualizada');
  }
});

// Listener para mensagens de outros scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Mensagem recebida:', request);
  
  if (request.action === 'collectDebugData') {
    // Processar coleta de dados se necessário
    sendResponse({ success: true });
  }
  
  return true; // Mantém o canal aberto para resposta assíncrona
});

// Listener mantido minimo para reduzir permissoes

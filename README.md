# Debug Tool - Extensao Chrome

Extensao base para Chrome/Chromium que permite capturar screenshots e extrair dados de debug.

## 📋 Funcionalidades

- ✅ Captura de screenshot da aba atual
- ✅ Extracao de dados de debug da pagina (localStorage, cookies, performance, etc)
- ✅ Download de relatorio completo em JSON
- ✅ Interface amigavel e responsiva

## 🚀 Como Instalar

### Modo Desenvolvedor (para testes)

1. Abra o Chrome/Edge/Brave
2. Vá para `chrome://extensions/` (ou `edge://extensions/`)
3. Ative o **Modo do desenvolvedor** (toggle no canto superior direito)
4. Clique em **Carregar sem compactação**
5. Selecione a pasta da extensão

### Para Distribuir aos Clientes

1. **Chrome Web Store**: Publique na loja oficial
2. **Distribuição Privada**: Use políticas de grupo (Enterprise)
3. **Arquivo CRX**: Empacote e distribua manualmente

## 📁 Estrutura de Arquivos

```
extensao/
├── manifest.json          # Configuração da extensão
├── popup.html            # Interface da popup
├── popup.css             # Estilos
├── popup.js              # Lógica da popup
├── background.js         # Service worker
├── icons/                # Icones da extensao
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

## ⚙️ Customizacao

### 1. Coletar Dados Especificos do seu App

Edite a função `extractPageDebugInfo()` em `popup.js`:

```javascript
customData: {
  // Seus dados customizados aqui
  userId: window.yourApp?.user?.id || null,
  tenantId: window.yourApp?.tenant?.id || null,
  appVersion: window.yourApp?.version || null,
  features: window.yourApp?.enabledFeatures || [],
  
  // Exemplo: estado da aplicação
  appState: window.Redux?.getState() || null,
  
  // Exemplo: configurações
  config: window.appConfig || null
}
```

### 2. Adicionar Content Script (opcional)

Se precisar capturar erros de console em tempo real:

**manifest.json:**
```json
"content_scripts": [
  {
    "matches": ["https://seuapp.com/*"],
    "js": ["content.js"],
    "run_at": "document_start"
  }
]
```

**content.js:**
```javascript
// Capturar erros do console
window.consoleErrors = [];
const originalError = console.error;
console.error = function(...args) {
  window.consoleErrors.push({
    timestamp: new Date().toISOString(),
    message: args.join(' ')
  });
  originalError.apply(console, args);
};
```

### 3. Enviar Dados para seu Backend

Adicione em `popup.js`:

```javascript
async function sendToBackend(data) {
  try {
    const response = await fetch('https://api.seuapp.com/debug-report', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer TOKEN_DO_CLIENTE'
      },
      body: JSON.stringify(data)
    });
    
    if (response.ok) {
      showStatus('✓ Dados enviados com sucesso!', 'success');
    }
  } catch (error) {
    console.error('Erro ao enviar:', error);
  }
}
```

### 4. Personalizar Visual

Edite `popup.css` para usar as cores da sua marca:

```css
.btn-primary {
  background: #SUA_COR_PRIMARIA;
}

.btn-secondary {
  background: #SUA_COR_SECUNDARIA;
}
```

## 🔒 Seguranca e Privacidade

### Dados Coletados

A extensão coleta:
- URL da pagina
- LocalStorage e SessionStorage
- Cookies
- User Agent
- Dimensoes da tela
- Performance metrics
- Meta tags

### Boas Praticas

1. **Informe o usuario**: Deixe claro quais dados sao coletados
2. **Nao colete dados sensiveis**: Evite passwords, tokens, dados pessoais
3. **Criptografia**: Se enviar para backend, use HTTPS
4. **LGPD/GDPR**: Adicione politica de privacidade

Veja a politica em [PRIVACY.md](PRIVACY.md).

## 🔐 Permissoes

- `activeTab`: acesso temporario a aba ativa quando o usuario interage com a extensao
- `tabs`: necessaria para consultar a aba ativa e capturar screenshot
- `scripting`: injeta a funcao de coleta de dados na pagina ativa

### Filtrar Dados Sensíveis

```javascript
// Exemplo: remover cookies sensíveis
function sanitizeCookies(cookies) {
  return cookies.replace(/session=[\w]+/g, 'session=REDACTED');
}
```

## 📦 Empacotar para Distribuicao

### Criar arquivo ZIP

```bash
zip -r extensao.zip . -x "*.git*" "*.DS_Store" "README.md"
```

### Publicar na Chrome Web Store

1. Criar conta de desenvolvedor (taxa unica de $5)
2. Acessar https://chrome.google.com/webstore/devconsole
3. Upload do ZIP
4. Preencher detalhes (descricao, screenshots, categoria)
5. Aguardar revisao (1-3 dias)

## ✅ Checklist para publicacao

- Atualizar icones reais em [icons/](icons/)
- Validar permissao minima no manifest
- Atualizar a descricao da Chrome Web Store
- Preparar screenshots da interface
- Publicar junto com a politica de privacidade

## 🛠️ Desenvolvimento

### Testar Mudanças

Após editar arquivos:
1. Vá para `chrome://extensions/`
2. Clique no botão de **reload** da extensão

### Debug

- Popup: Clique direito na popup → Inspecionar
- Background: `chrome://extensions/` → Detalhes → Inspecionar visualizações → service worker
- Console: `F12` na página

## 📊 Exemplo de Dados Coletados

```json
{
  "screenshot": "data:image/png;base64,...",
  "debugInfo": {
    "url": "https://app.seuapp.com/dashboard",
    "title": "Dashboard - Seu App",
    "timestamp": "2026-02-07T10:30:00.000Z",
    "userAgent": "Mozilla/5.0...",
    "viewport": {
      "width": 1920,
      "height": 1080
    },
    "customData": {
      "userId": "12345",
      "tenantId": "acme-corp"
    }
  },
  "timestamp": "2026-02-07T10:30:00.000Z"
}
```

## 🤝 Suporte

Para dúvidas sobre a extensão, consulte:
- [Chrome Extension Documentation](https://developer.chrome.com/docs/extensions/)
- [Manifest V3 Migration](https://developer.chrome.com/docs/extensions/mv3/intro/)

## 📝 Licença

MIT License - personalize conforme necessário

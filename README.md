# Debug Tool — Extensão para Chrome

Extensão base para Chrome/Chromium que ajuda a capturar screenshots e extrair dados de debug da página atual.

---

## ✅ O que ela faz

- Captura de screenshot (parte visível ou página inteira)
- Extração de dados de debug (URL, storage, cookies, performance, etc.)
- Download local de relatório em JSON
- Envio simulado para API (exemplo de integração)

---

## 🚀 Como usar

1. Abra a extensão na barra do navegador  
2. Escolha a opção de captura:
   - **Print da parte visível**
   - **Print da página inteira**
3. Clique em **Extrair dados**  
4. Após a extração, escolha:
   - **Enviar para ASC (simulado)**
   - **Salvar arquivo local**

---

## 📦 Instalação

### ✅ Via Chrome Web Store (recomendado)

1. Acesse a página da extensão na loja  
2. Clique em **Adicionar ao Chrome**  
3. Confirme a instalação  

> *(Inserir o link da loja quando publicado)*

---

### 🛠️ Instalação manual (modo desenvolvedor)

1. Abra `chrome://extensions/`  
2. Ative **Modo do desenvolvedor**  
3. Clique em **Carregar sem compactação**  
4. Selecione a pasta deste projeto  

---

## 📁 Estrutura do projeto

```
extensao-chromium/
├── manifest.json
├── popup.html
├── popup.css
├── popup.js
├── background.js
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

---

## ⚙️ Personalização rápida

### Coletar dados específicos do seu app

Edite a função `extractPageDebugInfo()` em `popup.js`:

```javascript
customData: {
  userId: window.app?.user?.id || null,
  tenantId: window.app?.tenant?.id || null,
  appVersion: window.app?.version || null
}
```

---

### Enviar dados para seu backend

```javascript
async function sendToBackend(data) {
  await fetch('https://api.seuapp.com/debug-report', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
}
```

---

## 🔐 Permissões

- `activeTab` — acesso temporário à aba ativa
- `tabs` — necessário para captura de screenshot
- `scripting` — usado para injetar a coleta de dados

---

## 🧪 Desenvolvimento

Após alterar arquivos:

1. Vá para `chrome://extensions/`  
2. Clique em **Recarregar**  

### Debug rápido

- Popup: clique direito → **Inspecionar**
- Service worker: `chrome://extensions/` → detalhes → **service worker**
- Console da página: `F12`

---

## 📦 Build (ZIP)

```bash
npm run build
```

O ZIP é gerado em `dist/` com o número da versão do `package.json`.

---

## ✅ Checklist para publicação

- Ícones reais em `icons/`
- Nome e descrição consistentes no `manifest.json`
- Screenshots atualizados
- Política de privacidade em `PRIVACY.md`
- ZIP gerado via `npm run build`

---

## 📝 Licença

MIT

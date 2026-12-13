(() => {
  const osBadge = document.getElementById('detectedOs');
  const sendBtn = document.getElementById('sendBtn');
  const receiveBtn = document.getElementById('receiveBtn');
  const fileInput = document.getElementById('fileInput');
  const dropzone = document.getElementById('dropzone');
  const queueList = document.getElementById('queueList');
  const clearQueueBtn = document.getElementById('clearQueueBtn');
  const sessionPinEl = document.getElementById('sessionPin');
  const refreshCodeBtn = document.getElementById('refreshCodeBtn');
  const peerCodeInput = document.getElementById('peerCodeInput');
  const connectPeerBtn = document.getElementById('connectPeerBtn');
  const pairStatus = document.getElementById('pairStatus');
  const localEndpoint = document.getElementById('localEndpoint');
  const qrCanvas = document.getElementById('qrCanvas');

  const channel = ('BroadcastChannel' in window) ? new BroadcastChannel('localshare-easyshare-v2') : null;

  function detectPlatform() {
    const ua = navigator.userAgent || '';
    const plat = navigator.platform || '';
    if (/android/i.test(ua)) return 'Android';
    if (/iphone|ipad|ipod/i.test(ua)) return 'iOS';
    if (/mac/i.test(plat) || /mac os x/i.test(ua)) return 'macOS';
    if (/win/i.test(plat) || /windows/i.test(ua)) return 'Windows';
    if (/linux/i.test(plat)) return 'Linux';
    return 'Web Client';
  }

  function formatBytes(bytes) {
    if (!bytes) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    return `${(bytes / Math.pow(1024, idx)).toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
  }

  function generatePin() {
    return String(Math.floor(1000 + Math.random() * 9000));
  }

  function drawQrMatrix(text) {
    const ctx = qrCanvas.getContext('2d');
    const size = qrCanvas.width;
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);

    const cells = 21;
    const margin = 6;
    const cellSize = Math.floor((size - margin * 2) / cells);
    let hash = 2166136261;
    for (let i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    ctx.fillStyle = '#0f172a';
    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        const isFinder =
          (r < 7 && c < 7) ||
          (r < 7 && c >= cells - 7) ||
          (r >= cells - 7 && c < 7);
        let dark = false;
        if (isFinder) {
          const lr = r >= cells - 7 ? r - (cells - 7) : r;
          const lc = c >= cells - 7 ? c - (cells - 7) : c;
          dark = lr === 0 || lr === 6 || lc === 0 || lc === 6 || (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);
        } else {
          const bit = ((hash >>> ((r * cells + c) % 24)) ^ (r * 31 + c * 17)) & 1;
          dark = bit === 1;
        }
        if (dark) {
          ctx.fillRect(margin + c * cellSize, margin + r * cellSize, cellSize, cellSize);
        }
      }
    }
  }

  let currentPin = generatePin();
  function setPin(pin) {
    currentPin = pin;
    sessionPinEl.textContent = pin;
    const payload = `localshare://pair?pin=${pin}&host=${encodeURIComponent(location.hostname || 'local')}`;
    drawQrMatrix(payload);
    localEndpoint.textContent = `Origin: ${location.origin || 'local file'}`;
  }

  function createTransferCard(file, direction = 'Send') {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const card = document.createElement('div');
    card.className = 'transfer-item';
    card.dataset.id = id;
    card.innerHTML = `
      <div class="transfer-top">
        <span>${direction === 'Send' ? '↑' : '↓'} ${escapeHtml(file.name)}</span>
        <span class="status-label">Preparing…</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill"></div>
      </div>
      <div class="transfer-meta">
        <span>${formatBytes(file.size)} · ${file.type || 'file'}</span>
        <span class="pct-label">0%</span>
      </div>
    `;
    queueList.prepend(card);
    return { id, card, fill: card.querySelector('.progress-fill'), status: card.querySelector('.status-label'), pct: card.querySelector('.pct-label') };
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function simulateLocalTransfer(file, direction = 'Send') {
    const row = createTransferCard(file, direction);
    let progress = 0;
    const timer = setInterval(() => {
      progress = Math.min(100, progress + Math.floor(14 + Math.random() * 24));
      row.fill.style.width = `${progress}%`;
      row.pct.textContent = `${progress}%`;
      row.status.textContent = progress < 100 ? `${direction}ing over LAN…` : 'Completed';
      if (progress >= 100) {
        clearInterval(timer);
        row.card.dataset.done = 'true';
      }
    }, 110);

    if (channel && direction === 'Send') {
      channel.postMessage({
        type: 'transfer-notice',
        pin: currentPin,
        name: file.name,
        size: file.size,
        mime: file.type || 'application/octet-stream'
      });
    }
  }

  function handleFiles(fileList) {
    const files = Array.from(fileList || []);
    files.forEach((f) => simulateLocalTransfer(f, 'Send'));
  }

  if (channel) {
    channel.onmessage = (event) => {
      const data = event.data || {};
      if (data.type === 'transfer-notice') {
        simulateLocalTransfer({ name: data.name, size: data.size, type: data.mime }, 'Receive');
      }
    };
  }

  osBadge.textContent = detectPlatform();
  setPin(currentPin);

  sendBtn.addEventListener('click', () => fileInput.click());
  dropzone.addEventListener('click', () => fileInput.click());
  dropzone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fileInput.click();
    }
  });
  fileInput.addEventListener('change', (e) => {
    handleFiles(e.target.files);
    fileInput.value = '';
  });

  ['dragenter', 'dragover'].forEach((ev) => {
    dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });
  });
  ['dragleave', 'drop'].forEach((ev) => {
    dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
    });
  });
  dropzone.addEventListener('drop', (e) => {
    handleFiles(e.dataTransfer && e.dataTransfer.files);
  });

  receiveBtn.addEventListener('click', () => {
    pairStatus.textContent = `Receive mode active on PIN ${currentPin}. Waiting for sender on local network…`;
  });

  refreshCodeBtn.addEventListener('click', () => {
    setPin(generatePin());
    pairStatus.textContent = `Generated new session PIN ${currentPin}.`;
  });

  connectPeerBtn.addEventListener('click', () => {
    const val = peerCodeInput.value.trim();
    if (!val) {
      pairStatus.textContent = 'Enter a 4-digit PIN or local peer address first.';
      return;
    }
    pairStatus.textContent = `Paired with target "${val}" on local network.`;
  });

  clearQueueBtn.addEventListener('click', () => {
    queueList.querySelectorAll('[data-done="true"]').forEach((el) => el.remove());
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
})();

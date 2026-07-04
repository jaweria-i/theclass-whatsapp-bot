const socket = io();

const statusText = document.getElementById('statusText');
const statusBadge = document.getElementById('statusBadge');
const rollcallHint = document.getElementById('rollcallHint');
const qrFrame = document.getElementById('qrFrame');
const qrImage = document.getElementById('qrImage');
const qrPlaceholder = document.getElementById('qrPlaceholder');
const qrSteps = document.getElementById('qrSteps');
const readyBadge = document.getElementById('readyBadge');
const registerBody = document.getElementById('registerBody');
const registerEmpty = document.getElementById('registerEmpty');
const entryCount = document.getElementById('entryCount');

let count = 0;

function setStatus(status) {
  const isReady = status === 'ready';
  const isQr = status === 'qr';
  
  // Status text
  statusText.textContent = isReady ? 'Online' : isQr ? 'Scan QR' : 'Connecting...';
  
  // QR
  qrImage.style.display = isQr ? 'block' : 'none';
  qrPlaceholder.style.display = isQr ? 'none' : 'flex';
  qrFrame.className = 'qr-box' + (isQr ? ' active' : '');
  
  // Steps
  qrSteps.style.display = isReady ? 'none' : 'flex';
  
  // Ready badge
  readyBadge.className = 'ready-badge' + (isReady ? ' show' : '');
  
  // Status badge
  if (statusBadge) {
    statusBadge.textContent = isReady ? '● Online' : '○ Offline';
    statusBadge.className = 'value ' + (isReady ? 'online' : '');
  }
  
  // Hint
  rollcallHint.textContent = 
    isReady ? '✅ Bot is active' :
    isQr ? '📱 Scan QR to connect' :
    '⏳ Connecting...';
}

// Socket events
socket.on('qr', (data) => {
  setStatus('qr');
  qrImage.src = data.qr || data;
});

socket.on('ready', () => {
  setStatus('ready');
});

socket.on('status', (status) => {
  setStatus(status);
});

socket.on('message', (data) => {
  count++;
  entryCount.textContent = count;
  
  registerEmpty.style.display = 'none';
  
  const isOutgoing = data.from === 'bot' || data.from === 'You';
  const msgDiv = document.createElement('div');
  msgDiv.className = 'msg-item ' + (isOutgoing ? 'outgoing' : 'incoming');
  
  const time = new Date(data.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  
  msgDiv.innerHTML = `
    <div class="msg-bubble">
      <div class="text">${data.message || data.body || ''}</div>
      <div class="meta">
        <span class="from">${data.from || 'Unknown'}</span>
        <span class="time">${time}</span>
        ${data.reply ? `<span class="reply-badge">✓ ${data.reply}</span>` : ''}
      </div>
    </div>
  `;
  
  registerBody.appendChild(msgDiv);
  msgDiv.scrollIntoView({ behavior: 'smooth', block: 'end' });
});

socket.on('disconnect', () => {
  setStatus('disconnected');
});

setStatus('starting');
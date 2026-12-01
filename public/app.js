
const statusEl = document.getElementById('status');
const qrEl = document.getElementById('qr');

const connectionStat = document.getElementById('connectionStat');
const groupStat = document.getElementById('groupStat');
const systemStat = document.getElementById('systemStat');
const connectionBadge = document.getElementById('connectionBadge');

function formatConnection(state) {
  const states = {
    open: 'Online',
    connecting: 'Connecting',
    close: 'Disconnected',
    disconnected: 'Disconnected',
    loggedOut: 'Logged out',
    error: 'Error'
  };

  return states[state] || state || 'Unknown';
}

async function refresh() {
  try {
    const response = await fetch('/api/status', {
      cache: 'no-store'
    });

    if (!response.ok) {
      throw new Error('Server tidak merespons');
    }

    const data = await response.json();
    const connection = formatConnection(data.connection);

    statusEl.textContent = `Koneksi: ${connection}`;
    connectionStat.textContent = connection;
    connectionBadge.textContent = connection;
    groupStat.textContent = String(data.groups ?? 0);
    systemStat.textContent = 'Ready';

    if (data.qrDataUrl) {
      qrEl.src = data.qrDataUrl;
      qrEl.hidden = false;
    } else {
      qrEl.removeAttribute('src');
      qrEl.hidden = true;
    }

  } catch (error) {
    statusEl.textContent = 'Gagal mengambil status server';
    connectionStat.textContent = 'Unavailable';
    connectionBadge.textContent = 'Unavailable';
    systemStat.textContent = 'Error';
  }
}

document.getElementById('refresh').addEventListener('click', refresh);

document.getElementById('save').addEventListener('click', async () => {
  const groupId = document.getElementById('groupId').value.trim();
  const result = document.getElementById('result');

  if (!groupId.endsWith('@g.us')) {
    result.textContent = 'ID grup harus berakhiran @g.us';
    return;
  }

  const body = {
    welcome: document.getElementById('welcome').checked,
    goodbye: document.getElementById('goodbye').checked
  };

  try {
    const response = await fetch(
      '/api/settings/' + encodeURIComponent(groupId),
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      }
    );

    if (!response.ok) {
      throw new Error('Gagal menyimpan');
    }

    result.textContent = 'Pengaturan berhasil disimpan.';
    await refresh();

  } catch (error) {
    result.textContent = 'Gagal menyimpan pengaturan.';
  }
});

refresh();
setInterval(refresh, 10000);
  

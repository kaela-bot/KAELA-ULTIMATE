const statusEl = document.getElementById('status');
const qrEl = document.getElementById('qr');

async function refresh() {
  try {
    const response = await fetch('/api/status');
    const data = await response.json();

    statusEl.textContent =
      `Koneksi: ${data.connection} • Grup tersimpan: ${data.groups}`;

    if (data.qrDataUrl) {
      qrEl.src = data.qrDataUrl;
      qrEl.hidden = false;
    } else {
      qrEl.hidden = true;
    }
  } catch {
    statusEl.textContent = 'Gagal mengambil status server';
  }
}

document.getElementById('refresh').onclick = refresh;

document.getElementById('save').onclick = async () => {
  const groupId =
    document.getElementById('groupId').value.trim();

  const result = document.getElementById('result');

  if (!groupId.endsWith('@g.us')) {
    result.textContent =
      'ID grup harus berakhiran @g.us';
    return;
  }

  const body = {
    welcome: document.getElementById('welcome').checked,
    goodbye: document.getElementById('goodbye').checked
  };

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

  result.textContent = response.ok
    ? 'Pengaturan berhasil disimpan.'
    : 'Gagal menyimpan pengaturan.';
};

refresh();

setInterval(refresh, 10000);

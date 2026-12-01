const sharp = require('sharp');

function escapeXml(value = '') {
  return String(value).replace(/[<>&'"]/g, ch => ({
    '<': '&lt;',
    '>': '&gt;',
    '&': '&amp;',
    "'": '&apos;',
    '"': '&quot;'
  }[ch]));
}

async function makeCard({
  photoBuffer,
  memberName,
  groupName,
  memberCount,
  type
}) {
  const isWelcome = type === 'welcome';
  const title = isWelcome ? 'WELCOME' : 'GOODBYE';
  const subtitle = isWelcome
    ? 'A new story begins here'
    : 'Thank you for being part of us';

  const safeName = escapeXml(memberName || 'Teman baru');
  const safeGroup = escapeXml(groupName || 'Grup WhatsApp');

  const bg1 = isWelcome ? '#6ecbff' : '#392b57';
  const bg2 = isWelcome ? '#e9f8ff' : '#171526';
  const accent = isWelcome ? '#ffffff' : '#d9c9ff';

  let avatar = '';

  if (photoBuffer) {
    try {
      const circular = await sharp(photoBuffer)
        .resize(220, 220, { fit: 'cover' })
        .png()
        .toBuffer();

      avatar = `
        <image
          href="data:image/png;base64,${circular.toString('base64')}"
          x="402"
          y="170"
          width="220"
          height="220"
          clip-path="url(#circle)"
        />
      `;
    } catch {}
  }

  if (!avatar) {
    avatar = `
      <circle cx="512" cy="280" r="108"
        fill="#ffffff" opacity=".9"/>
      <text x="512" y="310"
        text-anchor="middle"
        font-size="92"
        fill="${bg1}"
        font-family="Arial">✦</text>
    `;
  }

  const countText = memberCount
    ? `${memberCount} anggota`
    : 'Komunitas KAELA';

  const svg = `
  <svg width="1024" height="600"
    xmlns="http://www.w3.org/2000/svg">

    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop stop-color="${bg1}"/>
        <stop offset="1" stop-color="${bg2}"/>
      </linearGradient>

      <clipPath id="circle">
        <circle cx="512" cy="280" r="106"/>
      </clipPath>
    </defs>

    <rect width="1024" height="600"
      rx="42" fill="url(#bg)"/>

    <circle cx="80" cy="80" r="100"
      fill="#fff" opacity=".10"/>

    <circle cx="950" cy="520" r="170"
      fill="#fff" opacity=".08"/>

    <text x="512" y="105"
      text-anchor="middle"
      font-family="Arial"
      font-size="64"
      font-weight="bold"
      letter-spacing="8"
      fill="${accent}">${title}</text>

    ${avatar}

    <text x="512" y="445"
      text-anchor="middle"
      font-family="Arial"
      font-size="43"
      font-weight="bold"
      fill="#fff">${safeName}</text>

    <text x="512" y="495"
      text-anchor="middle"
      font-family="Arial"
      font-size="25"
      fill="#fff">${safeGroup}</text>

    <text x="512" y="540"
      text-anchor="middle"
      font-family="Arial"
      font-size="20"
      fill="${accent}">
      ${subtitle} • ${escapeXml(countText)}
    </text>

  </svg>
  `;

  return sharp(Buffer.from(svg))
    .png()
    .toBuffer();
}

module.exports = { makeCard };

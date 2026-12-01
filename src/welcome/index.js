const { makeCard } = require('./card');
const { getGroupSettings } = require('../store');

async function handleParticipantsUpdate(sock, update) {
  const { id: groupId, participants = [], action } = update;

  if (!groupId || !groupId.endsWith('@g.us')) return;
  if (!['add', 'remove'].includes(action)) return;

  const settings = getGroupSettings(groupId);

  const enabled = action === 'add'
    ? settings.welcome
    : settings.goodbye;

  if (!enabled) return;

  let metadata;

  try {
    metadata = await sock.groupMetadata(groupId);
  } catch {
    metadata = {
      subject: 'Grup WhatsApp',
      participants: []
    };
  }

  for (const jid of participants) {
    const memberName = jid.split('@')[0];

    let photoBuffer = null;

    try {
      const url = await sock.profilePictureUrl(jid, 'image');
      const response = await fetch(url);

      if (response.ok) {
        photoBuffer = Buffer.from(
          await response.arrayBuffer()
        );
      }
    } catch {}

    const type = action === 'add'
      ? 'welcome'
      : 'goodbye';

    const image = await makeCard({
      photoBuffer,
      memberName,
      groupName: metadata.subject,
      memberCount: metadata.participants?.length,
      type
    });

    const caption = action === 'add'
      ? `Halo @${memberName}! Selamat datang di *${metadata.subject}* 🌸`
      : `Sampai jumpa @${memberName}. Terima kasih sudah menjadi bagian dari *${metadata.subject}* 💜`;

    await sock.sendMessage(groupId, {
      image,
      caption,
      mentions: [jid]
    }).catch(err => {
      console.error('[WELCOME]', err.message);
    });
  }
}

module.exports = { handleParticipantsUpdate };

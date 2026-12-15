import { Client, GatewayIntentBits, Events } from 'discord.js';

const TOKEN = process.env.DISCORD_TOKEN;
const CHANNEL_ID = '1238957654332670022';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers // Обязательно должно быть включено в Discord Developer Portal
  ]
});

async function sendComponentV2Message(payload) {
  try {
    const response = await fetch(`https://discord.com` + `/api/v10/channels/${CHANNEL_ID}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bot ${TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Ошибка Discord API (${response.status}):`, errorText);
    }
  } catch (err) {
    console.error('Ошибка сети при отправке сообщения:', err);
  }
}

// Событие: Новый участник зашёл на сервер
client.on(Events.GuildMemberAdd, async (member) => {
  const payload = {
    flags: 32768,
    components: [
      {
        type: 17,
        components: [
          {
            type: 10,
            content: `### Greetings <@${member.id}> ! Nice to having you there.\n\nWe are still setting up this server for your convenience. We recommend that you start with the <#1263655414449307658> channel.\n\nUse command \`/bump\` by <@235148962103951360> and <@1222548162741538938> to granted <@&1239000770331017306> role and access to [🔒︎**devlog**](https://discord.com/channels/1236606426865078354/1263655414449307658/1497887885146329189) for limited time.`
          }
        ]
      }
    ],
    allowed_mentions: {
      users: [member.id]
    }
  };

  await sendComponentV2Message(payload);
});

// Событие: Участник вышел с сервера
client.on(Events.GuildMemberRemove, async (member) => {
  const memberCount = member.guild.memberCount;
  const userDisplay = `<@${member.id}> (**${member.user.username}**)`;

  const payload = {
    flags: 32768,
    components: [
      {
        type: 17,
        components: [
          {
            type: 10,
            content: `<:left:1579879032852582410>\n### It seems ${userDisplay} has left us... We are now ${memberCount}\n\n-# Unfortunately, he lost his **paid role** because he needs to be on this server in order to maintain paid access on the servers of our projects.`
          }
        ]
      }
    ],
    allowed_mentions: {
      parse: []
    }
  };

  await sendComponentV2Message(payload);
});

client.once(Events.ClientReady, (c) => {
  console.log(`Бот запущен как ${c.user.tag}`);
});

client.login(TOKEN);

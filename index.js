require('dotenv').config(); // قراءة التوكن من ملف .env
const { Client, GatewayIntentBits } = require('discord.js');
const { joinVoiceChannel } = require('@discordjs/voice');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildVoiceStates
    ]
});

const TOKEN = process.env.TOKEN;

client.once('ready', () => {
    console.log(`✅ Logged in as ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
    if (message.author.bot) return;

    if (message.content === '!j') {
        const memberVoiceChannel = message.member.voice.channel;
        if (!memberVoiceChannel) {
            return message.reply("❌ ادخل روم صوتي أولاً");
        }

        joinVoiceChannel({
            channelId: memberVoiceChannel.id,
            guildId: message.guild.id,
            adapterCreator: message.guild.voiceAdapterCreator,
            selfDeaf: false
        });

        message.reply("🎧 دخلت الروم الصوتي!");
    }
});

client.login(TOKEN);

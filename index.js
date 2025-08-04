require('dotenv').config();

const { Client, GatewayIntentBits } = require('discord.js');
const { joinVoiceChannel, createAudioPlayer, createAudioResource, AudioPlayerStatus } = require('@discordjs/voice');
const ytdl = require('@distube/ytdl-core');
const ytSearch = require('yt-search');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

const prefix = '!';

// ✅ نقرأ التوكن من ملف .env
const TOKEN = process.env.DISCORD_TOKEN;

client.on('ready', () => {
    console.log(`✅ Logged in as ${client.user.tag}`);
});

client.on('messageCreate', async message => {
    if (!message.content.startsWith(prefix) || message.author.bot) return;

    const args = message.content.slice(prefix.length).trim().split(/ +/);
    const command = args.shift().toLowerCase();

    if (command === 'play') {
        const voiceChannel = message.member.voice.channel;
        if (!voiceChannel) return message.reply('🎤 لازم تكون في روم صوتي أول!');
        if (!args.length) return message.reply('🎵 اكتب اسم الأغنية أو رابطها');

        let songUrl;
        if (ytdl.validateURL(args[0])) {
            songUrl = args[0];
        } else {
            const { videos } = await ytSearch(args.join(' '));
            if (!videos.length) return message.reply('❌ ما لقيت المقطع');
            songUrl = videos[0].url;
        }

        const connection = joinVoiceChannel({
            channelId: voiceChannel.id,
            guildId: message.guild.id,
            adapterCreator: message.guild.voiceAdapterCreator
        });

        const stream = ytdl(songUrl, { filter: 'audioonly', highWaterMark: 1 << 25 });
        const resource = createAudioResource(stream);
        const player = createAudioPlayer();

        player.play(resource);
        connection.subscribe(player);

        message.reply(`▶️ شغال: ${songUrl}`);

        player.on(AudioPlayerStatus.Idle, () => {
            connection.destroy();
            message.channel.send('✅ انتهى التشغيل');
        });
    }

    if (command === 'stop') {
        const voiceChannel = message.member.voice.channel;
        if (!voiceChannel) return message.reply('🎤 لازم تكون في روم صوتي!');
        message.reply('⏹️ تم الإيقاف والخروج');
        try {
            const connection = joinVoiceChannel({
                channelId: voiceChannel.id,
                guildId: message.guild.id,
                adapterCreator: message.guild.voiceAdapterCreator
            });
            connection.destroy();
        } catch {
            message.reply('❌ ما في اتصال عشان يتم إيقافه');
        }
    }
});

client.login(TOKEN);

const { Client, GatewayIntentBits, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { joinVoiceChannel, createAudioPlayer, createAudioResource, StreamType, AudioPlayerStatus } = require('@discordjs/voice');
const ytDlp = require('yt-dlp-exec');
const { PassThrough } = require('stream');
const { spawn } = require('child_process');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildVoiceStates,
    ]
});

// Global Kontrol Değişkenleri
let resource;
let player;
let lastHighVolume = 0.5;
let isFading = false;

client.once('clientReady', () => {
    console.log(`✅ ${client.user.tag} aktif! PalaFM yayına hazır.`);
});

client.on('messageCreate', async (message) => {
    if (message.author.bot || !message.content.startsWith('!oynat')) return;

    const args = message.content.split(' ').slice(1).join(' ').trim();
    const channel = message.member.voice.channel;

    if (!args) return message.reply("⚠️ Lütfen bir şarkı adı veya link gönder!");
    if (!channel) return message.reply("⚠️ Önce bir ses kanalına girmelisin!");

    const connection = joinVoiceChannel({
        channelId: channel.id,
        guildId: message.guild.id,
        adapterCreator: message.guild.voiceAdapterCreator,
    });

    try {
        const ytDlpProcess = spawn('./yt-dlp.exe', [
        args,
        '-o', '-',                // Çıktıyı stdout'a ver
        '-f', 'bestaudio/best',   // En iyi sesi seç
        '--quiet',                // Gereksiz logları kapat
        '--no-playlist'           // Sadece tek video oynat
        ]);

        // Hata kontrolü için (Önemli)
        ytDlpProcess.on('error', (err) => {
            console.error('yt-dlp.exe başlatılamadı:', err);
        });

        resource = createAudioResource(ytDlpProcess.stdout, {
            inputType: StreamType.Arbitrary,
            inlineVolume: true
        });

        resource.volume.setVolume(lastHighVolume);
        player = createAudioPlayer();
        player.play(resource);
        connection.subscribe(player);

         // Kontrol Paneli (Butonlar)
        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder().setCustomId('vol_down').setLabel('-%10').setStyle(ButtonStyle.Secondary),
                new ButtonBuilder().setCustomId('vol_up').setLabel('+%10').setStyle(ButtonStyle.Secondary),
                new ButtonBuilder().setCustomId('fade_down').setLabel('Yavaşça Kıs (%10)').setStyle(ButtonStyle.Danger),
                new ButtonBuilder().setCustomId('fade_up').setLabel('Eskiye Döndür').setStyle(ButtonStyle.Success),
            );

        await message.reply({ 
            content: `🎵 **PalaFM Yayında!**\nŞarkı: *${args}*\nSes seviyesini butonlarla yönetebilirsin.`, 
            components: [row] 
        });


    } catch (error) {
        console.error("Yayın Hatası:", error);
        message.reply("❌ Ses akışı oluşturulamadı. yt-dlp.exe'nin klasörde olduğundan emin ol.");
    }
});

// Buton Etkileşimleri (Interaction Handler)
client.on('interactionCreate', async (interaction) => {
    if (!interaction.isButton()) return;
    if (!resource) return interaction.reply({ content: "Şu an aktif bir yayın yok!", ephemeral: true });

    const fadeVolume = (targetVolume, duration = 100) => {
        if (isFading) return;
        isFading = true;
        const step = 0.01;
        const currentVol = resource.volume.volume;
        const intervalTime = duration / (Math.abs(currentVol - targetVolume) / step);

        const interval = setInterval(() => {
            let nextVol = resource.volume.volume;
            if (nextVol < targetVolume) nextVol = Math.min(nextVol + step, targetVolume);
            else nextVol = Math.max(nextVol - step, targetVolume);

            resource.volume.setVolume(nextVol);
            if (nextVol === targetVolume) {
                clearInterval(interval);
                isFading = false;
            }
        }, intervalTime);
    };

    if (interaction.customId === 'vol_up') {
        const newVol = Math.min(resource.volume.volume + 0.1, 1.0);
        resource.volume.setVolume(newVol);
        lastHighVolume = newVol;
        await interaction.deferUpdate();
    }

    if (interaction.customId === 'vol_down') {
        const newVol = Math.max(resource.volume.volume - 0.1, 0.0);
        resource.volume.setVolume(newVol);
        lastHighVolume = newVol;
        await interaction.deferUpdate();
    }

    if (interaction.customId === 'fade_down') {
        fadeVolume(0.1);
        await interaction.deferUpdate();
    }

    if (interaction.customId === 'fade_up') {
        fadeVolume(lastHighVolume);
        await interaction.deferUpdate();
    }
});

client.login('***');
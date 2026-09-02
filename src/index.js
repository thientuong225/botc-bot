/**
 * index.js
 * ---------------------------------------------
 * Điểm khởi chạy chính của bot. Nhiệm vụ:
 *   1. Đọc biến môi trường (.env)
 *   2. Nạp toàn bộ slash command trong thư mục /commands vào Collection
 *   3. Đăng nhập bot và lắng nghe sự kiện interactionCreate để thực thi lệnh
 */

require('dotenv').config();

const http = require('node:http');
const https = require('node:https');
const dns = require('node:dns');
const fs = require('node:fs');
const path = require('node:path');
const { Client, GatewayIntentBits, Collection, Events } = require('discord.js');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,   // Cần để MessageCollector hoạt động
        GatewayIntentBits.MessageContent,  // Cần để đọc nội dung tin nhắn "." và "like"
        GatewayIntentBits.GuildMembers,    // Cần để lấy displayName (nickname) chính xác
    ],
});

// Collection lưu toàn bộ slash command: key = tên lệnh, value = module lệnh
client.commands = new Collection();

const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter((file) => file.endsWith('.js'));

for (const file of commandFiles) {
    const command = require(path.join(commandsPath, file));
    if ('data' in command && 'execute' in command) {
        client.commands.set(command.data.name, command);
    } else {
        console.warn(`[CẢNH BÁO] Lệnh tại ${file} thiếu thuộc tính "data" hoặc "execute".`);
    }
}

// Khi bot online thành công
client.once(Events.ClientReady, (readyClient) => {
    console.log(`✅ Bot đã sẵn sàng! Đăng nhập với tên: ${readyClient.user.tag}`);
});

// Xử lý mọi slash command được gọi
client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);
    if (!command) {
        console.error(`Không tìm thấy lệnh khớp với ${interaction.commandName}.`);
        return;
    }

    try {
        await command.execute(interaction);
    } catch (error) {
        console.error(`Lỗi khi thực thi lệnh /${interaction.commandName}:`, error);

        const errorPayload = {
            content: '❌ Đã xảy ra lỗi khi thực thi lệnh này!',
            ephemeral: true,
        };

        if (interaction.replied || interaction.deferred) {
            await interaction.followUp(errorPayload).catch(() => {});
        } else {
            await interaction.reply(errorPayload).catch(() => {});
        }
    }
});

// =========================
// HTTP SERVER CHO RENDER
// =========================

const PORT = process.env.PORT || 10000;

const server = http.createServer((req, res) => {
    if (req.url === '/health') {
        res.writeHead(200, {
            'Content-Type': 'text/plain; charset=utf-8'
        });
        res.end('BOTC Bot is online!');
        return;
    }

    res.writeHead(200, {
        'Content-Type': 'text/plain; charset=utf-8'
    });
    res.end('BOTC Discord Bot is running!');
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`🌐 HTTP server đang chạy tại port ${PORT}`);
});

// =========================
// DISCORD DEBUG
// =========================

console.log(
    '🔍 DISCORD_TOKEN:',
    process.env.DISCORD_TOKEN ? 'ĐÃ CÓ' : '❌ KHÔNG CÓ'
);

// Discord Gateway debug
client.on(Events.Debug, (message) => {
    console.log(`🔵 DISCORD DEBUG: ${message}`);
});

client.on(Events.Warn, (message) => {
    console.warn(`⚠️ DISCORD WARN: ${message}`);
});

client.on(Events.Error, (error) => {
    console.error('❌ DISCORD CLIENT ERROR:', error);
});

client.on(Events.ShardError, (error) => {
    console.error('❌ DISCORD SHARD ERROR:', error);
});

client.on(Events.ShardDisconnect, (event, shardId) => {
    console.error(
        `🔌 DISCORD SHARD DISCONNECT: shard=${shardId}`,
        event
    );
});

client.on(Events.ShardReconnecting, (shardId) => {
    console.log(
        `🔄 DISCORD SHARD RECONNECTING: shard=${shardId}`
    );
});

// Kiểm tra nếu sau 60 giây vẫn chưa kết nối được Discord
setTimeout(() => {
    if (!client.isReady()) {
        console.error(
            '🚨 DISCORD CHƯA READY SAU 60 GIÂY!'
        );
    }
}, 60000);
// =========================
// TEST KẾT NỐI DISCORD
// =========================

dns.lookup('gateway.discord.gg', (error, address, family) => {
    if (error) {
        console.error('❌ DNS GATEWAY ERROR:', error);
    } else {
        console.log(
            `🌐 Discord Gateway DNS OK: ${address} (IPv${family})`
        );
    }
});

https.get('https://discord.com/api/v10/gateway', (res) => {
    console.log(
        `🌐 Discord API HTTPS status: ${res.statusCode}`
    );

    res.on('data', () => {});
}).on('error', (error) => {
    console.error(
        '❌ Discord API HTTPS ERROR:',
        error
    );
});
// =========================
// KIỂM TRA DISCORD GATEWAY
// =========================

https.get('https://discord.com/api/v10/gateway/bot', {
    headers: {
        Authorization: `Bot ${process.env.DISCORD_TOKEN}`
    }
}, (res) => {

    console.log(
        `🤖 Discord Gateway Bot API status: ${res.statusCode}`
    );

    let data = '';

    res.on('data', (chunk) => {
        data += chunk;
    });

    res.on('end', () => {
        console.log(
            '🤖 Discord Gateway Bot response:',
            data
        );
    });

}).on('error', (error) => {

    console.error(
        '❌ Discord Gateway Bot API ERROR:',
        error
    );

});
console.log('🚀 Đang gọi client.login()...');

// =========================
// DISCORD LOGIN
// =========================

client.login(process.env.DISCORD_TOKEN)
    .then(() => {
        console.log('🔑 Discord login request sent');
    })
    .catch((error) => {
        console.error('❌ DISCORD LOGIN ERROR:', error);
    });
// ============================================================
// TỰ ĐỘNG CẢM ƠN NGƯỜI ĐEO SERVER TAG
// ============================================================

client.on(Events.UserUpdate, async (oldUser, newUser) => {
    try {


        const primaryGuild = newUser.primaryGuild;

        // Không có thông tin Server Tag
        if (!primaryGuild) {
            return;
        }

        const serverId = process.env.SERVER_TAG_GUILD_ID;

        // Kiểm tra user đang đeo tag của server mình
        const isWearingOurTag =
            primaryGuild.identityEnabled === true &&
            primaryGuild.identityGuildId === serverId;

        if (!isWearingOurTag) {
            return;
        }

        // Cache chống spam
        if (!client.serverTagUsers) {
            client.serverTagUsers = new Set();
        }

        // Đã cảm ơn rồi
        if (client.serverTagUsers.has(newUser.id)) {
            return;
        }

        // Đánh dấu đã cảm ơn
        client.serverTagUsers.add(newUser.id);

        // Lấy channel
        const channel = await client.channels.fetch(
            process.env.THANK_CHANNEL_ID
        );

        if (!channel || !channel.isTextBased()) {
            console.error(
                ' THANK_CHANNEL_ID không phải channel text.'
            );
            return;
        }

const { EmbedBuilder } = require('discord.js');

const embed = new EmbedBuilder()
    .setColor('#5865F2')
    .setDescription(
        `${newUser} cảm ơn bạn đã đeo tag của server!\n\n` +

        `[🚨](https://discord.com/assets/8d433206d7a0fe81.svg) ` +
        `**MỌI NGƯỜI DỪNG HẾT VIỆC ĐANG LÀM LẠI.**\n\n` +

        `Cảm ơn cậu đã đeo Server Tag của **Trivial's Murder**. ` +
        `Xin phép gửi tặng cậu một cái ôm nhaa ` +
        `<:MT04:1542495411183423569>\n\n` +

        `Server xin cúi đầu cảm tạ.\n\n` +

        `[👑](https://discord.com/assets/b09a9a54f8e34d23.svg) ` +
        `Thay mặt toàn thể server, ban quản trị, hội đồng nhân dân, ` +
        `Liên Hợp Quốc và những người đang online lúc này:\n\n` +

        `**XIN CHÂN THÀNH CẢM ƠN.**`
    );

await channel.send({
    embeds: [embed],
    allowedMentions: {
        users: [newUser.id]
    }
});



    } catch (error) {
        console.error(
            ' Lỗi Server Tag:',
            error
        );
    }
});
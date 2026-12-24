/**
 * index.js
 * ---------------------------------------------
 * Điểm khởi chạy chính của bot. Nhiệm vụ:
 *   1. Đọc biến môi trường (.env)
 *   2. Nạp toàn bộ slash command trong thư mục /commands vào Collection
 *   3. Đăng nhập bot và lắng nghe sự kiện interactionCreate để thực thi lệnh
 *   4. Mở HTTP server nhỏ cho hosting và bật lời cảm ơn Server Tag (nếu có cấu hình)
 */

require('dotenv').config();

const fs = require('node:fs');
const path = require('node:path');
const { Client, GatewayIntentBits, Collection, Events } = require('discord.js');
const { startHealthServer } = require('./healthServer');
const { registerServerTagThanks } = require('./serverTag');

if (!process.env.DISCORD_TOKEN) {
    console.error('❌ Thiếu DISCORD_TOKEN. Hãy copy .env.example thành .env rồi điền token của bot.');
    process.exit(1);
}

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

client.on(Events.Warn, (message) => console.warn('⚠️ Discord cảnh báo:', message));
client.on(Events.Error, (error) => console.error('❌ Lỗi Discord client:', error));

registerServerTagThanks(client);
startHealthServer();

client.login(process.env.DISCORD_TOKEN).catch((error) => {
    console.error('❌ Không đăng nhập được Discord:', error);
});

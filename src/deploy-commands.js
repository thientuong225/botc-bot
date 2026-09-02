/**
 * deploy-commands.js
 * ---------------------------------------------
 * Script dùng để đăng ký (deploy) toàn bộ slash command lên Discord API.
 * Chạy: node src/deploy-commands.js
 *
 * Nếu có GUILD_ID trong .env -> đăng ký riêng cho 1 server (cập nhật gần như tức thì, dùng khi test).
 * Nếu không có GUILD_ID -> đăng ký global (áp dụng cho mọi server bot có mặt, nhưng mất tối đa ~1h để cập nhật).
 */

require('dotenv').config();
const fs = require('node:fs');
const path = require('node:path');
const { REST, Routes } = require('discord.js');

const commands = [];
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter((file) => file.endsWith('.js'));

for (const file of commandFiles) {
    const command = require(path.join(commandsPath, file));
    if ('data' in command) {
        commands.push(command.data.toJSON());
    }
}

const rest = new REST().setToken(process.env.DISCORD_TOKEN);

(async () => {
    try {
        console.log(`🔄 Đang đăng ký ${commands.length} slash command...`);

        const route = process.env.GUILD_ID
            ? Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID)
            : Routes.applicationCommands(process.env.CLIENT_ID);

        const data = await rest.put(route, { body: commands });

        console.log(`✅ Đăng ký thành công ${data.length} slash command.`);
    } catch (error) {
        console.error('❌ Lỗi khi đăng ký slash command:', error);
    }
})();

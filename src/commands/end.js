/**
 * /end
 * ---------------------------------------------
 * Kết thúc ván đấu hiện tại của kênh: dừng mọi collector đang chạy dở
 * (đăng ký hoặc nom), xóa toàn bộ state trong bộ nhớ, trả kênh về trạng thái ban đầu.
 */

const { SlashCommandBuilder } = require('discord.js');
const state = require('../state');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('end')
        .setDescription('[Host] Kết thúc ván đấu hiện tại và dọn dẹp dữ liệu.'),

    async execute(interaction) {
        const channel = interaction.channel;
        const game = state.getGame(channel.id);

        if (!game) {
            return interaction.reply({
                content: 'Kênh này hiện không có ván đấu nào đang diễn ra.',
                ephemeral: true,
            });
        }

        // state.endGame() sẽ tự động dừng collector (nếu có) trước khi xóa state
        state.endGame(channel.id);

        await interaction.reply('Ván đấu đã kết thúc. Cảm ơn mọi người đã tham gia!');
    },
};

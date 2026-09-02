/**
 * /randomswap
 * ---------------------------------------------
 * Xáo trộn ngẫu nhiên toàn bộ vị trí (STT) của tất cả người chơi trong vòng tròn
 * bằng thuật toán Fisher-Yates (đã cài trong state.js).
 */

const { SlashCommandBuilder } = require('discord.js');
const state = require('../state');
const { sendCircleImage } = require('../utils/sendCircle');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('randomswap')
        .setDescription('[Host] Xáo trộn ngẫu nhiên toàn bộ vị trí người chơi trong vòng tròn.'),

    async execute(interaction) {
        const channel = interaction.channel;
        const game = state.getGame(channel.id);

        if (!game) {
            return interaction.reply({
                content: ' Chưa có ván đấu nào đang diễn ra. Dùng `/start` trước.',
                ephemeral: true,
            });
        }

        if (game.players.length < 2) {
            return interaction.reply({
                content: ' Cần ít nhất 2 người chơi để xáo trộn vị trí.',
                ephemeral: true,
            });
        }

        state.shufflePlayers(game);

        await interaction.reply(' Đã xáo trộn ngẫu nhiên toàn bộ vị trí trong vòng tròn!');
        await sendCircleImage(channel, game, ' Vòng tròn đã được cập nhật.');
    },
};

/**
 * /swap [stt_1] [stt_2]
 * ---------------------------------------------
 * Đổi chỗ vị trí (STT) của 2 người chơi trong vòng tròn cho nhau.
 */

const { SlashCommandBuilder } = require('discord.js');
const state = require('../state');
const { sendCircleImage } = require('../utils/sendCircle');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('swap')
        .setDescription('[Host] Đổi chỗ vị trí (STT) của 2 người chơi trong vòng tròn.')
        .addIntegerOption((option) =>
            option.setName('stt_1').setDescription('Số thứ tự người chơi thứ nhất').setRequired(true).setMinValue(1)
        )
        .addIntegerOption((option) =>
            option.setName('stt_2').setDescription('Số thứ tự người chơi thứ hai').setRequired(true).setMinValue(1)
        ),

    async execute(interaction) {
        const channel = interaction.channel;
        const game = state.getGame(channel.id);

        if (!game) {
            return interaction.reply({
                content: ' Chưa có ván đấu nào đang diễn ra. Dùng `/start` trước.',
                ephemeral: true,
            });
        }

        const stt1 = interaction.options.getInteger('stt_1');
        const stt2 = interaction.options.getInteger('stt_2');

        if (stt1 === stt2) {
            return interaction.reply({ content: ' Hai số thứ tự phải khác nhau.', ephemeral: true });
        }

        const p1 = state.getPlayerByStt(game, stt1);
        const p2 = state.getPlayerByStt(game, stt2);

        if (!p1 || !p2) {
            return interaction.reply({
                content: ` STT không hợp lệ. Vòng tròn hiện có ${game.players.length} người chơi (STT từ 1 đến ${game.players.length}).`,
                ephemeral: true,
            });
        }

        state.swapPlayers(game, stt1, stt2);

        await interaction.reply(` Đã đổi chỗ **${p1.name}** (STT #${stt1}) và **${p2.name}** (STT #${stt2}).`);
        await sendCircleImage(channel, game, ' Vòng tròn đã được cập nhật.');
    },
};

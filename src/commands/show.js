/**
 * /show
 * ---------------------------------------------
 * Vẽ lại và gửi ảnh vòng tròn hiện tại lên chat (không thay đổi dữ liệu gì).
 */

const { SlashCommandBuilder } = require('discord.js');
const state = require('../state');
const { sendCircleImage } = require('../utils/sendCircle');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('show')
        .setDescription('Hiển thị lại ảnh vòng tròn hiện tại của ván đấu.'),

    async execute(interaction) {
        const channel = interaction.channel;
        const game = state.getGame(channel.id);

        if (!game) {
            return interaction.reply({
                content: ' Chưa có ván đấu nào đang diễn ra. Dùng `/start` trước.',
                ephemeral: true,
            });
        }

        await interaction.reply(' Quên vòng nữa rồi hả, đợi bố gửi lại...');
        await sendCircleImage(channel, game, ' Trạng thái vòng tròn hiện tại:');
    },
};

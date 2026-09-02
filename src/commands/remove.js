/**
 * /remove @user
 * ---------------------------------------------
 * Xóa hẳn 1 người chơi ra khỏi vòng tròn (khác với /dead — /dead chỉ đánh dấu
 * chết nhưng người đó vẫn còn trong danh sách/vòng tròn; /remove xóa luôn khỏi
 * danh sách, các STT phía sau sẽ tự dồn lên do mảng players được splice lại).
 * Dùng khi thêm nhầm người, người rời server giữa chừng, v.v.
 */

const { SlashCommandBuilder } = require('discord.js');
const state = require('../state');
const { sendCircleImage } = require('../utils/sendCircle');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('remove')
        .setDescription('[Host] Xóa hẳn một người chơi ra khỏi vòng tròn.')
        .addUserOption((option) =>
            option.setName('user').setDescription('Người chơi cần xóa khỏi vòng tròn').setRequired(true)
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

        const targetUser = interaction.options.getUser('user');
        const removed = state.removePlayer(game, targetUser.id);

        if (!removed) {
            return interaction.reply({
                content: ' Người chơi này không có trong vòng tròn.',
                ephemeral: true,
            });
        }

        await interaction.reply(` Đã xóa **${removed.name}** khỏi vòng tròn. STT của những người còn lại đã được cập nhật.`);
        await sendCircleImage(channel, game, ' Vòng tròn đã được cập nhật.');
    },
};

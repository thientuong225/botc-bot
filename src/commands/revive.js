/**
 * /revive @user
 * ---------------------------------------------
 * Hồi sinh 1 người chơi đã chết, đưa họ trở lại trạng thái còn sống.
 * Khi hồi sinh: xóa mọi dấu vết liên quan đến "phiếu ma" (ghostVoteUsed)
 * vì cơ chế phiếu ma chỉ áp dụng cho người chết — người sống vote thoải mái
 * theo cơ chế bình thường, không còn giới hạn 1 lần nữa.
 */

const { SlashCommandBuilder } = require('discord.js');
const state = require('../state');
const { sendCircleImage } = require('../utils/sendCircle');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('revive')
        .setDescription('[Host] Hồi sinh một người chơi đã chết.')
        .addUserOption((option) =>
            option.setName('user').setDescription('Người chơi cần hồi sinh').setRequired(true)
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
        const player = game.players.find((p) => p.id === targetUser.id);

        if (!player) {
            return interaction.reply({
                content: ' Người chơi này không có trong vòng tròn.',
                ephemeral: true,
            });
        }

        if (player.alive) {
            return interaction.reply({
                content: ` **${player.name}** đang còn sống, không cần hồi sinh.`,
                ephemeral: true,
            });
        }

        // Hồi sinh: trở lại sống, xóa trạng thái phiếu ma (không còn ý nghĩa khi đã sống)
        player.alive = true;
        player.ghostVoteUsed = false;

        await interaction.reply(`Bố m quay trở lại rồi đây! **${player.name}** đã được hồi sinh! Trở lại trạng thái còn sống.`);
        await sendCircleImage(channel, game, ' Vòng tròn đã được cập nhật.');
    },
};

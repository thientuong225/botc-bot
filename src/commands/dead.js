/**
 * /dead @user
 * ---------------------------------------------
 * Đánh dấu 1 người chơi đã chết. Trên ảnh vòng tròn:
 *   - Token của người này bị gạch chéo (dấu X).
 *   - Nếu chưa từng dùng "phiếu ma" -> hiện dấu tick (✓) tượng trưng
 *     cho việc họ vẫn còn ĐÚNG 1 phiếu vote duy nhất trong suốt phần đời còn lại.
 *
 * Cơ chế phiếu ma (ghost vote) được áp dụng thực tế tại lệnh /nom:
 *   - Người sống: vote bao nhiêu lần đề cử cũng được (không giới hạn).
 *   - Người chết: chỉ được tính vote 1 lần duy nhất (ở bất kỳ đề cử nào đầu tiên
 *     họ tham gia sau khi chết). Sau khi dùng, ghostVoteUsed = true và mất phiếu vĩnh viễn.
 */

const { SlashCommandBuilder } = require('discord.js');
const state = require('../state');
const { sendCircleImage } = require('../utils/sendCircle');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('dead')
        .setDescription('[Host] Đánh dấu một người chơi đã chết (kèm 1 phiếu chết duy nhất).')
        .addUserOption((option) =>
            option.setName('user').setDescription('Người chơi cần đánh dấu đã chết').setRequired(true)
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
                content: 'Mù hả? Người chơi này không có trong vòng tròn.',
                ephemeral: true,
            });
        }

        if (!player.alive) {
            return interaction.reply({
                content: ` **${player.name}** đã chết từ trước rồi.`,
                ephemeral: true,
            });
        }

        // Đánh dấu chết + reset lại phiếu ma (mặc định người mới chết luôn có đủ 1 phiếu ma)
        player.alive = false;
        player.ghostVoteUsed = false;

        await interaction.reply(
            `Xin là xin vĩnh biệt **${player.name}**! H còn đúng **1 phiếu chết (✓)** để dùng trong tương lai thôi đó nha. Tao nhắc r đó.`
        );
        await sendCircleImage(channel, game, 'Haizz...Lại phải sửa cái vòng nữa.');
    },
};

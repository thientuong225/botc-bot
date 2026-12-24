/**
 * /add @user
 * ---------------------------------------------
 * Thêm thủ công 1 người chơi vào cuối vòng tròn hiện tại.
 * Dùng khi có người tham gia trễ hoặc host muốn chỉnh danh sách bằng tay.
 */

const { SlashCommandBuilder } = require('discord.js');
const state = require('../state');
const { sendCircleImage } = require('../utils/sendCircle');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('add')
        .setDescription('[Host] Thêm thủ công một người chơi vào vòng tròn.')
        .addUserOption((option) =>
            option.setName('user').setDescription('Người chơi cần thêm').setRequired(true)
        ),

    async execute(interaction) {
        const channel = interaction.channel;
        const game = state.getGame(channel.id);

        if (!game) {
            return interaction.reply({
                content: 'Chưa có ván đấu nào đang diễn ra. Dùng `/start` trước.',
                ephemeral: true,
            });
        }

        const targetUser = interaction.options.getUser('user');
        const member = await interaction.guild.members.fetch(targetUser.id).catch(() => null);
        const displayName = member?.displayName || targetUser.username;

        const added = state.addPlayer(game, targetUser.id, displayName);

        if (!added) {
            return interaction.reply({
                content: `**${displayName}** đã có trong vòng tròn rồi.`,
                ephemeral: true,
            });
        }

        await interaction.reply(`Đã thêm **${displayName}** vào vòng (STT #${game.players.length}).`);
        await sendCircleImage(channel, game, 'Vòng tròn đã được cập nhật.');
    },
};

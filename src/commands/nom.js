/**
 * /nom @user
 * ---------------------------------------------
 * Host đề cử (tố tụng) 1 người chơi. Bot mở phiên vote 10 giây,
 * trong đó mọi người nhắn chữ "like" (không phân biệt hoa/thường) để vote.
 *
 * Quy tắc tính vote:
 *   - Mỗi người chỉ được tính TỐI ĐA 1 phiếu trong 1 lần /nom, dù họ có nhắn
 *     "like" nhiều lần (chống spam).
 *   - Người còn sống: luôn được tính vote (thoải mái, không giới hạn số lần đề cử).
 *   - Người đã chết:
 *       + Nếu CHƯA dùng phiếu ma (ghostVoteUsed = false) -> phiếu được tính,
 *         đồng thời phiếu ma của họ bị "đốt" luôn (ghostVoteUsed = true) —
 *         tức là họ chỉ được vote 1 lần duy nhất trong suốt phần đời còn lại của ván đấu.
 *       + Nếu ĐÃ dùng phiếu ma rồi -> tin nhắn "like" của họ KHÔNG được tính vote.
 *   - Người không có trong danh sách players (khán giả/spectator) -> không được tính vote.
 */

const { SlashCommandBuilder } = require('discord.js');
const state = require('../state');

const NOMINATION_DURATION_MS = 15 * 1000; // 10 giây

module.exports = {
    data: new SlashCommandBuilder()
        .setName('nom')
        .setDescription('[Host] Đề cử một người chơi và mở phiên vote 15 giây (nhắn "like" để vote).')
        .addUserOption((option) =>
            option.setName('user').setDescription('Người chơi bị đề cử').setRequired(true)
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

        // Không cho mở đề cử mới khi đang có 1 đề cử/đăng ký khác chạy dở
        if (game.collector && !game.collector.ended) {
            return interaction.reply({
                content: ' Đang có một phiên vote/đăng ký khác diễn ra, vui lòng đợi kết thúc.',
                ephemeral: true,
            });
        }

        const nominee = interaction.options.getUser('user');
        const nomineePlayer = game.players.find((p) => p.id === nominee.id);
        const nomineeName = nomineePlayer?.name || nominee.username;

        await interaction.reply(
            ` **${interaction.user.username}** đang tố **${nomineeName}**!\n` +
            ` Mọi người hãy nhắn **"like"** trong **15 giây** để vote xử tử!`
        );

        // Set lưu lại những userId đã vote hợp lệ trong lần nom này (chống vote trùng)
        const votedUserIds = new Set();
        // Danh sách để hiển thị chi tiết ai đã vote (tên hiển thị)
        const voterNames = [];

        const filter = (msg) => msg.content.trim().toLowerCase() === 'like' && !msg.author.bot;

        const collector = channel.createMessageCollector({
            filter,
            time: NOMINATION_DURATION_MS,
        });
        game.collector = collector;
        game.nomination = { nomineeId: nominee.id, nomineeName, votedUserIds };

        collector.on('collect', (msg) => {
            const voterId = msg.author.id;

            // Mỗi người chỉ tính 1 phiếu duy nhất trong lần nom này
            if (votedUserIds.has(voterId)) return;

            const voterPlayer = game.players.find((p) => p.id === voterId);

            // Không có trong danh sách người chơi -> không được vote (khán giả)
            if (!voterPlayer) return;

            if (voterPlayer.alive) {
                // Người sống: vote thoải mái, không giới hạn
                votedUserIds.add(voterId);
                voterNames.push(voterPlayer.name);
                msg.react('🗳️').catch(() => {});
            } else {
                // Người chết: chỉ được vote nếu còn phiếu ma
                if (!voterPlayer.ghostVoteUsed) {
                    votedUserIds.add(voterId);
                    voterNames.push(`${voterPlayer.name} ( phiếu chết)`);
                    voterPlayer.ghostVoteUsed = true; // Đốt phiếu ma ngay sau khi dùng
                    msg.react('👻').catch(() => {});
                } else {
                    // Đã hết phiếu ma -> không tính, báo cho biết
                    msg.react('❌').catch(() => {});
                }
            }
        });

        collector.on('end', async (collected, reason) => {
            game.nomination = null;
            if (reason === 'force_end') return;

            const totalVotes = votedUserIds.size;
            const detail = voterNames.length > 0 ? voterNames.join(', ') : 'Không có ai vote.';

            await channel.send(
                ` **Hết giờ vote cho ${nomineeName}!**\n` +
                ` Tổng số phiếu hợp lệ: **${totalVotes}**\n` +
                ` Người vote: ${detail}`
            );
        });
    },
};

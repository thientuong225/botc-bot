/**
 * /start
 * ---------------------------------------------
 * Host mở 1 trận mới. Bot thông báo mời mọi người chấm "." trong 60 giây.
 * Dùng MessageCollector để lắng nghe, mỗi người chấm "." (và chưa từng
 * đăng ký trước đó) sẽ được thêm vào danh sách players.
 * Hết giờ -> khóa đăng ký -> vẽ và gửi ảnh vòng tròn.
 */

const { SlashCommandBuilder } = require('discord.js');
const state = require('../state');
const { sendCircleImage } = require('../utils/sendCircle');

const REGISTER_DURATION_MS = 60 * 1000; // 60 giây

module.exports = {
    data: new SlashCommandBuilder()
        .setName('start')
        .setDescription('[Host] Mở trận BOTC mới và bắt đầu đăng ký người chơi (60 giây).'),

    async execute(interaction) {
        const channel = interaction.channel;

        // Không cho mở trận mới nếu kênh đang có ván đang chạy
        if (state.getGame(channel.id)) {
            return interaction.reply({
                content: ' Kênh này đang có một ván đấu diễn ra. Hãy dùng `/end` trước khi mở trận mới.',
                ephemeral: true,
            });
        }

        // Khởi tạo state mới cho kênh, Host là người gọi lệnh
        const game = state.createGame(channel.id, interaction.user.id);
        game.isRegistering = true;

        await interaction.reply(
            ` **Mở trận mới! Vô lẹ đi mấy con hàng** Mời mọi người chấm **'.'** để đăng ký tham gia.\n` +
            ` Thời gian đăng ký: **60 giây**.`
        );

        // Bộ lọc: chỉ nhận tin nhắn có nội dung đúng là dấu chấm "."
        const filter = (msg) => msg.content.trim() === '.' && !msg.author.bot;

        const collector = channel.createMessageCollector({
            filter,
            time: REGISTER_DURATION_MS,
        });
        game.collector = collector;

        // Mỗi khi có người chấm "." hợp lệ -> thêm vào danh sách (nếu chưa có)
        collector.on('collect', (msg) => {
            const displayName = msg.member?.displayName || msg.author.username;
            const added = state.addPlayer(game, msg.author.id, displayName);
            if (added) {
                // React lại để người chơi biết đã đăng ký thành công
                msg.react('✅').catch(() => {});
            }
        });

        // Hết thời gian đăng ký -> khóa danh sách và vẽ ảnh vòng tròn
        collector.on('end', async (collected, reason) => {
            game.isRegistering = false;

            // Nếu ván đã bị /end hủy giữa chừng thì không cần vẽ ảnh nữa
            if (reason === 'force_end') return;

            if (game.players.length === 0) {
                await channel.send(' Hết thời gian đăng ký rồi chịu luôn.Không có ai tham gia. Dùng `/end` để hủy hoặc `/add` để thêm thủ công.');
                return;
            }

            await channel.send(` Đã khóa đăng ký! Tổng cộng **${game.players.length}** con hàng vô chơi.`);
            await sendCircleImage(channel, game, ' Vòng tròn Town Square đã được thiết lập!');
        });
    },
};

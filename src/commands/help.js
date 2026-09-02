
/**
 * /help
 * ---------------------------------------------
 * Hiển thị hướng dẫn các lệnh của BOTC.
 */

const {
    SlashCommandBuilder,
    EmbedBuilder
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('help')
        .setDescription('Hiển thị hướng dẫn sử dụng BOTC.'),

    async execute(interaction) {

        const embed = new EmbedBuilder()
            .setColor('#5865F2')
            .setTitle('📖 BOTC - Hướng dẫn sử dụng')
            .setDescription(
                'Danh sách các lệnh hiện có của bot:'
            )

            .addFields(
                {
                    name: 'Quản lý ván',
                    value:
                        '`/start` → Bắt đầu ván\n' +
                        '`/end` → Kết thúc ván\n' +
                        '`/show` → Hiện vòng tròn',
                    inline: false
                },

                {
                    name: 'Người chơi',
                    value:
                        '`/add` → Thêm người chơi\n' +
                        '`/remove` → Xóa người chơi\n' +
                        '`/swap` → Đổi vị trí' +
                        '`/randomswap`  → Xáo trộn vị trí',
                    inline: false
                },

                {
                    name: ' Trạng thái',
                    value:
                        '`/dead` → Đánh dấu người chơi chết\n' +
                        '`/revive` → Hồi sinh người chơi\n' +
                        '`/nom` → Đề cử người chơi',
                    inline: false
                }
            )

            .setFooter({
                text: 'BOTC Discord Bot'
            });

        await interaction.reply({
            embeds: [embed]
        });
    }
};


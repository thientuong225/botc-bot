/**
 * serverTag.js
 * ---------------------------------------------
 * Gửi lời cảm ơn khi một thành viên đeo Server Tag của server.
 * Chỉ bật khi có đủ SERVER_TAG_GUILD_ID và THANK_CHANNEL_ID trong .env.
 */

const { EmbedBuilder, Events } = require('discord.js');

function buildThankYouEmbed(user) {
    return new EmbedBuilder()
        .setColor('#5865F2')
        .setDescription(
            `${user} cảm ơn bạn đã đeo tag của server!\n\n` +
            `[🚨](https://discord.com/assets/8d433206d7a0fe81.svg) ` +
            `**MỌI NGƯỜI DỪNG HẾT VIỆC ĐANG LÀM LẠI.**\n\n` +
            `Cảm ơn cậu đã đeo Server Tag của **Trivial's Murder**. ` +
            `Xin phép gửi tặng cậu một cái ôm nhaa ` +
            `<:MT04:1542495411183423569>\n\n` +
            `Server xin cúi đầu cảm tạ.\n\n` +
            `[👑](https://discord.com/assets/b09a9a54f8e34d23.svg) ` +
            `Thay mặt toàn thể server, ban quản trị, hội đồng nhân dân, ` +
            `Liên Hợp Quốc và những người đang online lúc này:\n\n` +
            `**XIN CHÂN THÀNH CẢM ƠN.**`
        );
}

function registerServerTagThanks(client) {
    const guildId = process.env.SERVER_TAG_GUILD_ID;
    const channelId = process.env.THANK_CHANNEL_ID;
    if (!guildId || !channelId) return;

    // Mỗi người chỉ được cảm ơn một lần trong mỗi lần bot chạy
    const thankedUserIds = new Set();

    client.on(Events.UserUpdate, async (oldUser, newUser) => {
        try {
            const tag = newUser.primaryGuild;
            const isWearingOurTag = tag?.identityEnabled === true && tag.identityGuildId === guildId;
            if (!isWearingOurTag || thankedUserIds.has(newUser.id)) return;
            thankedUserIds.add(newUser.id);

            const channel = await client.channels.fetch(channelId);
            if (!channel?.isTextBased()) {
                console.error('THANK_CHANNEL_ID không phải channel text.');
                return;
            }

            await channel.send({
                embeds: [buildThankYouEmbed(newUser)],
                allowedMentions: { users: [newUser.id] },
            });
        } catch (error) {
            console.error('Lỗi Server Tag:', error);
        }
    });
}

module.exports = { registerServerTagThanks };

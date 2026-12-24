/**
 * sendCircle.js
 * ---------------------------------------------
 * Hàm tiện ích dùng chung cho mọi lệnh cần
 * "vẽ lại và gửi ảnh vòng tròn":
 * /start, /add, /show, /swap, /randomswap, /dead.
 */

const { AttachmentBuilder } = require('discord.js');
const { drawCircleImage } = require('../canvas');

/**
 * Vẽ ảnh vòng tròn từ state hiện tại và gửi vào channel.
 *
 * Avatar Discord được lấy từ player.id.
 *
 * @param {import('discord.js').TextBasedChannel | import('discord.js').CommandInteraction} target
 * @param {object} game
 * @param {string} caption
 * @param {object} options
 */
async function sendCircleImage(
    target,
    game,
    caption = '',
    options = {}
) {
    // Lấy Discord client từ target
    const client = target.client;

    // Vẽ ảnh + avatar Discord
    const buffer = await drawCircleImage(
        game.players,
        'BOTC - Town Square',
        client
    );

    const attachment = new AttachmentBuilder(
        buffer,
        {
            name: 'botc_circle.png'
        }
    );

    const payload = {
        content: caption,
        files: [attachment],
    };

    const method = options.method || 'send';

    return target[method](payload);
}

module.exports = { sendCircleImage };

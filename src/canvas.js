/**
 * canvas.js
 * ---------------------------------------------
 * Module chịu trách nhiệm vẽ hình ảnh "vòng tròn"
 * (Town Square) của BOTC bằng thư viện node-canvas.
 *
 * Ảnh hiển thị:
 *   - Avatar Discord thật
 *   - STT của từng người chơi
 *   - Tên người chơi
 *   - Trạng thái: còn sống (viền xanh) / đã chết (dấu X, viền xám)
 *   - "Phiếu ma": nếu người chết CHƯA dùng phiếu ma -> ✓
 *                 nếu ĐÃ dùng rồi -> không hiện ✓
 */

const { createCanvas, loadImage } = require('canvas');

// Kích thước canvas tổng thể
const CANVAS_SIZE = 900;
const CENTER = CANVAS_SIZE / 2;
const CIRCLE_RADIUS = 330;
const TOKEN_RADIUS = 55;


/**
 * Vẽ avatar Discord vào hình tròn.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {object|null} avatar
 * @param {number} x
 * @param {number} y
 */
function drawAvatar(ctx, avatar, x, y) {

    // Nếu không lấy được avatar
    if (!avatar) {
        ctx.beginPath();
        ctx.arc(
            x,
            y,
            TOKEN_RADIUS,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = '#2f3136';
        ctx.fill();

        return;
    }

    // Cắt vùng vẽ thành hình tròn
    ctx.save();

    ctx.beginPath();
    ctx.arc(
        x,
        y,
        TOKEN_RADIUS,
        0,
        Math.PI * 2
    );

    ctx.closePath();
    ctx.clip();

    // Avatar sẽ được crop kiểu "cover"
    const diameter = TOKEN_RADIUS * 2;

    const scale = Math.max(
        diameter / avatar.width,
        diameter / avatar.height
    );

    const width = avatar.width * scale;
    const height = avatar.height * scale;

    const drawX = x - width / 2;
    const drawY = y - height / 2;

    ctx.drawImage(
        avatar,
        drawX,
        drawY,
        width,
        height
    );

    ctx.restore();
}


/**
 * Lấy avatar Discord của người chơi.
 *
 * @param {object} player
 * @param {object} client
 * @returns {Promise<object|null>}
 */
async function getPlayerAvatar(player, client) {

    try {

        if (!client || !player.id) {
            return null;
        }

        // Lấy Discord User bằng ID
        const user = await client.users.fetch(player.id);

        // Lấy avatar dạng PNG
        const avatarUrl = user.displayAvatarURL({
            extension: 'png',
            size: 128,
            forceStatic: true,
        });

        // Tải avatar về để node-canvas sử dụng
        return await loadImage(avatarUrl);

    } catch (error) {

        console.error(
            `Không thể tải avatar Discord của ${player.name} (${player.id}):`,
            error.message
        );

        return null;
    }
}


/**
 * Vẽ 1 token người chơi.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} player
 * @param {number} stt
 * @param {number} x
 * @param {number} y
 * @param {object} client
 */
async function drawPlayerToken(
    ctx,
    player,
    stt,
    x,
    y,
    client
) {

    const isAlive = player.alive;

    // --------------------------------------------------------
    // Lấy avatar Discord
    // --------------------------------------------------------

    const avatar = await getPlayerAvatar(
        player,
        client
    );

    // --------------------------------------------------------
    // Vẽ avatar
    // --------------------------------------------------------

    drawAvatar(
        ctx,
        avatar,
        x,
        y
    );

    // --------------------------------------------------------
    // Viền avatar
    // --------------------------------------------------------

    ctx.beginPath();

    ctx.arc(
        x,
        y,
        TOKEN_RADIUS,
        0,
        Math.PI * 2
    );

    ctx.lineWidth = 5;

    ctx.strokeStyle = isAlive
        ? '#57F287'
        : '#B0B0B0';

    ctx.stroke();


    // --------------------------------------------------------
    // STT ở phía trên
    // --------------------------------------------------------

    ctx.fillStyle = '#FFFFFF';

    ctx.font = 'bold 22px Sans';

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillText(
        String(stt),
        x,
        y - TOKEN_RADIUS - 18
    );


    // --------------------------------------------------------
    // Người chết -> dấu X
    // --------------------------------------------------------

    if (!isAlive) {

        ctx.strokeStyle = '#ED4245';
        ctx.lineWidth = 8;

        const offset =
            TOKEN_RADIUS * 0.6;

        ctx.beginPath();

        ctx.moveTo(
            x - offset,
            y - offset
        );

        ctx.lineTo(
            x + offset,
            y + offset
        );

        ctx.moveTo(
            x + offset,
            y - offset
        );

        ctx.lineTo(
            x - offset,
            y + offset
        );

        ctx.stroke();


        // ----------------------------------------------------
        // Phiếu ma
        // ----------------------------------------------------

        if (!player.ghostVoteUsed) {

            const badgeX =
                x + TOKEN_RADIUS * 0.75;

            const badgeY =
                y + TOKEN_RADIUS * 0.75;

            // Nền vàng

            ctx.beginPath();

            ctx.arc(
                badgeX,
                badgeY,
                20,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = '#FEE75C';

            ctx.fill();


            // Viền

            ctx.lineWidth = 3;
            ctx.strokeStyle = '#000000';

            ctx.stroke();


            // Tick

            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 4;

            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            ctx.beginPath();

            ctx.moveTo(
                badgeX - 9,
                badgeY
            );

            ctx.lineTo(
                badgeX - 2,
                badgeY + 8
            );

            ctx.lineTo(
                badgeX + 10,
                badgeY - 9
            );

            ctx.stroke();

            ctx.lineCap = 'butt';
            ctx.lineJoin = 'miter';
        }
    }


    // --------------------------------------------------------
    // Tên người chơi
    // --------------------------------------------------------

    ctx.fillStyle = '#FFFFFF';

    ctx.font = 'bold 18px Sans';

    ctx.textAlign = 'center';

    let displayName =
        player.name || 'Unknown';

    if (displayName.length > 14) {
        displayName =
            displayName.slice(0, 13) + '…';
    }

    ctx.fillText(
        displayName,
        x,
        y + TOKEN_RADIUS + 26
    );


    // --------------------------------------------------------
    // Trạng thái người chết
    // --------------------------------------------------------

    if (!isAlive) {

        ctx.font = '14px Sans';

        ctx.fillStyle =
            player.ghostVoteUsed
                ? '#B0B0B0'
                : '#FEE75C';

        const statusText =
            player.ghostVoteUsed
                ? 'Đã mất phiếu chết'
                : 'Còn 1 phiếu chết';

        ctx.fillText(
            statusText,
            x,
            y + TOKEN_RADIUS + 46
        );
    }
}


/**
 * Hàm chính: vẽ toàn bộ vòng tròn người chơi
 * và trả về Buffer ảnh PNG.
 *
 * @param {Array} players
 * @param {string} title
 * @param {object} client - Discord Client
 * @returns {Promise<Buffer>}
 */
async function drawCircleImage(
    players,
    title = 'BOTC',
    client
) {

    const canvas =
        createCanvas(
            CANVAS_SIZE,
            CANVAS_SIZE
        );

    const ctx =
        canvas.getContext('2d');


    // --------------------------------------------------------
    // Nền
    // --------------------------------------------------------

    ctx.fillStyle = '#23272A';

    ctx.fillRect(
        0,
        0,
        CANVAS_SIZE,
        CANVAS_SIZE
    );


    // --------------------------------------------------------
    // Vòng tròn dẫn hướng
    // --------------------------------------------------------

    ctx.beginPath();

    ctx.arc(
        CENTER,
        CENTER,
        CIRCLE_RADIUS,
        0,
        Math.PI * 2
    );

    ctx.strokeStyle = '#4A4A4A';

    ctx.lineWidth = 2;

    ctx.setLineDash([
        8,
        8
    ]);

    ctx.stroke();

    ctx.setLineDash([]);


    // --------------------------------------------------------
    // Tiêu đề
    // --------------------------------------------------------

    ctx.fillStyle = '#FFFFFF';

    ctx.font = 'bold 34px Sans';

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillText(
        title,
        CENTER,
        CENTER - 15
    );


    // --------------------------------------------------------
    // Tổng số người chơi
    // --------------------------------------------------------

    ctx.font = '18px Sans';

    ctx.fillStyle = '#B9BBBE';

    ctx.fillText(
        `Tổng số người chơi: ${players.length}`,
        CENTER,
        CENTER + 20
    );


    // --------------------------------------------------------
    // Chưa có người chơi
    // --------------------------------------------------------

    if (players.length === 0) {

        ctx.font = '20px Sans';

        ctx.fillStyle = '#B9BBBE';

        ctx.fillText(
            'Chưa có người chơi nào trong vòng tròn.',
            CENTER,
            CENTER + 60
        );

        return canvas.toBuffer(
            'image/png'
        );
    }


    // --------------------------------------------------------
    // Tính vị trí người chơi
    // --------------------------------------------------------

    const angleStep =
        (Math.PI * 2) / players.length;

    const startAngle =
        -Math.PI / 2;


    // --------------------------------------------------------
    // Vẽ từng người chơi
    // --------------------------------------------------------

    for (
        let idx = 0;
        idx < players.length;
        idx++
    ) {

        const player =
            players[idx];

        const angle =
            startAngle +
            angleStep * idx;

        const x =
            CENTER +
            CIRCLE_RADIUS *
            Math.cos(angle);

        const y =
            CENTER +
            CIRCLE_RADIUS *
            Math.sin(angle);

        await drawPlayerToken(
            ctx,
            player,
            idx + 1,
            x,
            y,
            client
        );
    }


    // --------------------------------------------------------
    // Trả về PNG
    // --------------------------------------------------------

    return canvas.toBuffer(
        'image/png'
    );
}


module.exports = {
    drawCircleImage
};
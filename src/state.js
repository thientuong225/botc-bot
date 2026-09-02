/**
 * state.js
 * ---------------------------------------------
 * Module quản lý trạng thái (state) của từng ván đấu BOTC theo channelId.
 * Vì bot có thể chạy song song ở nhiều kênh khác nhau, ta lưu state
 * trong một Map với key là channelId để tránh xung đột dữ liệu.
 */

// Map<channelId, GameState>
const games = new Map();

/**
 * Cấu trúc 1 người chơi trong vòng tròn:
 * {
 *   id: string          // Discord user id
 *   name: string        // Tên hiển thị (displayName)
 *   alive: boolean       // true = còn sống, false = đã chết
 *   ghostVoteUsed: boolean // true nếu đã dùng "phiếu ma" (chỉ áp dụng khi đã chết)
 * }
 */

/**
 * Tạo mới 1 ván đấu cho kênh (dùng khi /start).
 * @param {string} channelId
 * @param {string} hostId - id của Host mở trận
 */
function createGame(channelId, hostId) {
    const game = {
        hostId,
        players: [],          // Danh sách người chơi theo thứ tự vòng tròn
        isRegistering: false, // Đang trong 60s đăng ký hay không
        collector: null,      // MessageCollector đang chạy (đăng ký hoặc nom)
        nomination: null,     // Thông tin đề cử hiện tại (nếu có)
        started: true,
    };
    games.set(channelId, game);
    return game;
}

/** Lấy state của 1 kênh, trả về null nếu chưa có ván nào */
function getGame(channelId) {
    return games.get(channelId) || null;
}

/** Xóa hoàn toàn state của 1 kênh (dùng khi /end) */
function endGame(channelId) {
    const game = games.get(channelId);
    // Nếu đang có collector chạy dở (đăng ký hoặc nom) thì dừng lại để tránh rác bộ nhớ
    if (game && game.collector && !game.collector.ended) {
        game.collector.stop('force_end');
    }
    games.delete(channelId);
}

/**
 * Thêm 1 người chơi mới vào vòng tròn (nếu chưa tồn tại).
 * @returns {boolean} true nếu thêm thành công, false nếu người này đã có trong danh sách
 */
function addPlayer(game, id, name) {
    if (game.players.some(p => p.id === id)) return false;
    game.players.push({ id, name, alive: true, ghostVoteUsed: false });
    return true;
}

/**
 * Xóa 1 người chơi khỏi vòng tròn theo Discord user id.
 * @returns {object|null} người chơi vừa bị xóa (để hiển thị tên), hoặc null nếu không tìm thấy
 */
function removePlayer(game, id) {
    const index = game.players.findIndex((p) => p.id === id);
    if (index === -1) return null;
    const [removed] = game.players.splice(index, 1);
    return removed;
}

/** Tìm người chơi theo STT (1-based index hiển thị cho người dùng) */
function getPlayerByStt(game, stt) {
    const index = stt - 1;
    if (index < 0 || index >= game.players.length) return null;
    return game.players[index];
}

/** Đổi chỗ (swap) vị trí giữa 2 STT trong vòng tròn */
function swapPlayers(game, stt1, stt2) {
    const i = stt1 - 1;
    const j = stt2 - 1;
    if (i < 0 || j < 0 || i >= game.players.length || j >= game.players.length) {
        return false;
    }
    [game.players[i], game.players[j]] = [game.players[j], game.players[i]];
    return true;
}

/** Xáo trộn ngẫu nhiên toàn bộ vị trí người chơi (thuật toán Fisher-Yates) */
function shufflePlayers(game) {
    const arr = game.players;
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
}

module.exports = {
    games,
    createGame,
    getGame,
    endGame,
    addPlayer,
    removePlayer,
    getPlayerByStt,
    swapPlayers,
    shufflePlayers,
};

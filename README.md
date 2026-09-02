# BOTC Minigame Discord Bot

Bot Discord (discord.js v14) mô phỏng vòng tròn chơi Blood on the Clocktower (BOTC),
tự vẽ ảnh vòng tròn bằng thư viện `canvas`.

## Cài đặt

```bash
npm install
```

> Lưu ý: thư viện `canvas` cần các gói hệ thống (build tools, cairo, pango...).
> - Ubuntu/Debian: `sudo apt-get install build-essential libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev`
> - Windows: xem hướng dẫn tại https://github.com/Automattic/node-canvas/wiki

## Cấu hình

1. Copy `.env.example` thành `.env`.
2. Điền `DISCORD_TOKEN`, `CLIENT_ID` (và `GUILD_ID` nếu muốn deploy nhanh cho 1 server test).

## Bật Intent bắt buộc trên Discord Developer Portal

Vào **Developer Portal > Application > Bot**, bật:
- `MESSAGE CONTENT INTENT` (bắt buộc để đọc tin nhắn "." và "like")
- `SERVER MEMBERS INTENT` (để lấy tên hiển thị/nickname chính xác)

## Đăng ký slash command

```bash
npm run deploy
```

## Chạy bot

```bash
npm start
```

## Danh sách lệnh

| Lệnh | Mô tả |
|---|---|
| `/start` | Mở trận, thu thập đăng ký bằng dấu `.` trong 60s, sau đó vẽ vòng tròn |
| `/add @user` | Thêm thủ công 1 người chơi vào vòng tròn |
| `/show` | Vẽ lại và gửi ảnh vòng tròn hiện tại |
| `/swap [stt_1] [stt_2]` | Đổi chỗ vị trí giữa 2 người chơi |
| `/randomswap` | Xáo trộn ngẫu nhiên toàn bộ vị trí |
| `/dead @user` | Đánh dấu người chơi đã chết (kèm 1 phiếu ma) |
| `/nom @user` | Đề cử, mở vote 10s bằng chữ "like" |
| `/end` | Kết thúc ván đấu, dọn dẹp dữ liệu |

## Cấu trúc thư mục

```
botc-bot/
├── package.json
├── .env.example
└── src/
    ├── index.js            # Điểm khởi chạy bot
    ├── deploy-commands.js  # Script đăng ký slash command
    ├── state.js            # Quản lý state ván đấu theo channel
    ├── canvas.js           # Vẽ ảnh vòng tròn bằng node-canvas
    ├── utils/
    │   └── sendCircle.js   # Helper gửi ảnh vòng tròn
    └── commands/
        ├── start.js
        ├── add.js
        ├── show.js
        ├── swap.js
        ├── randomswap.js
        ├── dead.js
        ├── nom.js
        └── end.js
```

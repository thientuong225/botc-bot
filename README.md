# Blood on the Clocktower Discord Bot

A Discord bot that helps a host run [Blood on the Clocktower](https://bloodontheclocktower.com/) games in a text channel. It signs players up, tracks who is alive, runs timed votes and draws the player circle as an image. The bot's messages are in Vietnamese.

<img src="docs/town-square.png" alt="Player circle with ten numbered players, two of them crossed out as dead" width="480">

This sample was drawn by the bot's own code, using made-up players.

**Built with:** Node.js, discord.js v14, node-canvas

**Status:** complete. The same commands now also run in the bot of my web game [Veiled Court](https://veildcourt.ggff.net), as `/botc` subcommands.

## How a game works

1. The host runs `/start`. Players join by sending `.` in the channel within 60 seconds.
2. The bot closes sign-ups and posts the circle with each player's avatar and seat number.
3. `/nom` opens a 15-second vote. Players vote by sending `like`, and each player counts once per vote.
4. `/dead` crosses a player out. A dead player keeps one vote for the rest of the game, and the image shows whether it has been used.
5. `/end` closes the game and clears its data.

Each channel has its own game, so several groups can play at the same time.

## Commands

| Command | What it does |
|---|---|
| `/start` | Open a game and collect sign-ups for 60 seconds |
| `/add @user` | Add a player by hand |
| `/remove @user` | Remove a player from the circle |
| `/show` | Draw the circle again |
| `/swap stt_1 stt_2` | Swap two players by seat number |
| `/randomswap` | Shuffle all seats |
| `/dead @user` | Mark a player as dead, with one vote left |
| `/revive @user` | Bring a player back to life |
| `/nom @user` | Nominate a player and open a 15-second vote |
| `/end` | End the game and clear its data |
| `/help` | List the commands |

## Setup

You need Node.js 20.9 or newer and a Discord application with a bot user.

1. Install the packages:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env`, then fill in `DISCORD_TOKEN` and `CLIENT_ID`. The other settings are optional.
3. In the [Discord Developer Portal](https://discord.com/developers/applications), open the **Bot** page and turn on **Message Content Intent** and **Server Members Intent**.
4. Register the slash commands, then start the bot:

   ```bash
   npm run deploy
   npm start
   ```

## Project structure

```text
.
├── .env.example               # Settings template
├── docs/town-square.png       # Sample image used in this README
└── src/
    ├── index.js               # Loads the commands and starts the bot
    ├── deploy-commands.js     # Registers the slash commands with Discord
    ├── state.js               # Game state of each channel
    ├── canvas.js              # Draws the player circle
    ├── healthServer.js        # Small HTTP server for hosting health checks
    ├── serverTag.js           # Optional thank-you message for Server Tag wearers
    ├── utils/sendCircle.js    # Sends the drawn circle to a channel
    └── commands/              # One file per slash command
```

## Limitations

- Game state is kept in memory, so restarting the bot ends all running games.
- Commands marked `[Host]` are only labelled that way. The bot does not check who runs them.

## Notes

The code was written with AI tools. This is an unofficial fan project and is not affiliated with The Pandemonium Institute.

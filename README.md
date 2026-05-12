# 🎵 PalaFM - Discord Radio Bot

PalaFM is a modern Discord music bot that provides high-quality audio streaming from YouTube. It features a user-friendly control panel with interactive buttons for volume management and seamless audio transitions (fading), ensuring an uninterrupted radio experience for your community.

## 🚀 Features

* **yt-dlp Integration:** Uses the industry-standard `yt-dlp` engine to bypass bot protections and ensure stable audio streaming.
* **Global Volume Control:** Synchronized volume adjustments that affect all listeners in the voice channel simultaneously.
* **Smart Fading (Soft Transition):** Features a "Chat Mode" that smoothly lowers the volume over 2 seconds to allow for conversation without stopping the music.
* **Interactive UI:** No need to type repetitive commands; manage everything via Discord buttons.
* **Memory Level Tracking:** The bot remembers your last preferred volume level and returns to it after "Chat Mode" is deactivated.

## 🛠️ Tech Stack

* **[Node.js](https://nodejs.org/):** Runtime environment.
* **[Discord.js v14](https://discord.js.org/):** Main library for interacting with the Discord API.
* **[yt-dlp](https://github.com/yt-dlp/yt-dlp):** Advanced command-line media downloader/streamer.
* **[@discordjs/voice](https://discord.js.org/#/docs/voice/main/general/welcome):** High-performance audio implementation for Discord.
* **JavaScript (ES6+):** Utilizes asynchronous programming and child processes.

## 🎮 Control Panel Guide

Once a track is started with the `!oynat <url>` command, the following buttons become available:

| Button | Action |
| :--- | :--- |
| **-%10 / +%10** | Decreases or increases the bot's master volume by 10%. |
| **Fade Down** | Activates "Chat Mode." Smoothly reduces volume to 10% over 2 seconds. |
| **Restore Volume** | Gradually restores the volume to the last manually set level. |

## 🛠️ Installation & Setup

1.  Clone this repository.
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Place the `yt-dlp.exe` binary in the root directory (for Windows) or ensure `yt-dlp` is installed in your environment path.
4.  Add your Discord Bot Token to the designated area in `index.js`.
5.  Start the bot:
    ```bash
    node index.js
    ```

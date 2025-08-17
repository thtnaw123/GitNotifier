import TelegramBot from "node-telegram-bot-api";
import express from "express";
import { Octokit } from "octokit";

import { BOT_TOKEN, GITHUB_TOKEN, PORT } from "./config/config.js";
import UserRoutes from "./routes/UserRoutes.js";
import RepoRoutes from "./routes/RepoRoutes.js";
import WebHookRoutes from "./routes/WebhookRoutes.js";
import { getSingleUserProfile } from "./controllers/UserController.js";
import { axiosApi } from "./utils/api.js";
import { parseUserProfile } from "./utils/utils.js";
import { getRepoDetailService } from "./services/RepoService.js";

const octokit = new Octokit({
  auth: GITHUB_TOKEN,
});

const bot = new TelegramBot(BOT_TOKEN, { polling: true });
const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hello, this is a simple server!");
});
app.post("/webhook", WebHookRoutes);

app.use("/user", UserRoutes);

app.use("/repos", RepoRoutes);

bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;

  // Create the inline keyboard with two buttons
  const inlineKeyboard = [
    [
      { text: "Get Profile", callback_data: "get_profile" },
      { text: "Get Repos", callback_data: "get_repos" },
    ],
  ];

  bot.sendMessage(chatId, "Welcome! What would you like to do?", {
    reply_markup: {
      inline_keyboard: inlineKeyboard,
    },
  });
});

const userState = {};

// Listen for the button presses
bot.on("callback_query", (callbackQuery) => {
  const message = callbackQuery.message;
  const chatId = message.chat.id;
  const data = callbackQuery.data;

  if (data === "get_profile") {
    // Set the user's state to "waiting_for_profile_username"
    userState[chatId] = "waiting_for_profile_username";
    bot.sendMessage(
      chatId,
      "Please send me the GitHub username to get their profile details."
    );
  } else if (data === "get_repos") {
    // Set the user's state to "waiting_for_repos_username"
    userState[chatId] = "waiting_for_repos_username";
    bot.sendMessage(
      chatId,
      "Please send me the GitHub username to get their public repositories."
    );
  }
});

const userRepoCache = {};

// Listen for user messages to get the username
bot.on("message", async (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;

  // Check if the user is in a specific state
  if (userState[chatId] === "waiting_for_profile_username") {
    delete userState[chatId];
    const username = text;
    if (!username) {
      bot.sendMessage(chatId, "Please provide a GitHub username.");
      return;
    }

    try {
      const response = await axiosApi.get(`/users/${username}`);
      const formattedUserProfile = parseUserProfile(response.data);
      bot.sendPhoto(chatId, formattedUserProfile.avatarUrl, {
        caption: `
     *Name:* ${formattedUserProfile.name}
    *Username:* ${formattedUserProfile.username}
    *Bio:* ${formattedUserProfile.bio}
    *Public Repos:* ${formattedUserProfile.publicReposCount}
    *Public Gists:* ${formattedUserProfile.publicGistsCount}
    *Followers:* ${formattedUserProfile.followersCount}
    *Following:* ${formattedUserProfile.followingCount}
    *Member Since:* ${formattedUserProfile.memberSince}
  `,
        parse_mode: "Markdown", // This enables Markdown formatting for bold text
      });
    } catch (error) {
      bot.sendMessage(chatId, "Could not retrieve repositories for this user.");
    }
  } else if (userState[chatId] === "waiting_for_repos_username") {
    const username = text;

    if (!username) {
      bot.sendMessage(chatId, "Please provide a GitHub username.");
      return;
    }

    try {
      const response = await axiosApi.get(
        `https://api.github.com/users/${username}/repos`
      );
      const repos = response.data;

      if (repos?.length === 0) {
        bot.sendMessage(chatId, "This user has no public repositories.");
        return;
      }

      // Store the fetched repositories in our cache using the chatId as a key
      userRepoCache[chatId] = repos;

      // Map repos to inline keyboard, using the array index as the unique identifier
      const inlineKeyboard = repos.map((repo, index) => [
        {
          text: repo.name,
          // The new, very short callback_data format
          callback_data: `repo|${index}`,
        },
      ]);

      bot.sendMessage(chatId, `Public repositories for ${username}:`, {
        reply_markup: {
          inline_keyboard: inlineKeyboard,
        },
      });
    } catch (error) {
      bot.sendMessage(chatId, "Could not retrieve repositories for this user.");
    }
  }
});

const escapeMarkdown = (text) => {
  if (!text) return "";
  // Escape special characters: '_', '*', '[', ']', '(', ')', '~', '`', '>', '#', '+', '-', '=', '|', '{', '}', '.', '!'
  return text.replace(/([_*\[\]()~`>#+\-=|{}.!])/g, "\\$1");
};

bot.on("callback_query", async (callbackQuery) => {
  const message = callbackQuery.message;
  const chatId = message.chat.id;
  const data = callbackQuery.data;

  // Split the data string by the '|' separator
  const parts = data.split("|");
  const type = parts[0];
  const index = parseInt(parts[1], 10);

  if (type === "repo") {
    // Retrieve the repos for this chat from the cache
    const repos = userRepoCache[chatId];
    if (repos && repos[index]) {
      const selectedRepo = repos[index];
      const owner = selectedRepo.owner.login;
      const repoName = selectedRepo.name;

      try {
        // Call the new service function to get detailed repo data
        const repoDetails = await getRepoDetailService(owner, repoName);

        // Construct the message to send to the user,
        // using the escapeMarkdown function on all data properties
        const responseMessage = `
*Repository Details*
*Name:* ${escapeMarkdown(repoDetails.name)}
*Owner:* ${escapeMarkdown(repoDetails.owner)}
*Description:* ${escapeMarkdown(repoDetails.description)}
*Stars:* ${repoDetails.stars}
*Forks:* ${repoDetails.forks}
*Language:* ${escapeMarkdown(repoDetails.language)}
*URL:* ${escapeMarkdown(repoDetails.url)}
        `;

        bot.sendMessage(chatId, responseMessage, { parse_mode: "MarkdownV2" });
      } catch (error) {
        bot.sendMessage(chatId, error.message);
      }
    } else {
      bot.sendMessage(chatId, "Repository not found. Please try again.");
    }
  }
});
app.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT} ...`);
});

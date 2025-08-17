import { BOT_TOKEN } from "../config/config.js";
import TelegramBot from "node-telegram-bot-api";

export const updateForActions = (req, res) => {
  console.log("Webhook received!");

  // The push information is in the request body
  const payload = req.body;

  // You can now access specific information about the push
  if (payload.ref) {
    console.log("Push to ref:", payload.ref); // The branch or tag that was pushed
    console.log("Repository:", payload.repository.full_name);

    // Information about the user who pushed
    console.log("Pusher name:", payload.pusher.name);
    console.log("Pusher email:", payload.pusher.email);

    // Details about the commits in the push
    payload.commits.forEach((commit) => {
      console.log("---");
      console.log("Commit message:", commit.message);
      console.log("Commit timestamp:", commit.timestamp);
      console.log("Commit author:", commit.author.name);
    });
  }

  // Define the formatting options
  const options = {
    year: "numeric", // "2025"
    month: "long", // "July"
    day: "numeric", // "28"
    hour: "2-digit", // "10"
    minute: "2-digit", // "30"
    timeZoneName: "short", // "GMT", "PST" etc.
    hour12: true, // Use 12-hour clock (true) or 24-hour (false)
  };

  const repoName = payload.repository.name;
  const pusherName = payload.pusher.name;
  const commits = payload.commits;
  const branch = payload.ref.split("/").pop(); // Get branch name from 'refs/heads/main'

  // If there are no commits, do nothing. (e.g., creating a new branch)
  if (!commits || commits.length === 0) {
    res.status(200).send("No commits to report.");
    return;
  }

  // Format the notification message using Markdown
  let message = `*Push to ${repoName}* by _${pusherName}_\n\n`;
  message += `*Branch:* \`${branch}\`\n\n`;
  message += `*Commits:*\n`;

  commits.forEach((commit) => {
    // Format each commit message and link to it
    const commitMessage = commit.message;
    const isoTimestamp = commit.timestamp;
    const date = new Date(isoTimestamp);

    const readableDate = date.toLocaleString("en-US", options);
    message += `- ${readableDate} - ${commit.author.name}: ${commitMessage}\n`;
    message += `  [View Commit](${commit.url})\n`;
  });

  const chatId = "402730416";

  bot
    .sendMessage(chatId, message, { parse_mode: "Markdown" })
    .then(() => {
      console.log("Notification sent to Telegram successfully.");
    })
    .catch((error) => {
      console.error("Failed to send message to Telegram:", error.message);
    });

  res.status(200).send("Webhook received successfully.");
};

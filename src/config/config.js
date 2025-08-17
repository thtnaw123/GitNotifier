import dotEnv from "dotenv";
import path from "path";

if (process.env.NODE_ENV !== "production") {
  dotEnv.config({
    path: path.resolve("D:\\codes\\GitNotifier\\.env.dev"),
  });
} else {
  dotEnv.config();
}
// console.log(path.join(__dirname, "..", "..", `.env.${process.env.NODE_ENV}`));

export const PORT = process.env.PORT;
export const BOT_TOKEN = process.env.BOT_TOKEN;
export const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

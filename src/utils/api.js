import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

const REPO_OWNER = "owner";
const REPO_NAME = "repository-name";

export const axiosApi = axios.create({
  baseURL: "https://api.github.com",

  headers: {
    Authorization: `token ${process.env.GITHUB_TOKEN}`,
    Accept: "application/vnd.github.v3+json",
  },
});

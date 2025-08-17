import {
  parseContributorStats,
  parseUserRepos,
  parseUserProfile,
  parseRepoDetails,
} from "../utils/utils.js";
import { axiosApi } from "../utils/api.js";

export const getRepoDetailService = async (owner, repo) => {
  try {
    const response = await axiosApi.get(`/repos/${owner}/${repo}`);
    const repoData = parseRepoDetails(response.data);
    return repoData;
  } catch (error) {
    console.error(`Error fetching detail for repo ${repo}:`, error.message);
    return {
      error: "Error fetching repo details",
      details: error.message,
    };
  }
};

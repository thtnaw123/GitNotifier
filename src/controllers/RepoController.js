import { parseContributorStats, parseRepoDetails } from "../utils/utils.js";
import { axiosApi } from "../utils/api.js";
import { getRepoDetailService } from "../services/RepoService.js";

export const getRepoDetails = async (req, res) => {
  const { owner, repo } = req.params;

  if (!owner) {
    return res.status(400).json({
      error: "owner is required",
    });
  }
  if (!repo) {
    return res.status(400).json({
      error: "repo is required",
    });
  }

  const result = await getRepoDetailService(owner, repo);
  if (result.error) {
    return res.status(500).json(result);
  }

  return res.status(200).json(result);
};

export const getRepoContributors = async (req, res) => {
  const { owner, repo } = req.params;
  if (!owner || !repo) {
    return res
      .status(400)
      .json({ error: "Owner and repo parameters are required." });
  }
  try {
    const response = await axiosApi.get(
      `/repos/${owner}/${repo}/stats/contributors`
    );
    const formattedStats = parseContributorStats(response.data);

    res.json(formattedStats);
  } catch (error) {
    console.error("Error fetching contributor commits:", error.response);
    res.status(500).json({
      error: "Error fetching repository details",
      details: error.message,
    });
  }
};

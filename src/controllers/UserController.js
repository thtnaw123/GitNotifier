import { axiosApi } from "../utils/api.js";
import {
  parseContributorStats,
  parseUserRepos,
  parseUserProfile,
  parseRepoDetails,
} from "../utils/utils.js";
import { getSingleUserProfileService } from "../services/UserServices.js";

export const getUserProfileWithT = async (req, res) => {
  try {
    const response = await axiosApi.get(`/user`);
    res.json(response.data); // Send the user profile data as JSON response
  } catch (error) {
    res
      .status(500)
      .json({ error: "Error fetching user profile", details: error.message });
  }
};

export const getUserRepos = async (req, res) => {
  const username = req.params.username || "irorochad"; // Default to 'irorochad' if no username is provided
  try {
    const response = await axiosApi.get(`/users/${username}/repos`);
    const formattedRepos = parseUserRepos(response.data);
    res.json(formattedRepos); // Send the user repositories data as JSON response
  } catch (error) {
    res.status(500).json({
      error: "Error fetching user repositories",
      details: error.message,
    });
  }
};

export const getSingleUserProfile = async (req, res) => {
  const username = req.params.username;

  if (!username) {
    return res.status(400).json({
      error: "Username is required",
    });
  }

  const result = await getSingleUserProfileService(username);
  console.log(result);
  if (result.error) {
    return res.status(500).json(result);
  }

  return res.status(200).json(result);
};

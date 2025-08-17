import {
  parseContributorStats,
  parseUserRepos,
  parseUserProfile,
  parseRepoDetails,
} from "../utils/utils.js";
import { axiosApi } from "../utils/api.js";

export const getSingleUserProfileService = async (username) => {
  try {
    const response = await axiosApi.get(`/users/${username}`);
    const formattedUserProfile = parseUserProfile(response.data);
    return formattedUserProfile;
  } catch (error) {
    console.error(
      `Error fetching profile for user ${username}:`,
      error.message
    );
    return {
      error: "Error fetching user profile",
      details: error.message,
    };
  }
};

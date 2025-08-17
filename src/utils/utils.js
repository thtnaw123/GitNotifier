export function parseContributorStats(data) {
  // Check if the data is an array and not empty
  if (!Array.isArray(data) || data.length === 0) {
    return "No contributor data found.";
  }

  // Use map to iterate over the array and create a new object for each contributor.
  const allContributorStats = data.map((contributor) => {
    // Safely extract the author's login and total commits
    const username = contributor.author
      ? contributor.author.login
      : "Unknown Author";
    const totalCommits = contributor.total || 0;

    // Filter and map the weekly data to a more readable format, only including weeks with activity
    const weeklyBreakdown = contributor.weeks
      .filter((week) => week.a > 0 || week.d > 0 || week.c > 0)
      .map((week) => {
        return {
          weekStart: new Date(week.w * 1000).toDateString(),
          commits: week.c,
          additions: week.a,
          deletions: week.d,
        };
      });

    // Return the data as a meaningful object for the current contributor
    return {
      username,
      totalCommits,
      weeklyBreakdown,
    };
  });

  // Return the array of all contributor objects
  return allContributorStats;
}

export function parseUserRepos(reposData) {
  if (!Array.isArray(reposData) || reposData.length === 0) {
    return "No repository data found.";
  }

  // Initialize summary object with default values
  let summary = {
    username: reposData[0].owner.login,
    totalRepos: reposData.length,
    totalStars: 0,
    totalForks: 0,
    repos: [],
  };

  // Loop through each repository to aggregate stats and build a summary list
  reposData.forEach((repo) => {
    summary.totalStars += repo.stargazers_count || 0;
    summary.totalForks += repo.forks_count || 0;
    summary.repos.push({
      name: repo.name,
      stars: repo.stargazers_count || 0,
      forks: repo.forks_count || 0,
      language: repo.language || "Not specified",
    });
  });

  return summary;
}

export function parseUserProfile(profileData) {
  if (!profileData || typeof profileData !== "object") {
    return "Invalid profile data provided.";
  }

  // Safely extract key properties from the profile data
  return {
    username: profileData.login,
    name: profileData.name || "N/A",
    bio: profileData.bio || "No bio provided.",
    avatarUrl: profileData.avatar_url,
    publicReposCount: profileData.public_repos || 0,
    publicGistsCount: profileData.public_gists || 0,
    followersCount: profileData.followers || 0,
    followingCount: profileData.following || 0,
    memberSince: new Date(profileData.created_at).toLocaleDateString(),
  };
}

export function parseRepoDetails(repoData) {
  if (!repoData || typeof repoData !== "object") {
    return "Invalid repository data provided.";
  }

  // Safely extract key properties from the repository data
  return {
    owner: repoData.owner?.login || "Unknown Owner",
    repoName: repoData.full_name || "Unnamed Repository",
    description: repoData.description || "No description available.",
    stars: repoData.stargazers_count || 0,
    forks: repoData.forks_count || 0,
    allowForking: repoData.allow_forking || false,
    visibility: repoData.visibility || "public",
    cloneUrl: repoData.clone_url || "",
    url: repoData.html_url || "",
    createdAt: new Date(repoData.created_at).toLocaleDateString(),
    updatedAt: new Date(repoData.updated_at).toLocaleDateString(),
    hasIssues: repoData.has_issues || false,
    hasDiscussions: repoData.has_discussions || false,
  };
}

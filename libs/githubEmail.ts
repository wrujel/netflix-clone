interface GitHubEmail {
  email: string;
  primary: boolean;
  verified: boolean;
}

/**
 * The visitor's main GitHub address, as long as GitHub has confirmed it.
 *
 * Accounts are matched by email here, and next-auth would take the main address
 * unconfirmed: anyone could then add someone else's to GitHub and walk into
 * their account.
 */
const githubEmail = async (accessToken: string) => {
  const response = await fetch("https://api.github.com/user/emails", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!response.ok)
    throw new Error(`GitHub answered ${response.status} for the email list`);

  const emails: GitHubEmail[] = await response.json();
  const main = emails.find(({ primary, verified }) => primary && verified);
  if (!main) throw new Error("This GitHub account has no confirmed main email");

  return main.email;
};

export default githubEmail;

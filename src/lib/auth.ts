import { NextAuthOptions } from "next-auth";
import GithubProvider from "next-auth/providers/github";
import { dbRepo } from "./db";

export const authOptions: NextAuthOptions = {
  providers: [
    GithubProvider({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
      authorization: {
        params: {
          scope: "read:user user:email public_repo read:org",
        },
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, account, profile }) {
      if (account?.provider === "github" && profile) {
        const gh = profile as any;
        const dbUser = await dbRepo.users.upsert(String(gh.id), {
          login: gh.login,
          name: gh.name,
          email: gh.email,
          avatarUrl: gh.avatar_url,
          bio: gh.bio,
          publicRepos: gh.public_repos || 0,
          followers: gh.followers || 0,
          following: gh.following || 0,
          githubToken: account.access_token,
        });
        if (dbUser) {
          token.id = dbUser.id;
          token.login = dbUser.login;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.login = token.login as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/",
  },
  session: { strategy: "jwt" },
};

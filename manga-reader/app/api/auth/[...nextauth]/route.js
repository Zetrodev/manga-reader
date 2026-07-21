import NextAuth from "next-auth";
import DiscordProvider from "next-auth/providers/discord";

export const authOptions = {
  providers: [
    DiscordProvider({
      clientId: process.env.DISCORD_CLIENT_ID,
      clientSecret: process.env.DISCORD_CLIENT_SECRET,
    }),
  ],
  callbacks: {
    async jwt({ token, profile }) {
      if (profile) {
        token.id = profile.id;
        // Discord'daki gerçek kullanıcı adını veya global ismini token'a kaydediyoruz
        token.name = profile.global_name || profile.username;
        token.picture = profile.image_url || `https://cdn.discordapp.com/avatars/${profile.id}/${profile.avatar}.png`;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.name = token.name;
        session.user.image = token.picture;
        session.user.isAdmin = token.sub === process.env.ADMIN_DISCORD_ID;
      }
      return session;
    },
  },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
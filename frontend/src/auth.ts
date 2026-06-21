import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        console.log("==> [AUTH_DEBUG] authorize() called with email:", credentials?.email);
        try {
          const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"}/api/auth/login`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                email: credentials?.email,
                password: credentials?.password,
              }),
            }
          );

          if (!res.ok) {
            console.log("==> [AUTH_DEBUG] authorize() failed. Status:", res.status);
            return null;
          }

          const data = await res.json();
          console.log("==> [AUTH_DEBUG] authorize() success. User ID:", data.user.id);
          return {
            id: data.user.id,
            name: data.user.name,
            email: data.user.email,
            role: data.user.role,
            department_id: data.user.department_id,
            accessToken: data.access_token,
          };
        } catch (e) {
          console.error("==> [AUTH_DEBUG] authorize() exception:", e);
          return null;
        }
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      console.log("==> [AUTH_DEBUG] jwt() callback running. user object present?", !!user);
      if (user) {
        token.role = (user as Record<string, unknown>).role;
        token.department_id = (user as Record<string, unknown>).department_id;
        token.accessToken = (user as Record<string, unknown>).accessToken;
        console.log("==> [AUTH_DEBUG] jwt() updated token with user payload.");
      }
      return token;
    },
    async session({ session, token }) {
      console.log("==> [AUTH_DEBUG] session() callback running.");
      if (session.user) {
        const user = session.user as any;
        user.role = token.role;
        user.department_id = token.department_id;
        user.accessToken = token.accessToken;
      }
      return session;
    },
  },
});

import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Google from "next-auth/providers/google";
import Nodemailer from "next-auth/providers/nodemailer";
import { prisma } from "@/lib/prisma";

const hasSmtp = Boolean(process.env.EMAIL_SERVER_HOST);

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "database" },
  trustHost: true,
  pages: {
    signIn: "/signin",
    verifyRequest: "/signin/check-email",
  },
  providers: [
    // Google is only registered when credentials are present, so local dev
    // works with email-only.
    ...(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET
      ? [
          Google({
            clientId: process.env.AUTH_GOOGLE_ID,
            clientSecret: process.env.AUTH_GOOGLE_SECRET,
            allowDangerousEmailAccountLinking: true,
          }),
        ]
      : []),
    Nodemailer({
      server: {
        host: process.env.EMAIL_SERVER_HOST,
        port: Number(process.env.EMAIL_SERVER_PORT ?? 587),
        auth: {
          user: process.env.EMAIL_SERVER_USER,
          pass: process.env.EMAIL_SERVER_PASSWORD,
        },
      },
      from: process.env.EMAIL_FROM ?? "Vouch <no-reply@vouch.local>",
      // In dev (no SMTP configured) print the magic link to the terminal
      // instead of failing. Never do this when SMTP is present.
      async sendVerificationRequest(params) {
        if (!hasSmtp) {
          console.log(
            `\n🔑  Magic sign-in link for ${params.identifier}:\n${params.url}\n`,
          );
          return;
        }
        const { createTransport } = await import("nodemailer");
        const transport = createTransport(params.provider.server);
        await transport.sendMail({
          to: params.identifier,
          from: params.provider.from,
          subject: "Sign in to Vouch",
          text: `Sign in to Vouch:\n${params.url}\n`,
          html: magicLinkEmail(params.url),
        });
      },
    }),
  ],
  callbacks: {
    // Expose the user id and plan on the session for server components.
    async session({ session, user }) {
      if (session.user) {
        session.user.id = user.id;
        session.user.plan = (user as { plan?: string }).plan ?? "free";
      }
      return session;
    },
  },
});

function magicLinkEmail(url: string) {
  return `
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f6f6f7;padding:32px 0;font-family:sans-serif">
    <tr><td align="center">
      <table width="440" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;padding:32px">
        <tr><td style="font-size:18px;font-weight:600;color:#18181b">Sign in to Vouch</td></tr>
        <tr><td style="padding:16px 0 24px;color:#71717a;font-size:14px">Click the button below to sign in. This link expires in 24 hours.</td></tr>
        <tr><td><a href="${url}" style="display:inline-block;background:#6d28d9;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:600;font-size:14px">Sign in</a></td></tr>
      </table>
    </td></tr>
  </table>`;
}

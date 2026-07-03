// Dev-only seed: one free-plan user with a space and mixed-status
// testimonials, so public pages and the widget can be verified locally.
// Run: node scripts/seed-dev.mjs
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const user = await prisma.user.upsert({
  where: { email: "founder@example.com" },
  update: {},
  create: { email: "founder@example.com", name: "Test Founder" },
});

const space = await prisma.space.upsert({
  where: { slug: "acme-demo" },
  update: {},
  create: {
    ownerId: user.id,
    name: "Acme",
    slug: "acme-demo",
    headline: "How was your experience with Acme?",
    message: "A sentence or two helps other customers decide.",
  },
});

await prisma.testimonial.deleteMany({ where: { spaceId: space.id } });
await prisma.testimonial.createMany({
  data: [
    {
      spaceId: space.id,
      authorName: "Maya P.",
      authorRole: "Founder at Looply",
      rating: 5,
      content: "Set up in five minutes and we had testimonials on our landing page the same day. Conversion is visibly up.",
      status: "approved",
    },
    {
      spaceId: space.id,
      authorName: "Dev R.",
      rating: 4,
      content: "Dead simple. The embed looks native on our site, which is the whole point.",
      status: "approved",
    },
    {
      spaceId: space.id,
      authorName: "Spam Bot",
      rating: 1,
      content: "Buy cheap watches at example.com!!!",
      status: "rejected",
    },
    {
      spaceId: space.id,
      authorName: "Pending Person",
      rating: 5,
      content: "This one is still waiting for review and must not appear publicly.",
      status: "pending",
    },
  ],
});

console.log(`Seeded: user=${user.email} space=${space.slug}`);
await prisma.$disconnect();

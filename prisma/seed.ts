import { hash } from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";

import {
  PrismaClient,
  SourceStatus,
} from "../src/generated/prisma/client";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@example.com").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "ChangeMe123!";
  const adminName = process.env.ADMIN_NAME || "Admin";

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      passwordHash: await hash(adminPassword, 12),
    },
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash: await hash(adminPassword, 12),
    },
  });

  const sources = [
    {
      name: "ShortTermRentalz",
      url: "https://shorttermrentalz.com/",
      rssFeedUrl: "https://shorttermrentalz.com/feed/",
      category: "short-term rentals",
      countryMarket: "Global",
    },
    {
      name: "BiggerPockets Blog",
      url: "https://www.biggerpockets.com/blog",
      rssFeedUrl: "https://www.biggerpockets.com/blog/feed",
      category: "real estate investing",
      countryMarket: "United States",
    },
    {
      name: "Skift",
      url: "https://skift.com/",
      rssFeedUrl: "https://skift.com/feed/",
      category: "hospitality and travel rental trends",
      countryMarket: "Global",
    },
    {
      name: "AirDNA Blog",
      url: "https://www.airdna.co/blog",
      rssFeedUrl: null,
      category: "short-term rentals",
      countryMarket: "Global",
    },
  ];

  for (const source of sources) {
    await prisma.newsSource.upsert({
      where: { url: source.url },
      update: {
        ...source,
        active: true,
        status: SourceStatus.ACTIVE,
      },
      create: {
        ...source,
        active: true,
        status: SourceStatus.ACTIVE,
      },
    });
  }

  await prisma.emailTemplate.upsert({
    where: { id: "default-newsletter-template" },
    update: {
      name: "Default Rental News Brief",
      subject: "Rental news clients should watch this week",
      previewText:
        "A practical roundup of rental news, client-friendly context, and source links.",
      html: "<p>{{opening}}</p>{{items}}<p>{{closingCta}}</p>",
      plainText: "{{opening}}\n\n{{items}}\n\n{{closingCta}}",
    },
    create: {
      id: "default-newsletter-template",
      name: "Default Rental News Brief",
      subject: "Rental news clients should watch this week",
      previewText:
        "A practical roundup of rental news, client-friendly context, and source links.",
      html: "<p>{{opening}}</p>{{items}}<p>{{closingCta}}</p>",
      plainText: "{{opening}}\n\n{{items}}\n\n{{closingCta}}",
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });

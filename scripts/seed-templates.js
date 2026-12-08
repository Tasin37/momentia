import { MongoClient } from "mongodb";
import { birthdayTemplates } from "../lib/birthday-templates.js";

const uri = process.env.MONGODB_URI;
const databaseName = process.env.MONGODB_DATABASE;

if (!uri || !databaseName) {
  console.error("Set MONGODB_URI and MONGODB_DATABASE before seeding birthday designs.");
  process.exitCode = 1;
} else {
  const client = new MongoClient(uri);

  try {
    await client.connect();
    const database = client.db(databaseName);
    const now = new Date();

    await database.collection("occasion_categories").createIndex({ slug: 1 }, { unique: true });
    await database.collection("templates").createIndex({ slug: 1 }, { unique: true });
    await database
      .collection("template_versions")
      .createIndex({ templateId: 1, versionNumber: 1 }, { unique: true });
    await database
      .collection("websites")
      .createIndex({ ownerUserId: 1, updatedAt: -1 });
    await database.collection("websites").createIndex(
      { slug: 1 },
      {
        unique: true,
        partialFilterExpression: { slug: { $type: "string" } },
      },
    );
    await database
      .collection("website_draft_snapshots")
      .createIndex({ websiteId: 1, revision: 1 }, { unique: true });
    await database.collection("website_publications").createIndex(
      { websiteId: 1, publicationNumber: 1 },
      { unique: true },
    );
    await database
      .collection("website_publications")
      .createIndex({ websiteId: 1, publishedAt: -1 });

    await database.collection("occasion_categories").updateOne(
      { _id: "birthday" },
      {
        $setOnInsert: {
          _id: "birthday",
          slug: "birthday",
          title: "Birthday",
          active: true,
          sortOrder: 1,
          createdAt: now,
        },
      },
      { upsert: true },
    );

    for (const template of birthdayTemplates) {
      await database.collection("templates").updateOne(
        { _id: template.id },
        {
          $setOnInsert: {
            _id: template.id,
            slug: template.slug,
            categoryId: "birthday",
            title: template.name,
            category: template.category,
            description: template.description,
            className: template.className,
            initials: template.initials,
            detail: template.detail,
            status: "published",
            priceMinorUnits: 0,
            currency: "USD",
            sortOrder: template.sortOrder,
            createdAt: now,
          },
        },
        { upsert: true },
      );

      await database.collection("template_versions").updateOne(
        { _id: template.versionId },
        {
          $setOnInsert: {
            _id: template.versionId,
            templateId: template.id,
            versionNumber: 1,
            status: "published",
            definition: template.definition,
            publishedAt: now,
            createdAt: now,
          },
        },
        { upsert: true },
      );
    }

    console.log(`Birthday catalog ready (${birthdayTemplates.length} original designs).`);
  } catch (error) {
    console.error("Could not seed the birthday catalog.", {
      name: error instanceof Error ? error.name : "UnknownError",
      code: error?.code,
    });
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

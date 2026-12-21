ALTER TABLE "Product"
  ADD COLUMN "slug" TEXT,
  ADD COLUMN "nectarType" TEXT,
  ADD COLUMN "origin" TEXT,
  ADD COLUMN "description" TEXT,
  ADD COLUMN "imageAlt" TEXT,
  ADD COLUMN "isFeatured" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "flavorProfile" TEXT,
  ADD COLUMN "benefitsAndUsage" TEXT,
  ADD COLUMN "harvestStory" TEXT,
  ADD COLUMN "storageInstructions" TEXT;

UPDATE "Product"
SET "slug" = CASE "name"
  WHEN 'Apis Dorsata Nektar Kelapa' THEN 'apis-dorsata-nektar-kelapa'
  WHEN 'Apis Mellifera Nektar Kaliandra' THEN 'apis-mellifera-nektar-kaliandra'
  WHEN 'Apis Mellifera Nektar Karet' THEN 'apis-mellifera-nektar-karet'
  WHEN 'Apis Mellifera Nektar Akasia' THEN 'apis-mellifera-nektar-akasia'
  WHEN 'Dorsata-Kolaka' THEN 'dorsata-kolaka'
END,
"nectarType" = CASE "name"
  WHEN 'Apis Dorsata Nektar Kelapa' THEN 'Kelapa'
  WHEN 'Apis Mellifera Nektar Kaliandra' THEN 'Kaliandra'
  WHEN 'Apis Mellifera Nektar Karet' THEN 'Karet'
  WHEN 'Apis Mellifera Nektar Akasia' THEN 'Akasia'
END,
"origin" = CASE "name" WHEN 'Dorsata-Kolaka' THEN 'Kolaka, Sulawesi' END;

CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");

CREATE TABLE "CompanyProfile" (
  "id" INTEGER NOT NULL,
  "data" JSONB NOT NULL,
  CONSTRAINT "CompanyProfile_pkey" PRIMARY KEY ("id")
);

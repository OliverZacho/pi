/**
 * Real captured newsletters shown as a 3D fanned stack in the homepage hero
 * and on the login and signup pages.
 *
 * Each card is a pre-baked `public/hero-emails/{id}.webp`, so the pages need no
 * database call for them. To refresh the set:
 *   1. Swap the ids below.
 *   2. npx --yes tsx scripts/snapshot-hero-emails.ts   (writes {id}.html)
 *   3. npx --yes tsx scripts/screenshot-hero-emails.ts (writes {id}.webp)
 * The fan only needs the .webp, so new .html snapshots need not be committed.
 *
 * Picked for recognizable wordmarks and strong imagery, since the fan only
 * reveals the top slice of each email. Every brand must still be SENDING, and
 * skip emails that date fast (Christmas deadlines) or show a personal promo
 * code. Last refreshed 2026-12-27, all sent December 13 to 27.
 */

export type ShowcaseNewsletter = {
  id: string;
  brand: string;
};

export const LOGIN_SHOWCASE: ShowcaseNewsletter[] = [
  { id: "9c9b2a06-e7e0-4d10-871e-04327dc4eb2b", brand: "Sézane" },
  { id: "89ac4070-9036-44c5-8de0-017b3a4a411d", brand: "Arc'teryx" },
  { id: "6a75fb6f-d443-4f2e-ac0c-e5a9c0cdbe60", brand: "Louis Poulsen" },
  { id: "d8f3dee4-030c-4241-aaf6-f4d2e1f87a16", brand: "Everlane" },
  { id: "52dfeddc-ba0f-4d91-b8b2-ebb82e1fea97", brand: "alo Yoga" },
  { id: "79717570-2867-49cc-ba8e-4249420ab28c", brand: "Tekla" },
  { id: "e6e1e0b5-f7bd-4eb4-953f-a32d8dcaa408", brand: "Rapha" },
  { id: "29bc92c9-3918-4b22-9c6f-eecb10e2ed57", brand: "Marimekko" },
  { id: "f8c51ba0-a32a-4716-9a8b-1e5cdc423269", brand: "FRAMA" },
  { id: "829f66e0-df22-4091-a1be-d1bb506a9d3f", brand: "GANNI" },
  { id: "56f7ec6f-8aef-4506-b44c-7483e50c73b1", brand: "Georg Jensen" },
  { id: "6f87119e-ff26-40db-84d7-0cd7e25030f5", brand: "Patagonia" },
  { id: "836b8368-d51e-46f4-a1ee-6ea69c21bb02", brand: "ARKET" },
  { id: "0911ee92-3449-4ab1-b074-d4c937b1b8c2", brand: "Stine Goya" },
  { id: "98b40988-992c-4b6c-a4bc-1807f6b3d9f0", brand: "Zara Home" },
  { id: "b0c61f87-a811-4a42-8e34-8cd6c32243a6", brand: "Samsøe Samsøe" },
  { id: "42ad2a08-3caf-49ab-86d2-bffe0802cbd4", brand: "Aimé Leon Dore" },
  { id: "9bedbe45-0f20-4021-b5dc-7aabb343613d", brand: "Teenage Engineering" },
  { id: "288d23ef-61ef-4357-b39d-6a01a2d7d66d", brand: "Jacquemus" }
];

// Campaign data: 12 festival streets, 36 nights each. Every count shown
// on the sheet is derived here, never typed into the HUD by hand.
export const STREETS = ['Lantern Row','Canal Bridge','Mask Market','Drum Steps','Velvet Arcade','River Gate','Paper Moon Lane','Copper Court','Festival Stairs','Night Bazaar','Float Yard','Side-Gate Alley'];
export const FLOAT_KINDS = ['lead mask float','dragon float','paper-moon float','drum cart','lantern tower','flower boat','ribbon arch','mask stall','confetti cannon','tea cart','banner crew','dancer ring','child-shoulder troupe','ribbon pole','lantern-bearer line','float shadow','market awning','side-gate arch'];
export const WARDEN_KINDS = ['balcony watcher','barrier keeper','drummer-warden','mask inspector','gate keeper','stall watcher','float guard','lane marshal','roof watcher'];
export function buildCampaign() {
  const nights = [];
  for (let s = 0; s < STREETS.length; s++)
    for (let n = 0; n < 36; n++)
      nights.push({ street: STREETS[s], night: n + 1, seed: (s + 1) * 1000 + n * 37,
        wardens: 2 + ((s + n) % 4), lanes: 2 + ((s * 7 + n) % 2),
        floatKind: FLOAT_KINDS[(s * 3 + n) % FLOAT_KINDS.length],
        wardenKind: WARDEN_KINDS[(s + n) % WARDEN_KINDS.length],
        parSeconds: 55 + ((s * 13 + n * 7) % 50) });
  return nights;
}
export const CAMPAIGN = buildCampaign();
export const SCALE = { nights: CAMPAIGN.length, streets: STREETS.length,
  ribbons: CAMPAIGN.length * 3, floats: FLOAT_KINDS.length, wardens: WARDEN_KINDS.length };

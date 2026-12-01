// Coins, seeds, fertiliser and the three shop upgrades.
export function makeGardenEconomy() {
  return {
    coins: 40,
    seeds: { bean: 3, petal: 1, berry: 0, pepper: 0, melon: 0, root: 0 },
    fertiliser: 0,
    canSize: 10,
    canWater: 10,
    hasTrowel: false,
    hasSprinkler: false,
    earned: 0,
    harvested: 0,
    spent: 0,
    buySeed(crop) {
      if (this.coins < crop.cost) return false;
      this.coins -= crop.cost;
      this.spent += crop.cost;
      this.seeds[crop.id] = (this.seeds[crop.id] || 0) + 1;
      return true;
    },
    buyFertiliser() {
      if (this.coins < 8) return false;
      this.coins -= 8;
      this.spent += 8;
      this.fertiliser += 1;
      return true;
    },
    // Big Can (60): a can that holds twenty drinks. Golden Trowel (50):
    // every harvest pays two coins more. Sprinkler (80): three dry beds
    // are watered for free each morning.
    buyUpgrade(kind) {
      if (kind === 'can' && !this.hasBigCan && this.coins >= 60) {
        this.coins -= 60; this.spent += 60; this.hasBigCan = true;
        this.canSize = 20; this.canWater = 20; return true;
      }
      if (kind === 'trowel' && !this.hasTrowel && this.coins >= 50) {
        this.coins -= 50; this.spent += 50; this.hasTrowel = true; return true;
      }
      if (kind === 'sprinkler' && !this.hasSprinkler && this.coins >= 80) {
        this.coins -= 80; this.spent += 80; this.hasSprinkler = true; return true;
      }
      return false;
    },
    hasBigCan: false,
    earn(amount) {
      this.coins += amount;
      this.earned += amount;
      this.harvested += 1;
    },
    refillCan() {
      this.canWater = this.canSize;
    },
  };
}

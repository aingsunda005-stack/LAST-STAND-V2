import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BuildingArchetype,
  getLocationAt,
  MAP_SIZE_METERS,
  MapLocationEngine,
  NAWASENA_LOCATIONS,
} from './mapLocationEngine';
import { groundHeightAt, walkableHeightAt } from './nawasenaConfig';

test('Pulau Nawasena spans 4000x4000m with 12 distinct locations, non-flat elevation, and all 10 building archetypes', () => {
  const engine = new MapLocationEngine(2026);
  assert.equal(MAP_SIZE_METERS, 4000);
  assert.equal(NAWASENA_LOCATIONS.length, 12);

  const expectedArchetypes: BuildingArchetype[] = [
    'Rumah Kecil',
    'Rumah Besar',
    'Apartemen',
    'Gedung Perkantoran',
    'Gudang',
    'Rumah Sakit',
    'Sekolah',
    'Toko',
    'Pabrik',
    'Menara Komunikasi',
  ];
  for (const arch of expectedArchetypes) {
    assert.ok(
      engine.buildings.some((b) => b.archetype === arch),
      `Expected building archetype ${arch} in Pulau Nawasena`,
    );
  }

  // Terrain elevation varies authentically from Frost Peak mountains down to Crystal Lake / Ocean
  assert.ok(groundHeightAt(2040, 620) > 65);
  assert.ok(groundHeightAt(2060, 2290) < 0);
  assert.ok(walkableHeightAt(2060, 2290) > 0); // Crystal Lake bridge deck above water

  // 8-category loot present indoors & outdoors
  for (const cat of ['Weapon', 'Ammo', 'Armor', 'Helmet', 'Medkit', 'Attachment', 'Backpack', 'Support']) {
    assert.ok(engine.lootItems.some((l) => l.category === cat));
  }
  assert.ok(engine.lootItems.some((l) => l.isIndoor));
  assert.ok(engine.lootItems.some((l) => !l.isIndoor));
});

test('building wall collision blocks closed door, allows entry when opened, and staircases climb upper stories', () => {
  const engine = new MapLocationEngine(2026);
  const building = engine.buildings.find((b) => b.floors >= 2 && b.staircase !== null)!;
  assert.ok(building);
  const doorwayX = building.door.hingeX + building.door.width * 0.5;

  // Position player right outside closed door
  engine.playerPos = { x: doorwayX, z: building.door.hingeZ + 4 };
  engine.tick(0.016, { x: 0, z: 0 });
  assert.ok(engine.nearestDoor !== null);
  assert.equal(engine.nearestDoor.isOpen, false);

  // Attempt to walk inside while door is closed
  for (let i = 0; i < 20; i++) {
    engine.tick(0.05, { x: 0, z: -1 });
  }
  assert.ok(engine.playerPos.z > building.door.hingeZ);

  // Open door and walk inside interior
  assert.equal(engine.toggleNearestDoor(), true);
  assert.equal(building.door.isOpen, true);
  for (let i = 0; i < 30; i++) {
    engine.tick(0.05, { x: 0, z: -1 });
  }
  assert.ok(engine.currentInsideBuilding !== null);
  assert.equal(engine.currentInsideBuilding.id, building.id);

  // Climb staircase inside multi-story building
  const stair = building.staircase!;
  const baseFloorY = engine.getWalkableHeightAt(building.cx, building.cz);
  const topFloorY = engine.getWalkableHeightAt(
    (stair.xMin + stair.xMax) * 0.5,
    stair.zMax - 0.5,
    baseFloorY + building.floorHeight * 0.75,
  );
  assert.ok(topFloorY > baseFloorY + 1.0);
});

test('loot pickup works within range and cannot be collected twice', () => {
  const engine = new MapLocationEngine(2026);
  const targetLoot = engine.lootItems[0];
  engine.playerPos = { x: targetLoot.position.x + 2, z: targetLoot.position.z };
  engine.tick(0.016, { x: 0, z: 0 });

  const picked = engine.tryPickupNearestLoot();
  assert.ok(picked !== null);
  assert.equal(picked.id, targetLoot.id);
  assert.equal(picked.collected, true);
  assert.equal(engine.collectedItems.length, 1);

  engine.playerPos = { x: targetLoot.position.x, z: targetLoot.position.z };
  engine.tick(0.016, { x: 0, z: 0 });
  const second = engine.tryPickupNearestLoot();
  assert.notEqual(second?.id, targetLoot.id);
});

test('location pin stores exact 4000m coordinates, identifies Pulau Nawasena location, and clears cleanly', () => {
  const engine = new MapLocationEngine(2026);
  const pin = engine.placePin(3050, 3250);
  assert.equal(pin.x, 3050);
  assert.equal(pin.z, 3250);
  assert.equal(pin.region, 'Pelabuhan');
  assert.equal(pin.locationName, 'Black Harbor');
  assert.equal(getLocationAt({ x: 2040, z: 620 }).name, 'Frost Peak');
  assert.equal(getLocationAt({ x: 1720, z: 3240 }).name, 'Sky Terminal');

  engine.clearPin();
  assert.equal(engine.activePin, null);
});


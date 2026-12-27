export const ObjectTypes = Object.freeze({
  Spawn: "Spawn",
  Part: "Part",
  Model: "Model",
  Terrain: "Terrain",
  Plugin: "Plugin",
  Avatar: "Avatar",
});

export function validateSceneObject(value) {
  return Boolean(value && typeof value.id === "string" && typeof value.name === "string" &&
    ObjectTypes[value.type] && typeof value.position === "string");
}

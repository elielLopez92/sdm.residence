import { mapBlocks } from './blocks/registry.js';

/** Renders every enabled block of the registry. */
export function MapScene() {
  return (
    <>
      {mapBlocks
        .filter((block) => block.enabled !== false)
        .map(({ id, Component, props }) => (
          <Component key={id} {...props} />
        ))}
    </>
  );
}

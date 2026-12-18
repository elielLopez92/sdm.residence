import { FrontDesk } from './frontDesk/FrontDesk.jsx';

/**
 * structure `type` (structures.config.js) → React component.
 * To add a new custom structure: build its component, register the type here, and add an entry
 * to structures.config.js. See docs/STRUCTURES.md.
 */
export const structureComponents = {
  'front-desk': FrontDesk,
};

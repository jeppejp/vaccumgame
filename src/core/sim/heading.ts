/** 0 north, 1 east, 2 south, 3 west. */
export type Heading = 0 | 1 | 2 | 3;

export function turnLeft(heading: Heading): Heading {
  return ((heading + 3) % 4) as Heading;
}

export function turnRight(heading: Heading): Heading {
  return ((heading + 1) % 4) as Heading;
}

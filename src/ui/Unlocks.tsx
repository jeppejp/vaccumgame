import { hardwareNames, type Unlock } from "../core/progression/unlocks";
import { en } from "../strings/en";

export function unlockNames({ hardware, firmware }: Unlock): string[] {
  return [
    ...hardware.map((id) => hardwareNames[id]),
    ...(firmware ? [en.firmware.name(firmware)] : []),
  ];
}

/** Each unlock with what it does. */
export function UnlockList({ unlock }: { unlock: Unlock }) {
  const { hardware, firmware } = unlock;
  return (
    <ul>
      {hardware.map((id) => (
        <li key={id}>
          <strong>{hardwareNames[id]}</strong>: {en.hardware[id]}
        </li>
      ))}
      {firmware && (
        <li>
          <strong>{en.firmware.name(firmware)}</strong>:{" "}
          {en.firmware.adds[firmware]}
        </li>
      )}
    </ul>
  );
}

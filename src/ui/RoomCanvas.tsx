import { type PointerEvent, useEffect, useRef, useState } from "react";
import type { Room } from "../core/sim/layout";
import { drawRoom } from "../render/drawRoom";
import { type Moment, totalDirt } from "../render/playback";
import { en } from "../strings/en";

const largestTile = 96;
const largestHeight = 300;

interface Props {
  room: Room;
  moment: Moment;
  onPoint: (tile: { x: number; y: number } | undefined) => void;
}

export function RoomCanvas({ room, moment, onPoint }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState(0);

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const fit = Math.min(
        entry.contentRect.width / room.width,
        largestHeight / room.height,
      );
      setSize(Math.max(8, Math.min(largestTile, Math.floor(fit))));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [room]);

  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!canvas.current || !context || size === 0) return;
    const scale = window.devicePixelRatio;
    const width = Math.round(room.width * size * scale);
    const height = Math.round(room.height * size * scale);
    // Setting the size clears the canvas, so only do it when needed.
    if (canvas.current.width !== width) canvas.current.width = width;
    if (canvas.current.height !== height) canvas.current.height = height;
    context.setTransform(scale, 0, 0, scale, 0, 0);
    drawRoom(context, size, room, moment);
  }, [room, moment, size]);

  const point = (event: PointerEvent<HTMLCanvasElement>) => {
    const { left, top } = event.currentTarget.getBoundingClientRect();
    onPoint({
      x: Math.floor((event.clientX - left) / size),
      y: Math.floor((event.clientY - top) / size),
    });
  };

  return (
    <div className="room" ref={frame}>
      <canvas
        ref={canvas}
        role="img"
        aria-label={en.room(
          room.width,
          room.height,
          moment.robot,
          totalDirt(moment.dirt),
        )}
        style={{ width: room.width * size, height: room.height * size }}
        onPointerMove={point}
        onPointerLeave={() => onPoint(undefined)}
      />
    </div>
  );
}

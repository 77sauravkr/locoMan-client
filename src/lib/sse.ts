// Splits a buffer of Server-Sent Events into parsed events plus the unfinished rest.
export interface StreamEvent {
  delta?: string;
  error?: string;
  done?: boolean;
}

export function parseSse(buffer: string) {
  const blocks = buffer.split("\n\n");
  const rest = blocks.pop() ?? "";
  const events: StreamEvent[] = blocks
    .filter((block) => block.startsWith("data: "))
    .map((block) => JSON.parse(block.slice(6)));
  return { events, rest };
}

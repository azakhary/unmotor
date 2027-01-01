// Study adapter for ObjectScripts.register. Render a server receipt, never award locally.
type Use = { local: boolean; object: { id: string }; leave(): void };
type Card = { object: string; revision: number; marked: boolean };
type Intent = { object: string; revision: number; action: 'read' | 'stamp' };
interface Panel {
  show(onStamp: () => void, onClose: () => void): void;
  hide(): void;
  draw(card: Card): void;
  error(message: string): void;
}
type Visit = { use: Use; stop: AbortController; busy: boolean; card?: Card };

export function press(panel: Panel, play: (intent: Intent, signal: AbortSignal) => Promise<Card>, lifetime: AbortSignal) {
  let current: Visit | undefined;
  function clear(visit: Visit, fromPanel: boolean) {
    if (current !== visit) return;
    current = undefined;
    visit.stop.abort();
    if (!fromPanel) panel.hide();
    else if (!lifetime.aborted) visit.use.leave();
  }
  lifetime.addEventListener('abort', () => { if (current) clear(current, false); }, { once: true });
  async function send(v: Visit, action: Intent['action']) {
    if (v !== current || v.busy || (action === 'stamp' && (!v.card || v.card.marked))) return;
    v.busy = true;
    const object = v.use.object.id;
    try {
      const card = await play({ object, action, revision: v.card?.revision ?? 0 }, v.stop.signal);
      if (v !== current) return;
      if (card.object !== object || typeof card.marked !== 'boolean' ||
          !Number.isSafeInteger(card.revision) || card.revision < (v.card?.revision ?? 0)) {
        throw Error('Unexpected receipt');
      }
      v.card = card;
      panel.draw(card);
    } catch {
      if (v === current) {
        v.card = undefined;
        panel.error('Close and return to read the latest card.');
      }
    } finally { v.busy = false; }
  }
  return {
    begin(use: Use) {
      if (!use.local || lifetime.aborted) return;
      if (current) clear(current, false);
      const v: Visit = { use, busy: false, stop: new AbortController() };
      current = v;
      panel.show(() => { void send(v, 'stamp'); }, () => clear(v, true));
      void send(v, 'read');
    },
    end(use: Use) {
      if (current?.use === use) clear(current, false);
    },
  };
}

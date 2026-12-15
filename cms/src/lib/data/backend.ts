import type { Collection, Message, Settings } from "./types";

/**
 * The seam where AWS Amplify plugs in later.
 *
 * Today every screen reads and writes the local store (seed data, kept in the
 * browser). The store calls these methods after each change. To go live,
 * replace `mockBackend` with an Amplify Data client:
 *
 *   const client = generateClient<Schema>();
 *   save:        (c, item) => client.models[MODEL[c]].update(item) ?? .create(item)
 *   remove:      (c, id)   => client.models[MODEL[c]].delete({ id })
 *   sendMessage: (cid, m)  => client.models.Message.create({ ...m, conversationId: cid })
 *
 * and feed `observeQuery()` / `onCreate()` subscriptions back into the store,
 * so the inbox updates live when members write from the app.
 */
export interface Backend {
  save(collection: Collection, item: { id: string }): Promise<void>;
  remove(collection: Collection, id: string): Promise<void>;
  sendMessage(conversationId: string, message: Message): Promise<void>;
  saveSettings(settings: Settings): Promise<void>;
}

const mockBackend: Backend = {
  save: async () => {},
  remove: async () => {},
  sendMessage: async () => {},
  saveSettings: async () => {},
};

export const backend: Backend = mockBackend;

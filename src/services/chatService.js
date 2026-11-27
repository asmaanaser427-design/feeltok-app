// Firebase calls for one-to-one chats between friends (chats/{chatId}/messages/{messageId}).
// The chatId is the friendship ID (both uids sorted and joined with "_", see getFriendshipId), so
// two friends always share the same chat. There is no chats/{chatId} document, only its messages.
// Messages are text only and can't be edited; the whole chat is deleted when the friendship ends.
import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { validateMessageText } from '../utils/validators';

const DELETE_BATCH_SIZE = 450; // Firestore allows 500 writes per batch; stay safely below

// Turns a Firestore message into a plain object. A message I just sent has no server time yet, so
// Firestore's estimate is used: it shows straight away, in the right place, with a time.
function toMessage(snapshot) {
  const data = snapshot.data({ serverTimestamps: 'estimate' });
  return { id: snapshot.id, ...data, createdAt: data.createdAt ? data.createdAt.toDate() : null };
}

// Listens live to the newest limitCount messages of a chat (paging: see usePagedListener).
// Calls onPage({ items, hasMore }) with the messages oldest first, so the newest is at the bottom.
// Returns an unsubscribe function.
export function listenToMessages(chatId, limitCount, onPage, onError) {
  const newestMessages = query(
    collection(db, 'chats', chatId, 'messages'),
    orderBy('createdAt', 'desc'),
    limit(limitCount + 1)
  );
  return onSnapshot(
    newestMessages,
    (snapshot) =>
      onPage({
        items: snapshot.docs.slice(0, limitCount).map(toMessage).reverse(),
        hasMore: snapshot.docs.length > limitCount,
      }),
    onError
  );
}

// Sends a message as me. The text is trimmed; the time is the server's, not the phone's.
// Throws a readable Error if the text is empty (or only spaces) or longer than 500 characters.
export async function sendMessage(chatId, senderId, text) {
  const cleanText = (text || '').trim();
  const textError = validateMessageText(cleanText);
  if (textError) throw new Error(textError);

  await setDoc(doc(collection(db, 'chats', chatId, 'messages')), {
    senderId,
    text: cleanText,
    createdAt: serverTimestamp(),
  });
}

// Deletes every message in a chat, 450 at a time (used when a friendship ends or an account is
// deleted). Must run while the two are still friends, because only friends can read the chat.
export async function deleteChatMessages(chatId) {
  const messages = collection(db, 'chats', chatId, 'messages');
  let snapshot = await getDocs(query(messages, limit(DELETE_BATCH_SIZE)));
  while (!snapshot.empty) {
    const batch = writeBatch(db);
    snapshot.docs.forEach((message) => batch.delete(message.ref));
    await batch.commit();
    snapshot = await getDocs(query(messages, limit(DELETE_BATCH_SIZE)));
  }
}

import {useCallback, useEffect, useRef, useState} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {advanceClock, PAPER_ID, restoreSession, sessionItems, type ToeicItem, type ToeicSession} from './engine';

// A fast return to the same route must wait for the previous screen's final write.
const pending = new Map<string, Promise<void>>();

export function useToeicSession(uid: string, paper: ToeicItem[], paperId = PAPER_ID) {
  const key = 'toeic:attempt:' + uid + ':' + paperId;
  const [session, setSession] = useState<ToeicSession | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const current = useRef<ToeicSession | null>(null);
  const active = useRef(false);

  const save = useCallback((next: ToeicSession) => {
    current.current = next;
    setSession(next);
    const write = (pending.get(key) ?? Promise.resolve()).catch(() => {}).then(() =>
      AsyncStorage.setItem(key, JSON.stringify(next)));
    pending.set(key, write);
    write.then(() => {
      if (active.current && current.current === next) setError('');
    }, () => {
      if (active.current && current.current === next) setError('Chưa lưu được lượt này trên thiết bị.');
    }).finally(() => { if (pending.get(key) === write) pending.delete(key); });
  }, [key]);

  useEffect(() => {
    let live = true;
    active.current = true;
    setReady(false);
    setError('');
    async function load() {
      await pending.get(key)?.catch(() => {});
      const raw = await AsyncStorage.getItem(key);
      if (!live) return;
      const initial = restoreSession(raw, paper, Date.now(), paperId);
      current.current = initial;
      setSession(initial);
      if (initial && JSON.stringify(initial) !== raw) save(initial);
      setReady(true);
    }
    void load().catch(() => { if (live) setError('Chưa đọc được lượt thi đã lưu.'); });
    return () => { live = false; active.current = false; };
  }, [key, paper, paperId, save, revision]);

  const change = useCallback((action: (old: ToeicSession, items: ToeicItem[]) => ToeicSession) => {
    const old = current.current;
    if (!old) return;
    const next = action(old, sessionItems(paper, old));
    if (next !== old) save(next);
  }, [paper, save]);

  const [now, setNow] = useState(Date.now);
  const deadline = session?.deadline;
  useEffect(() => {
    if (!deadline) return;
    function tick() {
      const time = Date.now();
      setNow(time);
      const old = current.current;
      if (old && old.deadline && old.deadline <= time) {
        const next = advanceClock(old, sessionItems(paper, old), time);
        if (next !== old) save(next);
      }
    }
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [deadline, paper, save]);
  return {session, save, change, now, ready, error, retry: () => {
    if (ready && current.current) save(current.current);
    else setRevision(r => r + 1);
  }};
}

import {useCallback, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {Modal, Pressable, ScrollView, Text, View, useWindowDimensions} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import {DeckButton, Meter} from '../StudioUI';
import type {AppTheme} from '../theme';
import {canPlayGroup, checkPracticeAnswerAt, chooseAnswerAt, markGroupPlayed, remainingSeconds,
  type ToeicItem, type ToeicSession} from './engine';
import {partNames} from './paper';
import {usePartAudio} from './ToeicAudio';
import ToeicQuestion from './ToeicQuestion';

type Props = {
  items: ToeicItem[]; session: ToeicSession; now: number; part: number; paperNumber: number;
  initialIndex: number; reviewing: boolean; theme: AppTheme; error: string;
  change: (action: (s: ToeicSession, items: ToeicItem[]) => ToeicSession) => void;
  onGo: (index: number) => void; onFinish: () => void; onExit: () => void; onRetry: () => void;
};

export default function ToeicPartPage({items, session, now, part, initialIndex, paperNumber,
  reviewing, theme, change, error, onGo, onFinish, onExit, onRetry}: Props) {
  const {width, height} = useWindowDimensions();
  const c = theme.colors, t = theme.typography;
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const positions = useRef(new Map<number, number>());
  const [sheet, setSheet] = useState<'answers' | 'finish' | null>(null);
  const {playback, play} = usePartAudio(session.paperId);
  const latest = useRef(session);
  useLayoutEffect(() => {latest.current = session;}, [session]);

  const {byPart, meta} = useMemo(() => {
    const byPart = new Map<number, number[]>();
    const meta = new Map<string, {first: number; last: number; ids: string[]}>();
    items.forEach(({group, id, number}, i) => {
      if (!reviewing && (session.phase === 'listening' && group.part > 4 || session.phase === 'reading' && group.part < 5)) return;
      if (!byPart.has(group.part)) byPart.set(group.part, []);
      byPart.get(group.part)!.push(i);
      if (!meta.has(group.id)) meta.set(group.id, {first: i, last: number, ids: []});
      const groupInfo = meta.get(group.id)!;
      groupInfo.last = number;
      groupInfo.ids.push(id);
    });
    return {byPart, meta};
  }, [items, session.phase, reviewing]);
  const indices = byPart.get(part)!;
  const allowedParts = [...byPart.keys()];
  const where = allowedParts.indexOf(part);
  const firstIndex = indices[0];
  const pendingScroll = useRef<number | null>(initialIndex !== firstIndex ? initialIndex : null);
  const onPosition = useCallback((index: number, y: number) => {
    positions.current.set(index, y);
    if (pendingScroll.current === index) {
      pendingScroll.current = null;
      scroll.current?.scrollTo({y: Math.max(0, y - 8), animated: false});
    }
  }, []);
  const onPick = useCallback((index: number, option: number) => {
    change((old, rows) => chooseAnswerAt(old, rows, index, option));
  }, [change]);
  const onCheck = useCallback((index: number) => {
    change((old, rows) => checkPracticeAnswerAt(old, rows, index));
  }, [change]);
  const onPlay = useCallback((groupId: string) => {
    if (!reviewing && !canPlayGroup(latest.current, items, groupId)) return;
    void play(groupId, () => {
      if (!reviewing) change((old, rows) => markGroupPlayed(old, rows, groupId));
    });
  }, [items, reviewing, play, change]);

  function jump(index: number) {
    setSheet(null);
    if (items[index].group.part === part) {
      const y = positions.current.get(index);
      if (y === undefined) pendingScroll.current = index;
      else scroll.current?.scrollTo({y: Math.max(0, y - 8), animated: false});
    }
    onGo(index);
  }
  const elapsed = remainingSeconds(session, now);
  const answered = indices.filter(i => session.answers[items[i].id] !== undefined).length;
  const section = reviewing ? 'Xem lại' : session.mode === 'practice' ? 'Luyện tập' : session.phase === 'listening' ? 'Listening' : 'Reading';
  const finishLabel = session.phase === 'listening' ? 'Kết thúc Nghe, sang Đọc' : 'Nộp bài';
  const exitLabel = reviewing ? 'Về kết quả' : 'Rời bài và lưu lượt';
  const digits = String(paperNumber).padStart(2, '0');

  const questions = useMemo(() => indices.map(i => {
    const item = items[i], group = meta.get(item.group.id)!;
    const first = i === group.first;
    return <ToeicQuestion key={item.id} item={item} index={i} theme={theme} paperId={session.paperId}
      firstInGroup={first} lastNumber={group.last} selection={session.answers[item.id]}
      transcript={reviewing || (first && group.ids.every(id => session.checked.includes(id)))}
      practice={session.phase === 'practice'} corrected={reviewing || session.checked.includes(item.id)}
      canPlay={first && (reviewing || canPlayGroup(session, items, item.group.id))}
      audioState={first && playback?.groupId === item.group.id ? playback.state : undefined}
      onPlay={onPlay} onPick={onPick} onCheck={onCheck} onPosition={onPosition}/>;
  }), [indices, items, meta, session, theme, reviewing, playback, onPlay, onPick, onCheck, onPosition]);
  const panel = {borderColor: c.border, borderWidth: 1, borderRadius: 14, backgroundColor: c.surface, padding: 14, gap: 8};
  const controls = (inSheet: boolean) => <>
    {!reviewing && <DeckButton theme={theme} title={finishLabel} onPress={() => setSheet('finish')}/>}
    <DeckButton theme={theme} variant="quiet" title={exitLabel} onPress={() => {if (inSheet) setSheet(null); onExit();}}/>
  </>;

  return <View style={{flex: 1, alignSelf: 'center', width: '100%', maxWidth: 800}}>
    <View style={{flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center',
      paddingHorizontal: 16, paddingVertical: 2, borderBottomWidth: 1, borderColor: c.border, backgroundColor: c.surface, gap: 4}}>
      <Text style={{...t.caption, color: c.textSecondary, flexShrink: 1}}>
        Đề {digits} · {section}{elapsed !== null && <Text style={{color: c.primary, fontWeight: '700', fontVariant: ['tabular-nums']}}> · {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}</Text>}
      </Text>
      <Pressable accessibilityRole="button" accessibilityLabel="Phiếu trả lời" onPress={() => setSheet('answers')}
        style={({pressed}) => ({minHeight: 48, paddingHorizontal: 8, flexDirection: 'row', gap: 6, alignItems: 'center',
          borderRadius: 10, backgroundColor: pressed ? c.primarySurface : c.surface})}>
        <Ionicons accessible={false} name="grid-outline" size={18} color={c.primary}/>
        <Text style={{...t.caption, color: c.primary}}>Phiếu trả lời</Text>
      </Pressable>
    </View>
    <ScrollView ref={scroll} contentContainerStyle={{paddingHorizontal: width >= 760 ? 28 : 16, paddingVertical: 16, paddingBottom: 40, gap: 14}}>
      {!!error && <View style={panel}><Text style={{...t.caption, color: c.error}}>{error}</Text>
        <DeckButton theme={theme} title="Thử lưu lại" onPress={onRetry}/></View>}
      <View style={{gap: 10}}>
        <Text accessibilityRole="header" style={{...t.headingMd, color: c.textPrimary}}>Part {part} · {partNames[part - 1]}</Text>
        <Text style={{...t.caption, color: c.textSecondary}}>{answered}/{indices.length} câu đã trả lời</Text>
        <Meter theme={theme} value={answered / indices.length}/>
        {allowedParts.length > 1 && <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 6}}>
          {allowedParts.map(n => <Pressable key={n} accessibilityRole="tab" aria-selected={n === part} accessibilityState={{selected: n === part}} accessibilityLabel={'Part ' + n + ' · ' + partNames[n - 1]}
            onPress={() => jump(byPart.get(n)![0])}
            style={({pressed}) => ({minHeight: 48, minWidth: 48, paddingHorizontal: 9, justifyContent: 'center', alignItems: 'center', borderRadius: 10,
              borderWidth: 1, borderColor: part === n ? c.primary : c.controlBorder, backgroundColor: part === n || pressed ? c.primarySurface : c.surface})}>
            <Text style={{...t.caption, fontWeight: part === n ? '700' : '500', color: part === n ? c.primary : c.textPrimary}}>Part {n}</Text>
          </Pressable>)}
        </View>}
      </View>
      {questions}
      <View style={{gap: 8}}>
        {where < allowedParts.length - 1 && <DeckButton theme={theme} primary title={'Sang Part ' + allowedParts[where + 1]}
          icon="arrow-forward-outline" onPress={() => jump(byPart.get(allowedParts[where + 1])![0])}/>}
        {where > 0 && <DeckButton theme={theme} title={'Về Part ' + allowedParts[where - 1]}
          icon="arrow-back-outline" onPress={() => jump(byPart.get(allowedParts[where - 1])![0])}/>}
        {controls(false)}
      </View>
    </ScrollView>
    <Modal transparent animationType="fade" visible={sheet !== null} onRequestClose={() => setSheet(null)}>
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16, backgroundColor: 'rgba(0,0,0,0.58)'}}>
        <View accessibilityViewIsModal style={{width: '100%', maxWidth: 580, maxHeight: height * .84, padding: 16,
          backgroundColor: c.surface, borderRadius: 16, gap: 10}}>
          {sheet === 'answers' && <>
            <View style={{flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'space-between'}}>
              <Text accessibilityRole="header" style={{...t.headingMd, color: c.textPrimary, flexShrink: 1}}>Phiếu trả lời</Text>
              <DeckButton theme={theme} variant="quiet" title="Đóng" onPress={() => setSheet(null)}/>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{gap: 16, paddingBottom: 4}}>
              {allowedParts.map(n => <View key={n} style={{gap: 8}}>
                <Text accessibilityRole="header" style={{...t.buttonLabel, color: c.textPrimary}}>Part {n} · {partNames[n - 1]}</Text>
                <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 6}}>
                  {byPart.get(n)!.map(i => {
                    const item = items[i], chosen = session.answers[item.id] !== undefined;
                    return <Pressable key={item.id} accessibilityRole="button"
                      accessibilityLabel={'Đến câu ' + item.number + (chosen ? ', đã trả lời' : ', còn trống')}
                      onPress={() => jump(i)} style={({pressed}) => ({minHeight: 48, minWidth: 48, paddingHorizontal: 6, justifyContent: 'center',
                        alignItems: 'center', borderWidth: 1, borderRadius: 9, borderColor: chosen ? c.primary : c.controlBorder,
                        backgroundColor: chosen || pressed ? c.primarySurface : c.surface})}>
                      <Text style={{...t.caption, color: chosen ? c.primary : c.textPrimary}}>{item.number}{chosen ? ' ✓' : ''}</Text>
                    </Pressable>;
                  })}
                </View>
              </View>)}
              {controls(true)}
            </ScrollView>
          </>}
          {sheet === 'finish' && <>
            <Text accessibilityRole="header" style={{...t.headingMd, color: c.textPrimary}}>{finishLabel}?</Text>
            <Text style={{...t.body, color: c.textPrimary}}>Bạn còn {[...byPart.values()].flat().filter(i => session.answers[items[i].id] === undefined).length} câu chưa trả lời trong phần này. {session.phase === 'listening' ? 'Sau khi chuyển phần, đáp án Nghe sẽ được khóa.' : 'Nộp bài để xem kết quả.'}</Text>
            <DeckButton theme={theme} primary title="Xác nhận" onPress={() => {setSheet(null); onFinish();}}/>
            <DeckButton theme={theme} variant="quiet" title="Làm tiếp" onPress={() => setSheet(null)}/>
          </>}
        </View>
      </View>
    </Modal>
  </View>;
}

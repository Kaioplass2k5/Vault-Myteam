import {useEffect, useMemo, useState} from 'react';
import {Text, View} from 'react-native';
import {useRouter} from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {DeckButton} from '../StudioUI';
import {LearningPage, useAccount} from '../LearningShell';
import {filterItems, finishSection, goTo, grade, PART_COUNTS, startSession} from './engine';
import {getPaper, PAPERS, partNames} from './paper';
import {useToeicSession} from './useToeicSession';
import ToeicResources from './ToeicResources';
import ToeicPartPage from './ToeicPartPage';

const allParts = [1, 2, 3, 4, 5, 6, 7];
type Paper = typeof PAPERS[number];

export default function ToeicHub() {
  const {uid} = useAccount();
  const [paperId, setPaperId] = useState<string | null>(null);
  const key = 'toeic:selected-paper:' + uid;
  useEffect(() => {
    let live = true;
    void AsyncStorage.getItem(key).then(id => {
      if (live) setPaperId(PAPERS.find(p => p.id === id)?.id ?? PAPERS[0].id);
    }, () => {if (live) setPaperId(PAPERS[0].id);});
    return () => {live = false;};
  }, [key]);
  function select(id: string) {
    setPaperId(id);
    void AsyncStorage.setItem(key, id).catch(() => {});
  }
  const selected = PAPERS.find(p => p.id === paperId);
  return selected ? <PaperHub key={uid + selected.id} selected={selected} onSelect={select}/>
    : <LearningPage title="Đang mở phòng thi TOEIC…">{null}</LearningPage>;
}

function PaperHub({selected, onSelect}: {selected: Paper; onSelect: (id: string) => void}) {
  const {theme, uid} = useAccount();
  const router = useRouter(), c = theme.colors, paper = getPaper(selected.id);
  const {session: s, change, save, now, ready, error, retry} = useToeicSession(uid, paper, selected.id);
  const [screen, setScreen] = useState<'home' | 'filter' | 'run'>('home');
  const [parts, setParts] = useState<number[]>([1]);
  const [tag, setTag] = useState('');
  const [showTags, setShowTags] = useState(false);
  const [reviewIndex, setReviewIndex] = useState<number | null>(null);
  const [newMode, confirmReplace] = useState<'exam' | 'practice' | null>(null);
  const mode = s?.mode, subset = s?.parts, filter = s?.tag;
  const items = useMemo(() => mode === 'exam' ? paper : subset ? filterItems(paper, subset, filter) : [], [paper, mode, subset, filter]);
  const result = s && grade(s, items);
  const reviewing = reviewIndex !== null && s?.phase === 'finished';
  const index = reviewing ? reviewIndex : s?.index ?? 0;
  const part = items[index]?.group.part;
  const card = {gap: 10, padding: 16, borderRadius: 18, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface};
  const body = (text: string) => <Text style={{...theme.typography.body, color: c.textPrimary}}>{text}</Text>;
  const caption = (text: string) => <Text style={{...theme.typography.caption, color: c.textSecondary}}>{text}</Text>;
  const heading = (text: string) => <Text accessibilityRole="header" style={{...theme.typography.headingMd, color: c.textPrimary}}>{text}</Text>;
  function openHome() {setScreen('home'); setReviewIndex(null); confirmReplace(null);}
  function start(nextMode: 'exam' | 'practice', replace = false) {
    if (!ready) return;
    if (s && s.phase !== 'finished' && !replace) {confirmReplace(nextMode); return;}
    save(startSession(paper, nextMode, parts, tag, Date.now(), selected.id));
    setReviewIndex(null); confirmReplace(null); setScreen('run');
  }
  if (screen === 'run' && s && part && (!result || reviewing)) {
    return <ToeicPartPage key={selected.id + s.phase + part} session={s} items={items} now={now}
      theme={theme} change={change} part={part} paperNumber={selected.number} initialIndex={index}
      reviewing={reviewing} error={error} onRetry={retry} onExit={reviewing ? () => setReviewIndex(null) : openHome}
      onGo={target => {if (reviewing) setReviewIndex(target); else change((old, rows) => goTo(old, rows, target));}}
      onFinish={() => change((old, rows) => old.phase === s.phase ? finishSection(old, rows) : old)}/>;
  }
  const tags = [...new Set(filterItems(paper, parts).flatMap(i => [i.question.tag, ...i.group.tags]))].sort((a, b) => a.localeCompare(b, 'vi'));
  const matches = filterItems(paper, parts, tag).length;
  const returnHome = <DeckButton theme={theme} variant="quiet" icon="arrow-back-outline" title="Về phòng thi" onPress={openHome}/>;
  return <LearningPage title="Luyện thi TOEIC" scrollResetKey={screen + '-' + (newMode ?? '')}>
    {!!error && <View style={card}>{caption(error)}<DeckButton theme={theme} title="Thử lưu hoặc tải lại" onPress={retry}/></View>}
    {screen === 'home' && !newMode && <>
      <View style={card}>
        {heading('Chọn đề thi')}
        <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 8}}>
          {PAPERS.map(p => <View key={p.id} style={{minWidth: 86, flexGrow: 1, flexBasis: '28%'}}>
            <DeckButton theme={theme} title={p.title} selected={p.id === selected.id} onPress={() => onSelect(p.id)}/>
          </View>)}
        </View>
      </View>
      <View style={{...card, backgroundColor: theme.accents.sky.surface, borderColor: theme.accents.sky.surface}}>
        {heading(selected.title + ' · Listening & Reading')}
        {body('200 câu · 7 Part · 120 phút')}
        {caption('Đề mô phỏng của LingoCraft. Mỗi đề lưu một lượt làm riêng trên thiết bị của bạn.')}
        {!ready && !error && caption('Đang tải lượt làm bài…')}
        {s && <DeckButton theme={theme} primary icon={s.phase === 'finished' ? 'stats-chart-outline' : 'play'}
          title={s.phase === 'finished' ? 'Xem kết quả gần nhất' : 'Tiếp tục lượt đang làm'} onPress={() => setScreen('run')}/>}
        <DeckButton theme={theme} primary={!s} icon="timer-outline" title="Thi thử 200 câu" disabled={!ready} onPress={() => start('exam')}/>
        <DeckButton theme={theme} icon="options-outline" title="Luyện theo Part và dạng câu" disabled={!ready} onPress={() => setScreen('filter')}/>
        {caption('Nghe 45 phút, Đọc 75 phút. Đồng hồ thi thử tiếp tục chạy khi bạn rời bài.')}
      </View>
      <ToeicResources theme={theme}/>
      <DeckButton theme={theme} variant="quiet" title="Về lộ trình học" icon="map-outline" onPress={() => router.replace('/')}/>
    </>}
    {screen === 'filter' && !newMode && <>
      {heading(selected.title + ' · Chọn phần muốn luyện')}
      <View style={{gap: 6}}>{allParts.map(n => <DeckButton key={n} theme={theme} align="left" variant="choice"
        title={'Part ' + n + ' · ' + partNames[n - 1] + ' (' + PART_COUNTS[n] + ')'} selected={parts.includes(n)}
        onPress={() => {setParts(parts.includes(n) ? parts.filter(p => p !== n) : [...parts, n]); setTag('');}}/>)}</View>
      {!!parts.length && <DeckButton theme={theme} icon="funnel-outline" title={tag || 'Tất cả dạng câu'} onPress={() => setShowTags(v => !v)}/>}
      {showTags && !!parts.length && <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 6}}>
        {['', ...tags].map(value => <DeckButton key={value} theme={theme} title={value || 'Tất cả'} selected={value === tag}
          onPress={() => {setTag(value); setShowTags(false);}}/>)}</View>}
      <DeckButton theme={theme} primary title={'Bắt đầu luyện · ' + matches + ' câu'} disabled={!matches || !ready} onPress={() => start('practice')}/>
      {returnHome}
    </>}
    {newMode && <View style={card}>{body('Bắt đầu lại ' + selected.title + ' sẽ thay lượt đang làm của đề này.')}
      <DeckButton theme={theme} title="Giữ lượt hiện tại" onPress={() => {confirmReplace(null); setScreen('run');}}/>
      <DeckButton theme={theme} variant="danger" title="Thay bằng lượt mới" onPress={() => start(newMode, true)}/></View>}
    {screen === 'run' && s && result && <>
      <View style={{...card, backgroundColor: theme.accents.mint.surface}}>
        {heading(selected.title + ' · Kết quả ' + (s.mode === 'exam' ? 'thi thử' : 'luyện tập'))}
        {body('Đúng ' + result.correct + '/' + result.total + ' câu · Bỏ trống ' + (result.total - result.answered) + ' câu')}
        {(['Listening', 'Reading'] as const).map((section, i) => {
          const rows = items.filter(x => i === 0 ? x.group.part <= 4 : x.group.part >= 5);
          return rows.length > 0 && <Text key={section} style={{...theme.typography.buttonLabel, color: c.textPrimary}}>
            {section} · {rows.filter(x => s.answers[x.id] === x.question.answer).length}/{rows.length}
          </Text>;
        })}
      </View>
      <View style={card}>{heading('Kết quả từng Part')}{result.parts.map(row => <Text key={row.label} style={{...theme.typography.body, color: c.textPrimary}}>{row.label} · {row.correct}/{row.total} câu đúng</Text>)}</View>
      {result.tags.some(row => row.correct < row.total) && <View style={card}>{heading('Dạng câu cần ôn')}{result.tags.filter(row => row.correct < row.total).slice(0, 3).map(row =>
        <DeckButton key={row.label} theme={theme} align="left" icon="refresh-outline" title={row.label + ' · ' + row.correct + '/' + row.total + ' đúng'}
          onPress={() => {setParts(s.parts); setTag(row.label); setScreen('filter');}}/>)}</View>}
      <DeckButton theme={theme} primary title="Xem lại bài và lời giải" onPress={() => setReviewIndex(0)}/>
      {returnHome}
    </>}
  </LearningPage>;
}

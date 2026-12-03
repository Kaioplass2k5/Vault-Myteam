import {memo} from 'react';
import {Image, Pressable, Text, View} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import {DeckButton} from '../StudioUI';
import type {AppTheme} from '../theme';
import type {ToeicItem} from './engine';
import {photoFor} from './paper';

const letter = (option: number) => String.fromCharCode(65 + option);

type Props = {
  theme: AppTheme; paperId: string; item: ToeicItem; index: number; selection?: number;
  firstInGroup: boolean; lastNumber: number; transcript: boolean;
  practice: boolean; corrected: boolean; canPlay: boolean;
  audioState?: 'loading' | 'playing' | 'error';
  onPlay: (groupId: string) => void; onPick: (index: number, option: number) => void;
  onCheck: (index: number) => void; onPosition: (index: number, y: number) => void;
};

export default memo(function ToeicQuestion({theme, paperId, item, index, selection, firstInGroup,
  lastNumber, transcript, practice, corrected, canPlay, audioState, onPlay, onPick, onCheck, onPosition}: Props) {
  const {group, number, question} = item;
  const c = theme.colors, t = theme.typography;
  const short = group.part <= 2 && !corrected;
  const photo = firstInGroup && photoFor(group, paperId);
  const isSet = firstInGroup && lastNumber !== number;
  const audioBusy = audioState === 'loading' || audioState === 'playing';
  const audioLabel = audioState === 'playing' ? 'Đang phát đoạn nghe' : audioState === 'loading' ? 'Đang mở đoạn nghe…'
    : !canPlay ? 'Đã dùng lượt nghe' : audioState === 'error' ? 'Thử phát lại đoạn nghe' : 'Phát đoạn nghe';
  const prompt = short ? (group.part === 1 ? 'Nghe và chọn mô tả phù hợp với ảnh.' : 'Nghe và chọn lời đáp phù hợp.') : question.prompt;
  return <View onLayout={e => onPosition(index, e.nativeEvent.layout.y)}
    style={{gap: 12, padding: 16, borderRadius: 16, borderColor: c.border, borderWidth: 1, backgroundColor: c.surface}}>
    {isSet && <Text style={{...t.buttonLabel, color: c.primary}}>Câu {number}–{lastNumber}</Text>}
    {!!photo && <Image source={photo} resizeMode="contain" accessible accessibilityLabel={'Ảnh minh họa câu ' + number}
      style={{height: 216, width: '100%', backgroundColor: c.surfaceMuted, borderRadius: 10}}/>}
    {firstInGroup && !!group.passage && <View style={{padding: 12, backgroundColor: c.surfaceMuted, borderRadius: 10}}>
      <Text selectable style={{...t.body, color: c.textPrimary}}>{group.passage}</Text>
    </View>}
    {firstInGroup && !!group.graphic && <View style={{padding: 12, backgroundColor: c.surfaceMuted, borderRadius: 10}}>
      <Text selectable style={{...t.body, color: c.textPrimary}}>{group.graphic}</Text>
    </View>}
    {firstInGroup && group.part <= 4 && <View style={{gap: 4}}>
      <DeckButton theme={theme} icon="volume-high-outline" title={audioLabel}
        disabled={!canPlay || audioBusy} onPress={() => onPlay(group.id)}/>
      {audioState === 'error' && <Text accessibilityLiveRegion="polite" style={{...t.caption, color: c.error}}>
        Chưa phát được đoạn nghe. Bạn có thể thử lại.
      </Text>}
    </View>}
    {firstInGroup && group.part >= 3 && transcript && !!group.script && <View style={{gap: 4}}>
      <Text style={{...t.caption, color: c.primary}}>Lời thoại</Text>
      <Text selectable style={{...t.body, color: c.textPrimary}}>{group.script}</Text>
    </View>}
    <Text accessibilityRole="header" style={{...t.caption, color: c.textSecondary}}>Câu {number}</Text>
    <Text style={{...t.buttonLabel, color: c.textPrimary}}>{prompt}</Text>
    <View accessibilityRole="radiogroup" accessibilityLabel={'Đáp án câu ' + number}
      style={{flexDirection: short ? 'row' : 'column', flexWrap: short ? 'wrap' : 'nowrap', gap: 8}}>
      {question.options.map((option, i) => {
        const chosen = selection === i, correct = corrected && question.answer === i;
        const wrong = corrected && chosen && !correct;
        const ink = correct ? c.success : wrong ? c.error : chosen ? c.primary : c.textPrimary;
        const marker = correct ? 'checkmark-circle' : wrong ? 'close-circle' : chosen ? 'radio-button-on' : 'radio-button-off';
        const label = letter(i) + (short ? '' : '. ' + option);
        return <Pressable key={i} accessibilityRole="radio" aria-checked={chosen} aria-disabled={corrected} accessibilityState={{checked: chosen, disabled: corrected}}
          accessibilityLabel={label + (correct ? ', đáp án đúng' : wrong ? ', đã chọn sai' : '')}
          disabled={corrected} onPress={() => onPick(index, i)}
          style={({pressed}) => ({flexDirection: 'row', alignItems: 'center', justifyContent: short ? 'center' : 'flex-start',
            gap: 6, minHeight: 48, minWidth: 48, paddingVertical: 8, paddingHorizontal: short ? 8 : 12,
            flexGrow: short ? 1 : 0, borderRadius: 10, borderWidth: 1,
            borderColor: correct || chosen ? ink : c.controlBorder,
            backgroundColor: correct ? c.successSurface : wrong ? c.errorSurface : chosen ? c.primarySurface : pressed ? c.surfaceMuted : c.surface})}>
          <Ionicons accessible={false} name={marker} size={18} color={ink}/>
          <Text style={{...t.body, color: ink, fontWeight: chosen || correct ? '700' : '400', flexShrink: 1}}>{label}</Text>
        </Pressable>;
      })}
    </View>
    {corrected && <View style={{gap: 4, padding: 12, borderRadius: 10, backgroundColor: c.surfaceMuted}}>
      <Text style={{...t.buttonLabel, color: c.textPrimary}}>{selection === undefined ? 'Bỏ trống' : 'Bạn chọn ' + letter(selection)} · Đáp án {letter(question.answer)}</Text>
      <Text selectable style={{...t.body, color: c.textPrimary}}>{question.why}</Text>
    </View>}
    {practice && !corrected && <DeckButton theme={theme} title={'Kiểm tra câu ' + number}
      disabled={selection === undefined} onPress={() => onCheck(index)}/>}
  </View>;
});

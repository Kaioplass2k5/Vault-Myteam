import {useEffect, useRef, useState} from 'react';
import {Linking, Text, View} from 'react-native';
import * as Speech from 'expo-speech';
import {DeckButton} from '../StudioUI';
import type {AppTheme} from '../theme';
import type {VocabularyWord} from './study';

type Props = {
  word: VocabularyWord; theme: AppTheme; quiet: boolean; showMeaning?: boolean;
  saved?: boolean; onBookmark?: () => void; bookmarkDisabled?: boolean;
};

export function WordCard({word, theme, quiet, showMeaning = true, saved, onBookmark, bookmarkDisabled}: Props) {
  const c = theme.colors;
  const [notice, setNotice] = useState('');
  const request = useRef(0);
  useEffect(() => () => {
    request.current++;
    void Speech.stop().catch(() => {});
  }, [word.term, quiet]);

  async function pronounce() {
    const id = ++request.current;
    setNotice('');
    const failed = () => {if (id === request.current) setNotice('Chưa phát được âm thanh. Hãy thử lại.');};
    try {
      await Speech.stop();
      if (id === request.current) Speech.speak(word.term, {language: 'en-US', rate: 0.85, onError: failed});
    } catch {failed();}
  }
  function openCredit(url: string) {
    void Linking.openURL(url).catch(() => setNotice('Chưa mở được liên kết nguồn.'));
  }
  return <View style={{gap: 14, padding: 18, borderRadius: 18, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface}}>
    <View style={{gap: 6}}>
      <Text accessibilityRole="header" style={{...theme.typography.headingLg, color: c.textPrimary}}>{word.term}</Text>
      <Text style={{...theme.typography.body, color: c.textSecondary}}>{word.ipa} · {word.partOfSpeech}</Text>
    </View>
    {showMeaning && <>
      <Text style={{...theme.typography.headingMd, color: c.textPrimary}}>{word.meaning}</Text>
      <View style={{gap: 5, padding: 12, borderRadius: 12, backgroundColor: theme.accents.mint.surface}}>
        <Text style={{...theme.typography.caption, color: theme.accents.mint.ink}}>Ví dụ</Text>
        <Text selectable style={{...theme.typography.body, color: c.textPrimary}}>{word.example}</Text>
      </View>
      {!!word.usage && <Text style={{...theme.typography.body, color: c.textSecondary}}>{word.usage}</Text>}
      {word.credit && <View style={{gap: 4}}>
        <Text accessibilityRole="link" style={{color: c.primary, textDecorationLine: 'underline'}}
          onPress={() => openCredit(word.credit!.url)}>Ví dụ từ Tatoeba · {word.credit.author}</Text>
        <Text accessibilityRole="link" style={{color: c.primary, textDecorationLine: 'underline'}}
          onPress={() => openCredit(word.credit!.licenseUrl)}>{word.credit.license}</Text>
      </View>}
    </>}
    {(!quiet || onBookmark) && <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 8}}>
      {!quiet && <DeckButton theme={theme} icon="volume-medium-outline" title="Nghe từ" onPress={() => void pronounce()}/>}
      {onBookmark && <DeckButton theme={theme} variant="quiet" icon={saved ? 'bookmark' : 'bookmark-outline'}
        title={saved ? 'Bỏ lưu' : 'Lưu từ'} disabled={bookmarkDisabled} onPress={onBookmark}/>}
    </View>}
    {!!notice && <Text accessibilityLiveRegion="polite" style={{color: c.error}}>{notice}</Text>}
  </View>;
}

export function WordNavigation({index, count, onChange, theme}: {
  index: number; count: number; onChange: (next: number) => void; theme: AppTheme;
}) {
  return <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 8}}>
    <DeckButton theme={theme} icon="chevron-back-outline" title="Từ trước" disabled={index === 0} onPress={() => onChange(index - 1)}/>
    <DeckButton theme={theme} primary icon="chevron-forward-outline" title="Từ tiếp theo" disabled={index >= count - 1} onPress={() => onChange(index + 1)}/>
  </View>;
}

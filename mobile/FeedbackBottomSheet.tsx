import Ionicons from '@expo/vector-icons/Ionicons';
import {useState, type ReactNode} from 'react';
import {Modal, Pressable, ScrollView, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {DeckButton, useReducedMotion} from './StudioUI';
import {ExplanationPanel, useExplanation} from './Tutor';
import type {AppTheme} from './theme';

type Props = {
  theme: AppTheme;
  qid: string;
  answer: string;
  last: boolean;
  busy: boolean;
  onContinue: () => void;
  children?: ReactNode;
};

export function FeedbackBottomSheet({theme, qid, answer, last, busy, onContinue, children}: Props) {
  const [visible, setVisible] = useState(true);
  // Modal can unmount its children on close. Keep the request with this question.
  const explanation = useExplanation(qid);
  const reduceMotion = useReducedMotion();
  const c = theme.colors;
  const aiTheme = {...theme, colors: {...c, surface: c.aiSurface, controlBorder: c.aiPrimary, textPrimary: c.aiPrimary}};
  const close = () => setVisible(false);
  const next = <DeckButton theme={theme} variant="primary" icon="arrow-forward" disabled={busy}
    title={last ? 'Xem kết quả' : 'Tiếp tục'} onPress={onContinue}/>;

  return <>
    {!visible && <>
      <DeckButton theme={theme} title="Xem lại đáp án và giải thích" icon="chatbubble-outline" onPress={() => setVisible(true)}/>
      {next}
    </>}
    <Modal transparent visible={visible} onRequestClose={close} animationType={reduceMotion ? 'none' : 'slide'}>
      <View style={{flex: 1, justifyContent: 'flex-end', alignItems: 'center', backgroundColor: 'rgba(12, 20, 49, 0.35)'}}>
        <SafeAreaView testID="feedback-bottom-sheet" accessibilityViewIsModal edges={['left', 'right', 'bottom']}
          style={{width: '100%', maxWidth: 620, maxHeight: '90%', backgroundColor: c.errorSurface,
            borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 16, gap: 12}}>
          <ScrollView style={{flexGrow: 0}} keyboardShouldPersistTaps="handled" contentContainerStyle={{gap: 12}}>
            <View style={{flexDirection: 'row', alignItems: 'center', gap: 8}}>
              <Ionicons accessible={false} name="alert-circle" color={c.error} size={26}/>
              <Text accessibilityRole="header" style={{flex: 1, ...theme.typography.headingMd, color: c.error}}>Chưa chính xác</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Đóng phản hồi" onPress={close}
                style={{minHeight: 48, minWidth: 48, justifyContent: 'center', alignItems: 'center'}}>
                <Ionicons accessible={false} name="close" size={24} color={c.textPrimary}/>
              </Pressable>
            </View>
            <Text accessibilityLiveRegion="polite" style={{...theme.typography.body, color: c.textPrimary, fontWeight: '600'}}>
              {'Đáp án đúng: ' + answer}
            </Text>
            <ExplanationPanel theme={aiTheme} {...explanation}/>
            {children}
          </ScrollView>
          {next}
        </SafeAreaView>
      </View>
    </Modal>
  </>;
}

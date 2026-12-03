import {useCallback, useEffect, useRef, useState} from 'react';
import {Platform} from 'react-native';
import {createAudioPlayer, setAudioModeAsync, type AudioPlayer} from 'expo-audio';
import {audioSourceFor} from './paper';

type Playback = {groupId: string; state: 'loading' | 'playing' | 'error'};
type Recording = {
  player: AudioPlayer;
  listener?: {remove: () => void};
  timeout?: ReturnType<typeof setTimeout>;
};

// The whole Part shares one player. Scrolling past a question does not stop its audio.
export function usePartAudio(paperId: string) {
  const current = useRef<Recording | null>(null);
  const [playback, setPlayback] = useState<Playback | null>(null);

  const release = useCallback(() => {
    const active = current.current;
    current.current = null;
    if (!active) return;
    clearTimeout(active.timeout);
    active.listener?.remove();
    active.player.remove();
  }, []);

  useEffect(() => release, [release]);

  const play = useCallback(async (groupId: string, onStarted: () => void) => {
    release();
    setPlayback({groupId, state: 'loading'});
    let active: Recording | undefined;
    function fail() {
      if (active && current.current !== active) return;
      release();
      setPlayback({groupId, state: 'error'});
    }
    try {
      const source = audioSourceFor(groupId, paperId);
      if (!source) throw Error('Missing recording');
      const player = createAudioPlayer(source, {updateInterval: 150});
      active = {player};
      current.current = active;
      let confirmed = false;
      active.listener = player.addListener('playbackStatusUpdate', status => {
        if (current.current !== active) return;
        if (status.error) { fail(); return; }
        if (!confirmed && status.playing && !status.isBuffering && (status.isLoaded || status.currentTime > 0)) {
          confirmed = true;
          clearTimeout(active?.timeout);
          setPlayback({groupId, state: 'playing'});
          onStarted();
        }
        if (status.didJustFinish) {
          release();
          setPlayback(null);
        }
      });
      active.timeout = setTimeout(fail, 12000);
      if (Platform.OS !== 'web') await setAudioModeAsync({playsInSilentMode: true, allowsRecording: false});
      if (current.current === active) player.play();
    } catch {
      fail();
    }
  }, [paperId, release]);

  return {playback, play};
}

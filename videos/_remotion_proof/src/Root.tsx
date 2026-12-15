import React from 'react';
import {Composition} from 'remotion';
import {ProofACL, Props} from './Proof';

const emptyProps: Props = {
  duration: 70,
  lines: Array.from({length: 13}, (_, i) => ({start: i * 5, end: i * 5 + 4, speaker: i % 2})),
  words: [{w: 'ميد', start: 0, end: 1, line: 0}],
  script: Array.from({length: 13}, () => ''),
  coverW: '', coverQ: '', series: '',
  chips: [['', ''], ['', ''], ['', ''], ['', '']],
  cards: [['', ''], ['', ''], ['', ''], ['', '']],
  voice: 'voice.mp3',
};

export const Root: React.FC = () => (
  <Composition
    id="ProofACL"
    component={ProofACL}
    durationInFrames={2100}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={emptyProps}
    calculateMetadata={({props}) => ({
      durationInFrames: Math.ceil((props as Props).duration * 30),
    })}
  />
);

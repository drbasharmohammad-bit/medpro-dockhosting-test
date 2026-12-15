import React from 'react';
import {Composition} from 'remotion';
import {ProofACL} from './Proof';
import {PresenterG644} from './presenter';
import {DramaC001} from './drama';
import {Presenter634} from './presenter634';
import {Drama634} from './drama634';
import {Props} from './shared';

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

const meta = ({props}: {props: Props}) => ({
  durationInFrames: Math.ceil(props.duration * 30),
});

export const Root: React.FC = () => (
  <>
    <Composition id="ProofACL" component={ProofACL} durationInFrames={2100} fps={30} width={1080} height={1920} defaultProps={emptyProps} calculateMetadata={meta} />
    <Composition id="PresenterG644" component={PresenterG644} durationInFrames={2100} fps={30} width={1080} height={1920} defaultProps={emptyProps} calculateMetadata={meta} />
    <Composition id="DramaC001" component={DramaC001} durationInFrames={2600} fps={30} width={1080} height={1920} defaultProps={emptyProps} calculateMetadata={meta} />
    <Composition id="Presenter634" component={Presenter634} durationInFrames={2200} fps={30} width={1080} height={1920} defaultProps={emptyProps} calculateMetadata={meta} />
    <Composition id="Drama634" component={Drama634} durationInFrames={2200} fps={30} width={1080} height={1920} defaultProps={emptyProps} calculateMetadata={meta} />
  </>
);

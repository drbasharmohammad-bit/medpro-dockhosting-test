import React from 'react';
import {Composition} from 'remotion';
import {RemotionBatch, Props} from './RemotionBatch';
export const Root: React.FC = () => (
  <Composition id="RemotionBatch" component={RemotionBatch}
    durationInFrames={1800} fps={30} width={1080} height={1920}
    defaultProps={{slug:'x',title:'',series:'',seriesKey:'market',coverQ:'',coverW:'',color:'#c2185b',
      chips:[['',''],['',''],['',''],['','']],cards:[['',''],['',''],['',''],['','']],
      characters:['',''],duration:60,
      paras:Array.from({length:13},(_,i)=>[i*4,i*4+3]),
      paraOf:[0],words:[{w:'ميد',start:0,end:1}],voice:'voices/x.mp3'} as Props}
    calculateMetadata={({props}) => ({
      durationInFrames: Math.ceil((props as Props).duration * 30),
    })} />
);

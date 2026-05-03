import { Segment, useDefault } from 'segmentit';

let segmentInstance = null;

const getSegmentInstance = () => {
  if (!segmentInstance) {
    segmentInstance = useDefault(new Segment());
  }
  return segmentInstance;
};

export const segmentText = (text) => {
  const segment = getSegmentInstance();
  const result = segment.doSegment(text, { simple: true });
  return result;
};

export const segmentSentences = (sentences, minWordLength = 2) => {
  const segment = getSegmentInstance();
  const wordFrequency = {};
  
  for (const sentence of sentences) {
    const words = segment.doSegment(sentence, { 
      simple: true,
      stripPunctuation: true 
    });
    
    for (const word of words) {
      if (word.length >= minWordLength && 
          !/^\d+$/.test(word) && 
          /[\u4e00-\u9fa5]/.test(word)) {
        wordFrequency[word] = (wordFrequency[word] || 0) + 1;
      }
    }
  }
  
  const wordList = Object.entries(wordFrequency).map(([word, frequency]) => ({
    word,
    frequency
  }));
  
  wordList.sort((a, b) => b.frequency - a.frequency);
  
  return wordList;
};

export default {
  segmentText,
  segmentSentences
};

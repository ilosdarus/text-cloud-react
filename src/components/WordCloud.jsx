import { useState, useEffect, useRef } from 'react';
import { segmentSentences } from '../utils/segment';
import './WordCloud.css';

const WordCloud = ({ 
  sentences, 
  layoutMode = 'center', 
  sizeRatio = 2, 
  minWordLength = 2,
  width = 800,
  height = 600
}) => {
  const [words, setWords] = useState([]);
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(true);
  const canvasRef = useRef(null);
  const [canvasReady, setCanvasReady] = useState(false);

  const colors = [
    '#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd',
    '#8c564b', '#e377c2', '#7f7f7f', '#bcbd22', '#17becf',
    '#aec7e8', '#ffbb78', '#98df8a', '#ff9896', '#c5b0d5',
    '#c49c94', '#f7b6d2', '#c7c7c7', '#dbdb8d', '#9edae5'
  ];

  const getColor = (index) => {
    return colors[index % colors.length];
  };

  const calculateFontSize = (frequency, minFreq, maxFreq) => {
    if (maxFreq === minFreq) {
      return 20;
    }
    
    const normalized = (frequency - minFreq) / (maxFreq - minFreq);
    const minSize = 14;
    const maxSize = 14 + (28 * sizeRatio);
    
    return minSize + normalized * (maxSize - minSize);
  };

  const estimateTextWidth = (word, fontSize) => {
    let width = 0;
    for (let i = 0; i < word.length; i++) {
      const char = word[i];
      if (/[\u4e00-\u9fa5]/.test(char)) {
        width += fontSize * 1.1;
      } else {
        width += fontSize * 0.6;
      }
    }
    return width;
  };

  const getBoundingBox = (word, fontSize, x, y) => {
    let textWidth;
    
    if (canvasReady && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      ctx.font = `${fontSize}px sans-serif`;
      const metrics = ctx.measureText(word);
      textWidth = metrics.width;
    } else {
      textWidth = estimateTextWidth(word, fontSize);
    }
    
    return {
      width: textWidth,
      height: fontSize,
      x: x - textWidth / 2,
      y: y - fontSize / 2
    };
  };

  const checkCollision = (box1, box2, padding = 5) => {
    return !(
      box1.x + box1.width + padding < box2.x ||
      box2.x + box2.width + padding < box1.x ||
      box1.y + box1.height + padding < box2.y ||
      box2.y + box2.height + padding < box1.y
    );
  };

  const generateTopLeftPositions = (wordList, minFreq, maxFreq) => {
    const positions = [];
    const placedBoxes = [];
    
    let currentX = 30;
    let currentY = 30;
    let rowHeight = 0;
    const padding = 15;
    
    for (let i = 0; i < wordList.length; i++) {
      const { word, frequency } = wordList[i];
      const fontSize = calculateFontSize(frequency, minFreq, maxFreq);
      const color = getColor(i);
      
      const estimatedWidth = estimateTextWidth(word, fontSize);
      const box = getBoundingBox(word, fontSize, currentX + estimatedWidth / 2, currentY + fontSize / 2);
      
      if (currentX + estimatedWidth + padding > width - 30) {
        currentX = 30;
        currentY += rowHeight + padding;
        rowHeight = 0;
      }
      
      if (currentY + fontSize + padding > height - 30) {
        break;
      }
      
      const finalBox = getBoundingBox(word, fontSize, currentX + estimatedWidth / 2, currentY + fontSize / 2);
      
      positions.push({
        word,
        frequency,
        fontSize,
        color,
        x: currentX + estimatedWidth / 2,
        y: currentY + fontSize / 2
      });
      
      placedBoxes.push(finalBox);
      
      currentX += estimatedWidth + padding;
      if (fontSize > rowHeight) {
        rowHeight = fontSize;
      }
    }
    
    return positions;
  };

  const generateCenterPositions = (wordList, minFreq, maxFreq) => {
    const positions = [];
    const placedBoxes = [];
    
    const centerX = width / 2;
    const centerY = height / 2;
    
    for (let i = 0; i < wordList.length; i++) {
      const { word, frequency } = wordList[i];
      const fontSize = calculateFontSize(frequency, minFreq, maxFreq);
      const color = getColor(i);
      
      let placed = false;
      let angle = 0;
      let radius = 0;
      const radiusStep = 30;
      const angleStep = Math.PI / 12;
      const maxAttempts = 500;
      let attempts = 0;
      
      while (!placed && attempts < maxAttempts) {
        const x = centerX + radius * Math.cos(angle);
        const y = centerY + radius * Math.sin(angle);
        
        const box = getBoundingBox(word, fontSize, x, y);
        
        if (box.x < 20 || box.x + box.width > width - 20 ||
            box.y < 20 || box.y + box.height > height - 20) {
          angle += angleStep;
          if (angle >= 2 * Math.PI) {
            angle = 0;
            radius += radiusStep;
          }
          attempts++;
          continue;
        }
        
        let collision = false;
        for (const placedBox of placedBoxes) {
          if (checkCollision(box, placedBox)) {
            collision = true;
            break;
          }
        }
        
        if (!collision) {
          positions.push({
            word,
            frequency,
            fontSize,
            color,
            x,
            y
          });
          placedBoxes.push(box);
          placed = true;
        } else {
          angle += angleStep;
          if (angle >= 2 * Math.PI) {
            angle = 0;
            radius += radiusStep;
          }
        }
        
        attempts++;
      }
    }
    
    return positions;
  };

  const generateRandomPositions = (wordList, minFreq, maxFreq) => {
    const positions = [];
    const placedBoxes = [];
    
    for (let i = 0; i < wordList.length; i++) {
      const { word, frequency } = wordList[i];
      const fontSize = calculateFontSize(frequency, minFreq, maxFreq);
      const color = getColor(i);
      
      let placed = false;
      let attempts = 0;
      const maxAttempts = 500;
      
      while (!placed && attempts < maxAttempts) {
        const x = 50 + Math.random() * (width - 100);
        const y = 50 + Math.random() * (height - 100);
        
        const box = getBoundingBox(word, fontSize, x, y);
        
        if (box.x < 20 || box.x + box.width > width - 20 ||
            box.y < 20 || box.y + box.height > height - 20) {
          attempts++;
          continue;
        }
        
        let collision = false;
        for (const placedBox of placedBoxes) {
          if (checkCollision(box, placedBox)) {
            collision = true;
            break;
          }
        }
        
        if (!collision) {
          positions.push({
            word,
            frequency,
            fontSize,
            color,
            x,
            y
          });
          placedBoxes.push(box);
          placed = true;
        }
        
        attempts++;
      }
    }
    
    return positions;
  };

  const generatePositions = (wordList) => {
    if (wordList.length === 0) return [];
    
    const minFreq = wordList[wordList.length - 1].frequency;
    const maxFreq = wordList[0].frequency;
    
    switch (layoutMode) {
      case 'top-left':
        return generateTopLeftPositions(wordList, minFreq, maxFreq);
      case 'center':
        return generateCenterPositions(wordList, minFreq, maxFreq);
      case 'random':
        return generateRandomPositions(wordList, minFreq, maxFreq);
      default:
        return generateCenterPositions(wordList, minFreq, maxFreq);
    }
  };

  useEffect(() => {
    if (canvasRef.current) {
      setCanvasReady(true);
    }
  }, []);

  useEffect(() => {
    if (!canvasReady && !canvasRef.current) {
      return;
    }
    
    const processData = async () => {
      setLoading(true);
      try {
        const wordList = await segmentSentences(sentences, minWordLength);
        setWords(wordList);
        
        if (wordList.length > 0) {
          const generatedPositions = generatePositions(wordList);
          setPositions(generatedPositions);
        }
      } catch (error) {
        console.error('Error processing word cloud:', error);
      } finally {
        setLoading(false);
      }
    };
    
    processData();
  }, [sentences, layoutMode, sizeRatio, minWordLength, width, height, canvasReady]);

  const renderWordCloud = () => {
    return positions.map((pos, index) => (
      <text
        key={`${pos.word}-${index}`}
        x={pos.x}
        y={pos.y}
        fontSize={pos.fontSize}
        fill={pos.color}
        textAnchor="middle"
        dominantBaseline="middle"
        style={{ cursor: 'pointer', fontFamily: 'sans-serif' }}
        title={`${pos.word}: ${pos.frequency}次`}
      >
        {pos.word}
      </text>
    ));
  };

  return (
    <div className="word-cloud-container">
      <canvas 
        ref={canvasRef} 
        style={{ display: 'none' }}
        width={width}
        height={height}
      />
      
      {loading ? (
        <div className="word-cloud-loading">
          <p>正在处理数据...</p>
        </div>
      ) : words.length === 0 ? (
        <div className="word-cloud-empty">
          <p>没有找到有效的词语</p>
        </div>
      ) : (
        <>
          <svg 
            width={width} 
            height={height}
            className="word-cloud-svg"
          >
            {renderWordCloud()}
          </svg>
          <div className="word-cloud-stats">
            <p>共 {words.length} 个词 | 布局模式: {
              layoutMode === 'top-left' ? '左上角起始' :
              layoutMode === 'center' ? '中心起始' : '随机模式'
            }</p>
          </div>
        </>
      )}
    </div>
  );
};

export default WordCloud;

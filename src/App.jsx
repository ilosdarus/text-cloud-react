import { useState } from 'react'
import './App.css'
import WordCloud from './components/WordCloud'
import FileUpload from './components/FileUpload'

function App() {
  const [sentences, setSentences] = useState([])
  const [layoutMode, setLayoutMode] = useState('center')
  const [sizeRatio, setSizeRatio] = useState(2)
  const [minWordLength, setMinWordLength] = useState(2)

  const handleFileUpload = (content) => {
    const lines = content.split('\n').filter(line => line.trim())
    setSentences(lines)
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>词云图生成器</h1>
        <p>支持中文分词、三种布局模式、大小调节</p>
      </header>

      <main className="app-main">
        <section className="controls">
          <FileUpload onFileUpload={handleFileUpload} />
          
          <div className="control-group">
            <label>布局模式:</label>
            <select 
              value={layoutMode} 
              onChange={(e) => setLayoutMode(e.target.value)}
            >
              <option value="top-left">左上角起始</option>
              <option value="center">中心起始</option>
              <option value="random">随机模式</option>
            </select>
          </div>

          <div className="control-group">
            <label>大小差距程度: {sizeRatio}</label>
            <input 
              type="range" 
              min="1" 
              max="5" 
              step="0.5"
              value={sizeRatio} 
              onChange={(e) => setSizeRatio(parseFloat(e.target.value))}
            />
          </div>

          <div className="control-group">
            <label>最小词长度: {minWordLength}</label>
            <input 
              type="range" 
              min="1" 
              max="4" 
              step="1"
              value={minWordLength} 
              onChange={(e) => setMinWordLength(parseInt(e.target.value))}
            />
          </div>
        </section>

        <section className="word-cloud-container">
          {sentences.length > 0 ? (
            <WordCloud 
              sentences={sentences} 
              layoutMode={layoutMode}
              sizeRatio={sizeRatio}
              minWordLength={minWordLength}
              width={800}
              height={600}
            />
          ) : (
            <div className="placeholder">
              <p>请拖拽文本文件到上方区域</p>
              <p>或点击按钮选择文件</p>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default App

import { useEffect } from 'react'
import './game.css'
import { startGame, setContent } from './engine.js'
import { loadContent } from '../data/contentApi.js'
// Mesin game (engine.js) = game asli yang sama. Progres pemain: localStorage 'pc1'.
export default function GameApp() {
  useEffect(() => {
    startGame()
    let off = false
    loadContent().then(d => { if (d && !off) setContent(d) })
    return () => { off = true }
  }, [])
  return (<>
    <span className="cl" style={{ top: '6%' }}>☁️</span>
    <span className="cl" style={{ top: '20%', animationDelay: '-18s', fontSize: 48 }}>☁️</span>
    <span className="cl" style={{ top: '45%', animationDelay: '-32s' }}>☁️</span>
    <span className="tw" style={{ top: '12%', left: '12%' }}>✨</span>
    <span className="tw" style={{ top: '30%', right: '10%', animationDelay: '.7s' }}>⭐</span>
    <span className="tw" style={{ top: '62%', left: '6%', animationDelay: '1.2s' }}>✨</span>
    <span className="tw" style={{ top: '75%', right: '8%', animationDelay: '.3s' }}>🌸</span>
    <div id="app" />
  </>)
}

import { IonContent, IonPage } from '@ionic/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import './Tab2.css'

type CellPos = { r: number; c: number }
type FoundItem = { word: string; cells: CellPos[]; color: string }

// ================= GRID =================
function createEmptyGrid(size: number) {
  return Array.from({ length: size }, () => Array(size).fill(''))
}

function getRandomLetter() {
  const letters = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'
  return letters[Math.floor(Math.random() * letters.length)]
}

const DIRECTIONS = [
  { x: 0, y: 1 }, { x: 0, y: -1 },
  { x: 1, y: 0 }, { x: -1, y: 0 },
  { x: 1, y: 1 }, { x: -1, y: -1 },
  { x: 1, y: -1 }, { x: -1, y: 1 }
]

function getBestDirection(dx: number, dy: number) {
  if (dx === 0 && dy === 0) return null

  const dirX = Math.sign(dx)
  const dirY = Math.sign(dy)
  const absDx = Math.abs(dx)
  const absDy = Math.abs(dy)

  if (dirX !== 0 && dirY !== 0) {
    const ratio = absDx / absDy
    if (ratio >= 0.4 && ratio <= 2.5) {
      return { x: dirX, y: dirY }
    }
  }

  if (absDx > absDy) {
    return { x: dirX, y: 0 }
  }

  return { x: 0, y: dirY }
}

function tryPlaceWord(grid: string[][], word: string) {
  const size = grid.length

  for (let attempt = 0; attempt < 150; attempt++) {
    const dir = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)]
    const row = Math.floor(Math.random() * size)
    const col = Math.floor(Math.random() * size)

    const finalWord =
      Math.random() > 0.5 ? word : word.split('').reverse().join('')

    let ok = true

    for (let i = 0; i < finalWord.length; i++) {
      const r = row + dir.x * i
      const c = col + dir.y * i

      if (r < 0 || c < 0 || r >= size || c >= size) {
        ok = false
        break
      }

      if (grid[r][c] !== '' && grid[r][c] !== finalWord[i]) {
        ok = false
        break
      }
    }

    if (!ok) continue

    const cells: any[] = []

    for (let i = 0; i < finalWord.length; i++) {
      const r = row + dir.x * i
      const c = col + dir.y * i
      grid[r][c] = finalWord[i]
      cells.push({ r, c })
    }

    return { placed: true, cells }
  }

  return { placed: false, cells: [] }
}

function generateGridSafe(words: string[], size: number) {
  let finalGrid: string[][] = []
  let finalPlacements: any = {}

  let success = false
  let attempts = 0

  while (!success && attempts < 10) {
    const grid = createEmptyGrid(size)
    const placements: any = {}

    let allPlaced = true

    for (const w of words) {
      const res = tryPlaceWord(grid, w)

      if (res.placed) {
        placements[w] = res.cells
      } else {
        allPlaced = false
        break
      }
    }

    if (allPlaced) {
      finalGrid = grid
      finalPlacements = placements
      success = true
    }

    attempts++
  }

  // fallback
  if (!success) {
    const grid = createEmptyGrid(size)
    const placements: any = {}

    for (const w of words) {
      const res = tryPlaceWord(grid, w)
      if (res.placed) placements[w] = res.cells
    }

    finalGrid = grid
    finalPlacements = placements
  }

  // fill empty
  for (let i = 0; i < size; i++)
    for (let j = 0; j < size; j++)
      if (!finalGrid[i][j]) finalGrid[i][j] = getRandomLetter()

  return { grid: finalGrid, placements: finalPlacements }
}

// ================= GAME =================
const COLORS = [
  'bg-red-400','bg-green-400','bg-yellow-400',
  'bg-purple-400','bg-pink-400','bg-indigo-400','bg-orange-400'
]

const Tab2: React.FC = () => {
  const [grid, setGrid] = useState<string[][]>([])
  const [placements, setPlacements] = useState<Record<string, CellPos[]>>({})
  const [selected, setSelected] = useState<CellPos[]>([])
  const [found, setFound] = useState<FoundItem[]>([])
  const [words, setWords] = useState<string[]>([])
  const [isDragging, setIsDragging] = useState(false)

  const [level, setLevel] = useState(1)
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)

  const containerRef = useRef<HTMLDivElement | null>(null)
  const frame = useRef<number | null>(null)
  const startRef = useRef<CellPos | null>(null)
  const startPointRef = useRef<{ x: number; y: number } | null>(null)
  const directionRef = useRef<{ x: number; y: number } | null>(null)

  const correctSound = useRef(new Audio('/sounds/success.mp3'))
  const winSound = useRef(new Audio('/sounds/success.mp3'))

  // 🎯 difficulty
  const gridSize = useMemo(() => 8 + Math.floor(level / 5) * 2, [level])
  const wordsCount = useMemo(() => 5 + Math.floor(level / 2), [level])

  useEffect(() => {
    const build = async () => {
      try {
        const res = await fetch('/api/word.json')
        const data = await res.json()

        if (!Array.isArray(data)) return

        const min = 3 + Math.floor(level / 3)
        const max = 6 + Math.floor(level / 2)

        const filtered = data.filter(w => w.length >= min && w.length <= max)

        // اختيار عشوائي أسرع
        const chosen: string[] = []
        for (let i = 0; i < wordsCount; i++) {
          chosen.push(filtered[Math.floor(Math.random() * filtered.length)])
        }

        const { grid, placements } = generateGridSafe(chosen, gridSize)

        setGrid(grid)
        setPlacements(placements)

        const validWords = chosen.filter(w => placements[w])

        setWords(validWords)
        setFound([])
        setCombo(0)

      } catch (err) {
        console.error("Error loading words:", err)
      }
    }

    build()
  }, [level])

  // ================= DRAG =================
  const startDrag = (r:number, c:number, e:any) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    setIsDragging(true)
    startRef.current = { r, c }
    startPointRef.current = { x: e.clientX, y: e.clientY }
    directionRef.current = null
    setSelected([{ r, c }])
  }

  const handlePointerMove = (e: any) => {
    if (!isDragging || !startRef.current || !containerRef.current || grid.length === 0) return

    if (frame.current) cancelAnimationFrame(frame.current)

    frame.current = requestAnimationFrame(() => {
      const rect = containerRef.current!.getBoundingClientRect()
      const cellSize = rect.width / grid.length

      const c = Math.floor((e.clientX - rect.left) / cellSize)
      const r = Math.floor((e.clientY - rect.top) / cellSize)

      if (r < 0 || c < 0 || r >= grid.length || c >= grid.length) return

      const dx = r - startRef.current!.r
      const dy = c - startRef.current!.c
      const absDx = Math.abs(dx)
      const absDy = Math.abs(dy)

      let newDirection = directionRef.current

      if (!newDirection) {
        if (startPointRef.current) {
          const pointerDx = e.clientX - startPointRef.current.x
          const pointerDy = e.clientY - startPointRef.current.y
          if (Math.hypot(pointerDx, pointerDy) < 10) return
          newDirection = getBestDirection(pointerDy, pointerDx)
        } else {
          newDirection = getBestDirection(dx, dy)
        }

        if (!newDirection) return
        directionRef.current = newDirection
      }

      const stepX = newDirection.x
      const stepY = newDirection.y
      const length = stepX !== 0 && stepY !== 0 ? Math.min(absDx, absDy) : Math.max(absDx, absDy)

      const cells: CellPos[] = []

      for (let i = 0; i <= length; i++) {
        const newR = startRef.current!.r + stepX * i
        const newC = startRef.current!.c + stepY * i

        if (newR < 0 || newC < 0 || newR >= grid.length || newC >= grid.length) break

        cells.push({ r: newR, c: newC })
      }

      setSelected(cells)
    })
  }

  const endDrag = (e:any) => {
    if (!isDragging) return

    try { e.currentTarget.releasePointerCapture(e.pointerId) } catch {}

    setIsDragging(false)

    const word = selected.map(p => grid[p.r][p.c]).join('')
    const rev = word.split('').reverse().join('')

    const foundWord = words.find(w => w === word || w === rev)

    if (foundWord && !found.some(f => f.word === foundWord)) {
      const color = COLORS[found.length % COLORS.length]

      correctSound.current.currentTime = 0
      correctSound.current.play()

      setFound(prev => [...prev, {
        word: foundWord,
        cells: placements[foundWord],
        color
      }])

      setScore(s => s + 10 + combo * 2)
      setCombo(c => c + 1)

      if (found.length + 1 === words.length) {
        setTimeout(() => {
          winSound.current.play()
          setLevel(l => l + 1)
        }, 800)
      }
    } else {
      if (selected.length > 1) setCombo(0)
    }

    setSelected([])
    directionRef.current = null
    startRef.current = null
    startPointRef.current = null
  }

  const foundCellColorMap = useMemo(() => {
    const map = new Map<string, string>()
    for (const f of found) {
      for (const p of f.cells) {
        map.set(`${p.r}-${p.c}`, f.color)
      }
    }
    return map
  }, [found])

  const selectedKeys = useMemo(() => new Set(selected.map(p => `${p.r}-${p.c}`)), [selected])
  const foundWordSet = useMemo(() => new Set(found.map(f => f.word)), [found])

  const getCellColor = (r:number, c:number) => {
    const key = `${r}-${c}`
    const color = foundCellColorMap.get(key)
    if (color) return color
    if (selectedKeys.has(key)) return 'bg-blue-500 scale-110'
    return 'bg-white hover:bg-gray-200'
  }

  useEffect(() => {
    return () => {
      if (frame.current) cancelAnimationFrame(frame.current)
    }
  }, [])

  return (
    <IonPage>
      <IonContent fullscreen>
        <div className="p-4 text-center min-h-screen bg-gradient-to-br from-indigo-200 to-purple-200">

          <h1 className="text-3xl font-extrabold mb-5">🔥 البحث عن الكلمات</h1>
<div className="flex justify-center gap-6.5 mb-10 mt-10 font-bold">
  <div>النقاط: {score}</div>
  <div>المستوى: {level}</div>
  <div>الكمبو: {combo}</div>
</div>

          <div
            ref={containerRef}
            className="grid gap-1 mx-auto w-fit touch-none bg-white/80 p-3 rounded-xl shadow-lg"
            style={{ gridTemplateColumns: `repeat(${grid.length}, 1fr)` }}
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
            onPointerLeave={endDrag}
          >
            {grid.map((row, r) =>
              row.map((cell, c) => (
                <div
                  key={`${r}-${c}`}
                  onPointerDown={(e) => startDrag(r, c, e)}
                  className={`
                    w-6.5 h-6.5 md:w-10 md:h-10
                    flex items-center justify-center
                    font-bold rounded-md select-none
                    ${getCellColor(r,c)}
                    transition-all duration-100
                  `}
                >
                  {cell}
                </div>
              ))
            )}
          </div>

          <div className="mt-15 flex flex-wrap justify-center gap-2">
            {words.map(w => {
              const isFound = foundWordSet.has(w)
              const color = found.find(x => x.word === w)?.color
              return (
                <span
                  key={w}
                  className={`
                    px-3 py-1 rounded-lg text-sm font-semibold
                    ${isFound ? `${color ?? 'bg-slate-500'} line-through text-white` : 'bg-white'}
                  `}
                >
                  {w}
                </span>
              )
            })}
          </div>

        </div>
      </IonContent>
    </IonPage>
  )
}

export default Tab2
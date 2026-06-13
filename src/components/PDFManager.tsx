import React, { useState, useRef, useEffect } from 'react'
import { useDropzone } from 'react-dropzone'
import * as pdfjsLib from 'pdfjs-dist'
import { Upload, Search, FolderPlus, Share2, Edit3, Trash2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { format } from 'date-fns'

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`

interface PDFFile {
  id: string
  name: string
  url: string
  size: number
  folder: string
  annotations: Annotation[]
  uploadedAt: Date
}

interface Annotation {
  id: string
  page: number
  type: 'highlight' | 'note'
  rect?: { x: number; y: number; w: number; h: number }
  text?: string
  content?: string
}

interface Folder {
  id: string
  name: string
}

export const PDFManager: React.FC = () => {
  const [files, setFiles] = useState<PDFFile[]>([])
  const [folders, setFolders] = useState<Folder[]>([{ id: 'root', name: 'All' }])
  const [currentFolder, setCurrentFolder] = useState('root')
  const [selectedFile, setSelectedFile] = useState<PDFFile | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [isAnnotating, setIsAnnotating] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [numPages, setNumPages] = useState(0)

  // Persist to localStorage (senior resilience pattern)
  useEffect(() => {
    const saved = localStorage.getItem('pdfFiles')
    if (saved) setFiles(JSON.parse(saved))
  }, [])

  useEffect(() => {
    localStorage.setItem('pdfFiles', JSON.stringify(files))
  }, [files])

  // Senior pattern: derived state + memoized filtered view
  const filteredFiles = files
    .filter(f => currentFolder === 'root' || f.folder === currentFolder)
    .filter(f => !searchTerm || f.name.toLowerCase().includes(searchTerm.toLowerCase()))

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'application/pdf': ['.pdf'] },
    onDrop: async (acceptedFiles) => {
      for (const file of acceptedFiles) {
        const url = URL.createObjectURL(file)
        const newFile: PDFFile = {
          id: crypto.randomUUID(),
          name: file.name,
          url,
          size: file.size,
          folder: currentFolder === 'root' ? 'Inbox' : currentFolder,
          annotations: [],
          uploadedAt: new Date().toISOString() as any
        }
        setFiles(prev => [...prev, newFile])
      }
    }
  })

  // PDF render with annotations overlay (senior canvas management)
  const renderPDF = async (file: PDFFile, pageNum: number = 1) => {
    const pdf = await pdfjsLib.getDocument(file.url).promise
    setNumPages(pdf.numPages)
    const page = await pdf.getPage(pageNum)
    const viewport = page.getViewport({ scale: 1.5 })
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    canvas.width = viewport.width
    canvas.height = viewport.height
    await page.render({ canvas: canvas, viewport }).promise

    // Re-draw annotations
    file.annotations
      .filter(a => a.page === pageNum)
      .forEach(ann => {
        if (ann.type === 'highlight' && ann.rect) {
          ctx.fillStyle = 'rgba(255, 255, 0, 0.3)'
          ctx.fillRect(ann.rect.x, ann.rect.y, ann.rect.w, ann.rect.h)
        }
      })
  }

  const openFile = (file: PDFFile) => {
    setSelectedFile(file)
    setCurrentPage(1)
    renderPDF(file, 1)
    setSearchResults([])
  }

  // Text search using pdf.js text layer
  const performSearch = async () => {
    if (!selectedFile || !searchTerm) return
    const pdf = await pdfjsLib.getDocument(selectedFile.url).promise
    const results: any[] = []
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i)
      const textContent = await page.getTextContent()
      const text = textContent.items.map((item: any) => item.str).join(' ')
      if (text.toLowerCase().includes(searchTerm.toLowerCase())) {
        results.push({ page: i, preview: text.substring(0, 120) + '...' })
      }
    }
    setSearchResults(results)
  }

  // Annotation handler (simple click-to-highlight)
  const addAnnotation = (e: React.MouseEvent) => {
    if (!selectedFile || !isAnnotating) return
    const rect = canvasRef.current!.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const newAnn: Annotation = {
      id: crypto.randomUUID(),
      page: currentPage,
      type: 'highlight',
      rect: { x, y, w: 120, h: 18 }
    }
    const updated = { ...selectedFile, annotations: [...selectedFile.annotations, newAnn] }
    setSelectedFile(updated)
    setFiles(prev => prev.map(f => f.id === updated.id ? updated : f))
    renderPDF(updated, currentPage)
  }

  const createFolder = () => {
    const name = prompt('Folder name')
    if (!name) return
    const newFolder = { id: crypto.randomUUID(), name }
    setFolders(prev => [...prev, newFolder])
  }

  // Mock REST share
  const shareFile = async (file: PDFFile) => {
    const link = `${window.location.origin}/share/${file.id}`
    navigator.clipboard.writeText(link)
    alert(`Share link copied (mock API): ${link}`)
  }

  const deleteFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id))
    if (selectedFile?.id === id) setSelectedFile(null)
  }

  return (
    <div className="flex h-[calc(100vh-73px)]">
      {/* Sidebar folders */}
      <div className="w-64 border-r border-zinc-800 p-4 flex flex-col">
        <button onClick={createFolder} className="flex items-center gap-2 text-sm mb-4 hover:text-white">
          <FolderPlus size={16} /> New Folder
        </button>
        {folders.map(f => (
          <button key={f.id} onClick={() => setCurrentFolder(f.id)}
            className={`text-left px-3 py-1.5 rounded text-sm ${currentFolder === f.id ? 'bg-zinc-800' : ''}`}>
            {f.name}
          </button>
        ))}
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Toolbar */}
        <div className="h-14 border-b border-zinc-800 px-6 flex items-center gap-4">
          <div {...getRootProps()} className={`flex-1 border border-dashed rounded px-4 py-1.5 flex items-center gap-2 text-sm cursor-pointer ${isDragActive ? 'border-white' : 'border-zinc-700'}`}>
            <input {...getInputProps()} />
            <Upload size={16} /> Drop PDFs here or click
          </div>
          <div className="flex items-center gap-2 border border-zinc-700 rounded px-3">
            <Search size={16} />
            <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Search files..." className="bg-transparent text-sm outline-none w-48" />
          </div>
          <button onClick={performSearch} className="text-xs px-3 py-1 bg-white text-black rounded">Search inside PDF</button>
        </div>

        <div className="flex-1 overflow-auto p-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <AnimatePresence>
            {filteredFiles.map(file => (
              <motion.div key={file.id} whileHover={{ scale: 1.01 }} onClick={() => openFile(file)}
                className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 cursor-pointer group">
                <div className="aspect-[3/4] bg-zinc-950 mb-3 flex items-center justify-center text-[10px] text-zinc-600">PDF THUMB</div>
                <div className="font-medium text-sm truncate">{file.name}</div>
                <div className="flex justify-between text-[10px] text-zinc-500 mt-1">
                  <span>{format(file.uploadedAt, 'dd MMM')}</span>
                  <span>{(file.size / 1024).toFixed(0)} KB</span>
                </div>
                <div className="flex gap-2 mt-3 opacity-0 group-hover:opacity-100">
                  <button onClick={e => { e.stopPropagation(); shareFile(file) }}><Share2 size={14} /></button>
                  <button onClick={e => { e.stopPropagation(); deleteFile(file.id) }}><Trash2 size={14} /></button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Viewer panel */}
      <AnimatePresence>
        {selectedFile && (
          <div className="w-[520px] border-l border-zinc-800 flex flex-col">
            <div className="h-14 px-5 flex items-center justify-between border-b border-zinc-800">
              <div className="font-medium truncate pr-4">{selectedFile.name}</div>
              <div className="flex gap-3 text-sm items-center">
                <button onClick={() => { if (currentPage > 1) { setCurrentPage(p => p - 1); renderPDF(selectedFile, currentPage - 1) } }}>←</button>
                <span>{currentPage} / {numPages}</span>
                <button onClick={() => { if (currentPage < numPages) { setCurrentPage(p => p + 1); renderPDF(selectedFile, currentPage + 1) } }}>→</button>
                <button onClick={() => setIsAnnotating(!isAnnotating)} className={isAnnotating ? 'text-yellow-400' : ''}><Edit3 size={16} /></button>
                <button onClick={() => setSelectedFile(null)}>Close</button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-6 bg-black flex items-center justify-center" onClick={addAnnotation}>
              <canvas ref={canvasRef} className="shadow-xl border border-zinc-800" />
            </div>

            <div className="p-4 border-t border-zinc-800 text-xs space-y-2">
              {searchResults.length > 0 && <div className="font-mono text-emerald-400">Matches: {searchResults.length}</div>}
              {searchResults.map((r, i) => <div key={i} onClick={() => renderPDF(selectedFile, r.page)} className="cursor-pointer hover:bg-zinc-900 p-2 rounded">p.{r.page} — {r.preview}</div>)}
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
